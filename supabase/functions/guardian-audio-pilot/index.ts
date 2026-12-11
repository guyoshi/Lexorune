import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {gradeGuardianProviderAudio} from "../_shared/guardian-audio.ts";
import {guardianIntentRevision,oralIntent} from "../_shared/guardian-intent.ts";
// Separate, creator-only laboratory. Never creates official receipts, runs, approvals or rescues.
const owner="8952017f-b1a7-4bd0-91f2-c6bd83e7299c";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const extensions:Record<string,string>={"audio/webm":"webm","audio/ogg":"ogg","audio/mp4":"m4a","audio/mpeg":"mp3","audio/wav":"wav"};
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin")??"",headers={"Content-Type":"application/json","Cache-Control":"no-store",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"method"},405);
 try{
 const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
 if(!token)return reply({error:"auth"},401);
 let secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
 const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){const keys=JSON.parse(raw);if(typeof keys.default==="string")secret=keys.default;}
 if(!secret)return reply({error:"unavailable"},503);
 const admin=createClient(Deno.env.get("SUPABASE_URL")!,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const user=await admin.auth.getUser(token);
 if(user.error||!user.data.user)return reply({error:"auth"},401);
 if(user.data.user.id!==owner||!user.data.user.email_confirmed_at)return reply({error:"forbidden"},403);
 const key=Deno.env.get("LEXORUNE_GROQ_API_KEY")?.trim();
 const enabled=Deno.env.get("LEXORUNE_AI_PILOT_ENABLED")==="true"&&Deno.env.get("LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED")==="true"&&Deno.env.get("LEXORUNE_ASR_ENABLED")!=="false"&&!!key;
 if(!enabled)return reply({error:"asr_disabled"},409);
 const contentType=req.headers.get("content-type")??"";
 if(!contentType.startsWith("multipart/form-data")||Number(req.headers.get("content-length")??0)>1050000)return reply({error:"invalid"},400);
 const reader=req.body?.getReader();if(!reader)return reply({error:"invalid"},400);
 const chunks:Uint8Array[]=[];let size=0;while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>1050000){await reader.cancel();return reply({error:"size"},413);}chunks.push(part.value);}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
 const form=await new Response(bytes,{headers:{"Content-Type":contentType}}).formData();
 const requestId=form.get("requestId"),f=form.get("guardianForm"),o=form.get("guardianOrdinal"),locale=form.get("guardianLocale"),audio=form.get("audio");
 const guardianForm=typeof f==="string"&&/^[0-3]$/.test(f)?Number(f):-1,ordinal=typeof o==="string"&&/^(0|2|3|7|9)$/.test(o)?Number(o):-1;
 if(form.get("action")!=="guardian-transcribe"||form.get("confirm")!=="true"||!uuid(requestId)||!oralIntent(guardianForm,ordinal)||typeof locale!=="string"||!["en-GB","en-US","es-ES","es-MX"].includes(locale)||!(audio instanceof File)||audio.size<64||audio.size>1000000)return reply({error:"invalid"},400);
 const ext=extensions[audio.type.toLowerCase().split(";")[0]];if(!ext)return reply({error:"invalid_audio"},400);
 // Reuse existing owner-only, serialized, free-account usage ledger.
 const reserved=await admin.rpc("lexorune_ai_pilot_reserve",{p_user:owner,p_request:requestId,p_purpose:"transcription",p_tokens:1});
 if(reserved.error||reserved.data!=="reserved")return reply({error:"not_reserved"},429);
 const started=Date.now(),model="whisper-large-v3-turbo";
 const configured=await admin.from("lexorune_ai_pilot_usage").update({model,input_usd_per_million:0,output_usd_per_million:0,audio_usd_per_hour:0.04}).eq("request_id",requestId).eq("user_id",owner).eq("status","reserved").select("request_id").maybeSingle();
 if(configured.error||!configured.data)return reply({error:"ledger_unavailable"},503);
 let result:ReturnType<typeof gradeGuardianProviderAudio>|null=null,seconds:number|null=null;
 try{
  const upload=new FormData();upload.set("file",audio,"recording."+ext);upload.set("model",model);upload.set("response_format","verbose_json");upload.set("temperature","0");upload.set("language",locale.startsWith("es")?"es":"en");
  const response=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:upload,signal:AbortSignal.timeout(25000)});
  if(response.ok){const data=await response.json();seconds=typeof data.duration==="number"&&Number.isFinite(data.duration)&&data.duration>=0?data.duration:null;result=gradeGuardianProviderAudio(guardianForm,ordinal,locale,data);}
 }catch{/* No automatic retry, no transcript or audio stored. */}
 const settled=await admin.from("lexorune_ai_pilot_usage").update({status:result?"ok":"failed",input_tokens:0,output_tokens:0,audio_seconds:seconds,elapsed_ms:Math.min(120000,Date.now()-started)}).eq("request_id",requestId).eq("user_id",owner).eq("status","reserved").select("request_id").maybeSingle();
 if(settled.error||!settled.data)return reply({error:"ledger_unavailable"},503);
 return result?reply({...result,official:false,rubric:guardianIntentRevision}):reply({error:"transcription_unavailable"},503);
 }catch{return reply({error:"unavailable"},503);}
});
