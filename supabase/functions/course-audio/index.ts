import {adultCourseRoles} from "../../../src/lib/dialogue-casting.ts";
import cast from "../../../assets/voices/voice-cast.json" with {type:"json"};
import {registeredCoursePools,courseVoicePools,courseVoiceFor,voiceApprovalPayload} from "./voice-policy.ts";
import {resolveFishModel} from "./model-policy.ts";
import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {catalogue} from "./catalog.ts";
import {audioLocales,courseAudioBucket,sha256} from "../../../src/lib/audio-key.ts";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const cache=catalogue();
const activeAudioLocales=audioLocales.filter(l=>l!=="es-MX");
function config(){
 let voices:Record<string,string>={};try{const v=JSON.parse(Deno.env.get("FISH_AUDIO_VOICES_JSON")??"{}");if(v&&typeof v==="object"&&!Array.isArray(v))voices=Object.fromEntries(audioLocales.filter(l=>typeof v[l]==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(v[l])).map(l=>[l,v[l]]));}catch{}
 const {model,modelValid,pricePerMillion}=resolveFishModel(Deno.env.get("FISH_AUDIO_MODEL")??"");
 const maxBytes=Number(Deno.env.get("FISH_AUDIO_MAX_TOTAL_BYTES")??"0");
 const rawPools=Deno.env.get("FISH_AUDIO_VOICE_POOLS_JSON")??"";
 const emptyConfig=(raw:string|undefined)=>!raw?.trim()||/^\{\s*\}$/.test(raw.trim());
 const voiceConfig=courseVoicePools(emptyConfig(rawPools)&&emptyConfig(Deno.env.get("FISH_AUDIO_VOICES_JSON"))?JSON.stringify(registeredCoursePools(cast.roles)):rawPools,voices);
 return {voices,...voiceConfig,model,modelValid,pricePerMillion,maxBytes,paidConfirmed:Deno.env.get("FISH_AUDIO_PAID_CONFIRMED")==="true",budgetValid:Number.isSafeInteger(maxBytes)&&maxBytes>0&&maxBytes<=10000000,keyPresent:!!Deno.env.get("FISH_AUDIO_API_KEY"),enabled:Deno.env.get("FISH_AUDIO_GENERATION_ENABLED")==="true",approved:Deno.env.get("FISH_AUDIO_APPROVED_CATALOG")??""};
}
// Owner-reviewed voices take precedence for the corresponding course variant. No cross-locale fallback.
type Review={role:string;locale:string;selected_id:string|null;rejected_ids:string[]};
function applyVoiceReviews(c:ReturnType<typeof config>,reviews:Review[]){
 for(const locale of audioLocales){
  const local=reviews.filter(r=>r.locale===locale&&r.role!=="lexo");
  const approved=[...new Set(local.filter(r=>(adultCourseRoles as readonly string[]).includes(r.role)).map(r=>r.selected_id).filter((v):v is string=>typeof v==="string"&&/^[a-f0-9]{32}$/.test(v)))];
  if(approved.length)c.pools[locale]=approved;
  else if(local.length)c.pools[locale]=[];
 }
 return c;
}
function adminClient(){
 let secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
 const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){const keys=JSON.parse(raw);if(typeof keys.default==="string")secret=keys.default;}
 if(!secret)throw Error("server config");
 return createClient(Deno.env.get("SUPABASE_URL")!,secret,{auth:{persistSession:false,autoRefreshToken:false}});
}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"method"},405);
 try{
  const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!token)return reply({error:"auth"},401);
  const admin=adminClient();const user=await admin.auth.getUser(token);
  if(user.error||!user.data.user?.email_confirmed_at||user.data.user.is_anonymous)return reply({error:"auth"},401);
  const uid="8952017f-b1a7-4bd0-91f2-c6bd83e7299c"; // same confirmed creator as Studio
  if(!uid||user.data.user.id!==uid){
   // The read-only plan probe only decides whether the audio administration entry is shown: answer 200 {admin:false} so an ordinary learner is not a failed request in the browser console. Every other action stays forbidden.
   const declared=Number(req.headers.get("content-length")??"0");
   const probe=!Number.isFinite(declared)||declared>4096?null:await req.text().then(t=>{try{return JSON.parse(t)?.action;}catch{return null;}}).catch(()=>null);
   return reply({admin:false},probe==="plan"?200:403);
  }
  const raw=await req.text();if(raw.length>1024)return reply({error:"size"},400);
  const body=JSON.parse(raw);
  if(body.action==="credits"){
   // Read-only balance probe (free call). The key stays on the server; only the number goes back to the owner's Studio.
   const key=Deno.env.get("FISH_AUDIO_API_KEY")?.trim();if(!key)return reply({credit:null,reason:"key_missing"});
   try{const r=await fetch("https://api.fish.audio/wallet/self/api-credit",{headers:{Authorization:"Bearer "+key},signal:AbortSignal.timeout(10000)});
    if(!r.ok)return reply({credit:null,reason:r.status===401?"key_invalid":"provider"});
    const credit=Number((await r.json())?.credit);return reply(Number.isFinite(credit)?{credit}:{credit:null,reason:"provider"});
   }catch{return reply({credit:null,reason:"provider"});}
  }
  const cat=await cache;
  const reviews=await admin.from("studio_voice_choices").select("role,locale,selected_id,rejected_ids").order("role");
  if(reviews.error)return reply({error:"voice_reviews"},503);
  const c=applyVoiceReviews(config(),reviews.data??[]);
  const roleIds=new Map((reviews.data??[]).filter(r=>typeof r.selected_id==="string"&&/^[a-f0-9]{32}$/.test(r.selected_id)).map(r=>[r.locale+":"+r.role,r.selected_id as string]));
  const activeRows=cat.rows.filter(r=>activeAudioLocales.some(l=>l===r.locale));
  const voiceFor=(r:typeof cat.rows[number])=>r.voiceRole?roleIds.get(r.locale+":"+r.voiceRole)??"":courseVoiceFor(r.key,r.locale,c.pools,r.dialogueSpeaker);
  const freeApproval=await admin.from("studio_course_free_approval").select("digest").eq("singleton",true).maybeSingle();
  if(freeApproval.error)return reply({error:"free_approval"},503);
  // Approval includes catalogue, voice IDs and model. No paid call without explicit server-side activation.
  const digest=await sha256(JSON.stringify([cat.digest,c.model,activeAudioLocales,voiceApprovalPayload(c.pools,c.voices),activeRows.map(r=>[r.key,voiceFor(r)])]));
  const approved=c.approved===digest||(c.model==="s3-pro-free"&&freeApproval.data?.digest===digest);
  const eligible=c.enabled&&c.keyPresent&&c.modelValid&&(c.model==="s3-pro-free"||c.paidConfirmed)&&c.budgetValid&&c.validConfig&&activeAudioLocales.every(l=>!!c.pools[l]?.length);
  const enabled=eligible&&approved;
  const canApproveFree=eligible&&c.model==="s3-pro-free";
  if(body.action==="approve_free_plan"){
   if(!canApproveFree||body.confirm!==true||body.digest!==digest)return reply({error:"approval_unavailable"},409);
   const result=await admin.from("studio_course_free_approval").upsert({singleton:true,digest,approved_at:new Date().toISOString()});
   if(result.error)return reply({error:"approval_failed"},503);
   return reply({status:"approved",digest});
  }
  const blockers=[...(!c.enabled?["generation_disabled"]:[]),...(!c.keyPresent?["key_missing"]:[]),...(!c.modelValid?["model_invalid"]:[]),...(c.modelValid&&c.model!=="s3-pro-free"&&!c.paidConfirmed?["paid_confirmation_missing"]:[]),...(!c.budgetValid?["budget_invalid"]:[]),...(!approved?["catalogue_unapproved"]:[]),...(!c.validConfig?["voice_config_invalid"]:[]),...(!activeAudioLocales.every(l=>!!c.pools[l]?.length)?["voices_missing"]:[])];
  if(body.action==="plan"){
   const ledger=await admin.from("audio_generation_ledger").select("asset_key,state,bytes,model,voice_id").limit(10000);if(ledger.error)return reply({error:"ledger"},503);
   const map=new Map(ledger.data.map(row=>[row.asset_key,row]));
   return reply({admin:true,enabled,blockers,canApproveFree,keyConfigured:c.keyPresent,model:c.model,pricePerMillion:c.modelValid?c.pricePerMillion:null,voices:activeAudioLocales.map(l=>({locale:l,configured:!!c.pools[l]?.length,count:c.pools[l]?.length??0})),digest,maxBytes:c.budgetValid?c.maxBytes:0,usedBytes:ledger.data.reduce((sum,r)=>sum+Number(r.bytes),0),rows:activeRows.map(r=>{const previous=map.get(r.key);const plannedVoice=voiceFor(r);return {...r,plannedVoice,state:previous?.state??(plannedVoice?"missing":"voice_pending"),generatedModel:previous?.model??null,configurationChanged:!!previous&&(previous.model!==c.model||previous.voice_id!==plannedVoice)};})});
  }
  if(body.action!=="generate"||typeof body.key!=="string"||body.confirm!==true)return reply({error:"action"},400);
  if(!enabled)return reply({error:"generation_disabled"},409);
  if(body.freeOnly===true&&c.model!=="s3-pro-free")return reply({error:"free_model_unavailable"},409);
  if(body.digest!==undefined&&body.digest!==digest)return reply({error:"catalogue_changed"},409);
  const asset=activeRows.find(r=>r.key===body.key);if(!asset)return reply({error:"not_in_approved_catalogue"},400);
  const voice=voiceFor(asset);if(!voice)return reply({error:"voice_unavailable"},409);
  const reservation=await admin.rpc("reserve_course_audio",{p_key:asset.key,p_locale:asset.locale,p_bytes:asset.bytes,p_model:c.model,p_voice:voice,p_budget:c.maxBytes});
  if(reservation.error)return reply({error:"reservation"},503);
  if(reservation.data==="existing")return reply({status:"existing"});
  if(reservation.data!=="reserved")return reply({error:"budget"},409);
  // No automatic retries: a timeout can still have consumed credits.
  try{
   const fish=await fetch("https://api.fish.audio/v1/tts",{method:"POST",headers:{Authorization:"Bearer "+Deno.env.get("FISH_AUDIO_API_KEY"),"Content-Type":"application/json",model:c.model},body:JSON.stringify({text:asset.text,reference_id:voice,format:"mp3",mp3_bitrate:128}),signal:AbortSignal.timeout(45000)});
   if(!fish.ok||!/^audio\/(mpeg|mp3|x-mpeg)/i.test(fish.headers.get("content-type")??""))throw Error("provider");
   const bytes=await fish.arrayBuffer();if(bytes.byteLength<16||bytes.byteLength>5242880)throw Error("size");
   const view=new Uint8Array(bytes);if(!(view[0]===73&&view[1]===68&&view[2]===51)&&!(view[0]===255&&(view[1]&224)===224))throw Error("format");
   const upload=await admin.storage.from(courseAudioBucket).upload(asset.key,bytes,{contentType:"audio/mpeg",upsert:false,cacheControl:"31536000"});if(upload.error)throw Error("storage");
   const mark=await admin.from("audio_generation_ledger").update({state:"ready"}).eq("asset_key",asset.key);if(mark.error)return reply({error:"review_reservation"},503);
   return reply({status:"ready"});
  }catch{await admin.from("audio_generation_ledger").update({state:"failed"}).eq("asset_key",asset.key);return reply({error:"generation_failed_review_required"},502);}
 }catch{return reply({error:"request_failed"},400);}
});
