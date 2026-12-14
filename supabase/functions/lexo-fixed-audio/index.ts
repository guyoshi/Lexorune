import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {fixedAudioLines,fixedAudioVoices,fixedGreetingKey,fixedGreetingConfig,fixedGreetingDigest} from "./catalogue.ts";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const bucket="lexorune-fixed-lexo-audio";
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"",headers={"Content-Type":"application/json","Cache-Control":"no-store",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"method"},405);
 try{
  const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!token)return reply({error:"auth"},401);
  let secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){const keys=JSON.parse(raw);if(typeof keys.default==="string")secret=keys.default;}if(!secret)return reply({error:"unavailable"},503);
  const admin=createClient(Deno.env.get("SUPABASE_URL")!,secret,{auth:{persistSession:false,autoRefreshToken:false}}),user=await admin.auth.getUser(token);
  if(user.error||!user.data.user?.email_confirmed_at||user.data.user.is_anonymous)return reply({error:"auth"},401);
  const rawBody=await req.text();if(rawBody.length>512)return reply({error:"size"},400);const body=JSON.parse(rawBody);
  const budget=Number(Deno.env.get("LEXORUNE_FIXED_AUDIO_MAX_BYTES")??"0"),budgetValid=Number.isSafeInteger(budget)&&budget>0&&budget<=100000;
  const policy=fixedGreetingConfig(Date.now(),Deno.env.get("LEXORUNE_FIXED_AUDIO_PAID_CONFIRMED")==="true");
  const digest=await fixedGreetingDigest(policy.model,budget);
  const enabled=budgetValid&&policy.permitted&&Deno.env.get("LEXORUNE_FIXED_AUDIO_GENERATION_ENABLED")==="true"&&!!Deno.env.get("FISH_AUDIO_API_KEY")&&Deno.env.get("LEXORUNE_FIXED_AUDIO_APPROVED_CATALOG")===digest;
  if(body.action==="plan"){
   if(user.data.user.id!=="8952017f-b1a7-4bd0-91f2-c6bd83e7299c")return reply({error:"forbidden"},403);
   const ledger=await admin.from("lexo_fixed_audio_ledger").select("asset_key,state,bytes,model").limit(1000);if(ledger.error)return reply({error:"ledger"},503);
   const rows=await Promise.all(fixedAudioLines.map(async r=>{const key=await fixedGreetingKey(r.locale,r.text);return {...r,key,bytes:new TextEncoder().encode(r.text).length,state:ledger.data.find(x=>x.asset_key===key)?.state??"missing"};}));
   return reply({admin:true,enabled,model:policy.model,pricePerMillion:policy.pricePerMillion,digest,maxBytes:budgetValid?budget:0,usedBytes:ledger.data.reduce((s,x)=>s+x.bytes,0),rows});
  }
  if(!["play","generate"].includes(body.action)||Object.keys(body).some(k=>!["action","line_id","locale","confirm"].includes(k)))return reply({error:"action"},400);
  const generating=body.action==="generate";
  if(generating&&(user.data.user.id!=="8952017f-b1a7-4bd0-91f2-c6bd83e7299c"||body.confirm!==true))return reply({error:"forbidden"},403);
  const asset=fixedAudioLines.find(r=>r.id===body.line_id&&r.locale===body.locale);if(!asset)return reply({error:"not_in_catalogue"},400);
  const key=await fixedGreetingKey(asset.locale,asset.text),voice=fixedAudioVoices[asset.locale],bytes=new TextEncoder().encode(asset.text).length;
  async function signed(){const result=await admin.storage.from(bucket).createSignedUrl(key,120);return result.error||!result.data?.signedUrl?reply({status:"unavailable"},503):reply({status:"ready",url:result.data.signedUrl});}
  const prior=await admin.from("lexo_fixed_audio_ledger").select("state").eq("asset_key",key).maybeSingle();
  if(prior.error)return reply({error:"ledger"},503);
  if(prior.data?.state==="ready")return await signed(); // cached takes remain available with generation disabled
  if(prior.data||!enabled||!generating)return reply({status:"unavailable"});
  const reservation=await admin.rpc("reserve_lexo_fixed_audio",{p_key:key,p_locale:asset.locale,p_line:asset.id,p_bytes:bytes,p_model:policy.model,p_voice:voice,p_budget:budget});
  if(reservation.error)return reply({error:"reservation"},503);
  if(reservation.data==="existing")return await signed();
  if(reservation.data!=="reserved")return reply({status:"unavailable"});
  // No retries or alternate paid model. An ambiguous timeout stays reserved/failed for owner review.
  try{
   const fish=await fetch("https://api.fish.audio/v1/tts",{method:"POST",headers:{Authorization:"Bearer "+Deno.env.get("FISH_AUDIO_API_KEY"),"Content-Type":"application/json",model:policy.model},body:JSON.stringify({text:asset.text,reference_id:voice,format:"mp3",mp3_bitrate:64}),signal:AbortSignal.timeout(45000)});
   if(!fish.ok||!/^audio\/(mpeg|mp3|x-mpeg)/i.test(fish.headers.get("content-type")??""))throw Error("provider");
   const audio=await fish.arrayBuffer(),v=new Uint8Array(audio);if(audio.byteLength<16||audio.byteLength>5242880||!(v[0]===73&&v[1]===68&&v[2]===51)&&!(v[0]===255&&(v[1]&224)===224))throw Error("format");
   const upload=await admin.storage.from(bucket).upload(key,audio,{contentType:"audio/mpeg",upsert:false,cacheControl:"31536000"});if(upload.error)throw Error("storage");
   const mark=await admin.from("lexo_fixed_audio_ledger").update({state:"ready"}).eq("asset_key",key).eq("state","reserved");if(mark.error)return reply({status:"unavailable"},503);
   return await signed();
  }catch{await admin.from("lexo_fixed_audio_ledger").update({state:"failed"}).eq("asset_key",key).eq("state","reserved");return reply({status:"unavailable"},502);}
 }catch{return reply({error:"request_failed"},400);}
});
