import {createClient} from "npm:@supabase/supabase-js@2.108.1";
const samples:Record<string,string>={"en-GB":"I'd like a glass of water, please. I'll take the last bus to the park.","en-US":"I'd like a glass of water, please. I'll take the last bus to the park.","es-ES":"En casa de Cecilia, puse cinco tazas azules sobre la mesa. ¿Has visto el zumo? La caza no es lo mismo que la casa.","es-MX":"En casa de Cecilia, puse cinco tazas azules sobre la mesa. ¿Has visto el zumo? La caza no es lo mismo que la casa.","pt-BR":"Bom dia! Quero um copo de água, por favor. Vamos ao parque?","pt-PT":"Bom dia! Quero um copo de água, se faz favor. Vamos ao parque?"};
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"";
 const headers={"Cache-Control":"no-store",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(error:string,status:number)=>new Response(JSON.stringify({error}),{status,headers:{...headers,"Content-Type":"application/json"}});
 if(origin&&!origins.has(origin))return reply("origin",403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply("method",405);
 try{
  const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!token)return reply("auth",401);
  let secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
  const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){const keys=JSON.parse(raw);if(typeof keys.default==="string")secret=keys.default;}
  const admin=createClient(Deno.env.get("SUPABASE_URL")!,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const user=await admin.auth.getUser(token);
  if(user.error||!user.data.user?.email_confirmed_at||user.data.user.is_anonymous||user.data.user.id!=="8952017f-b1a7-4bd0-91f2-c6bd83e7299c")return reply("auth",403);
  const input=await req.text();if(input.length>512)return reply("size",400);
  const body=JSON.parse(input);
  if(typeof body.id!=="string"||!/^[a-f0-9]{32}$/i.test(body.id)||typeof body.locale!=="string"||!Object.hasOwn(samples,body.locale))return reply("invalid_voice",400);
  const key=Deno.env.get("FISH_AUDIO_API_KEY");if(!key)return reply("key_missing",503);
  // Auditions are exclusively free-model calls; no paid retry or arbitrary text.
  if(Date.now()>=Date.parse("2027-01-01T00:00:00Z"))return reply("free_preview_expired",409);
  const fish=await fetch("https://api.fish.audio/v1/tts",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json",model:"s3-pro-free"},body:JSON.stringify({text:samples[body.locale],reference_id:body.id,format:"mp3",mp3_bitrate:128}),signal:AbortSignal.timeout(45000)});
  if(!fish.ok){
   // Do not expose provider response bodies, credentials or arbitrary error text.
   const details=await fish.json().catch(()=>null);
   const message=typeof details?.message==="string"?details.message.toLowerCase():"";
   const category=fish.status===400||fish.status===403||fish.status===404||fish.status===422?
     (/reference|voice|model.?id|not found|private|permission/.test(message)?"voice_unavailable":/bitrate|format|sample.?rate|parameter|validation/.test(message)?"invalid_parameters":"request_rejected"):
     fish.status===429?"rate_limited":fish.status===401?"provider_auth":fish.status===402?"free_unavailable":"provider_error";
   console.warn("voice-audition provider failure",JSON.stringify({status:fish.status,category,voice:body.id,locale:body.locale}));
   return reply("fish_"+fish.status+"_"+category,fish.status===429?429:502);
  }
  if(!/^audio\/(mpeg|mp3|x-mpeg)/i.test(fish.headers.get("content-type")??""))return reply("invalid_audio",502);
  const bytes=await fish.arrayBuffer(),view=new Uint8Array(bytes);
  if(bytes.byteLength<16||bytes.byteLength>5242880||(!(view[0]===73&&view[1]===68&&view[2]===51)&&!(view[0]===255&&(view[1]&224)===224)))return reply("invalid_audio",502);
  return new Response(bytes,{headers:{...headers,"Content-Type":"audio/mpeg"}});
 }catch{return reply("preview_failed",502);}
});
