import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {officialRevision,officialLocale,officialTask,publicTask,audioPhrases,gradeOfficialText} from "../_shared/guardian-official.ts";
import {gradeGuardianProviderAudio} from "../_shared/guardian-audio.ts";
import {guardianWavDuration} from "../_shared/guardian-wav.ts";
import {betaNearSilence,betaAsrDiagnostic,betaStrongRecognition,betaTargetSpeechEvidence,guideTargetSpeech} from "../_shared/guardian-beta-hybrid.ts";
import {observeGroqQuota,quotaRetrySeconds} from "../_shared/groq-quota.ts";
import {courseAudioBucket,courseAudioKey} from "../../../src/lib/audio-key.ts";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(x);
function b64(a:Uint8Array){let out="";for(let i=0;i<a.length;i+=8192)out+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(out);}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"",headers={"Content-Type":"application/json","Cache-Control":"no-store",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);if(req.method==="OPTIONS")return new Response(null,{status:204,headers});if(req.method!=="POST")return reply({error:"method"},405);
 try{
 const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!token)return reply({error:"auth"},401);
 const envKey=(legacy:string,modern:string)=>{const raw=Deno.env.get(modern);if(raw){const k=JSON.parse(raw);if(typeof k.default==="string")return k.default;}return Deno.env.get(legacy)??"";};
 const secret=envKey("SUPABASE_SERVICE_ROLE_KEY","SUPABASE_SECRET_KEYS"),pub=envKey("SUPABASE_ANON_KEY","SUPABASE_PUBLISHABLE_KEYS"),url=Deno.env.get("SUPABASE_URL");if(!secret||!pub||!url)return reply({error:"unavailable"},503);
 const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}}),user=await admin.auth.getUser(token);
 if(user.error||!user.data.user||!user.data.user.email_confirmed_at||user.data.user.is_anonymous)return reply({error:"auth"},401);
 const uid=user.data.user.id,learner=createClient(url,pub,{global:{headers:{Authorization:"Bearer "+token}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const type=req.headers.get("content-type")??"",multipart=type.startsWith("multipart/form-data"),limit=multipart?510000:8192,reader=req.body?.getReader();
 if(!reader||Number(req.headers.get("content-length")??0)>limit)return reply({error:"invalid"},400);
 const parts:Uint8Array[]=[];let size=0;while(true){const p=await reader.read();if(p.done)break;size+=p.value.byteLength;if(size>limit){await reader.cancel();return reply({error:"size"},413);}parts.push(p.value);}
 const bytes=new Uint8Array(size);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length;}
 let form:FormData|null=null,b:any;
 if(multipart){form=await new Response(bytes,{headers:{"Content-Type":type}}).formData();b={action:form.get("action"),adventure:form.get("adventure"),run:form.get("run"),ordinal:Number(form.get("ordinal")),request:form.get("request"),confirm:form.get("confirm")==="true"};}
 else b=JSON.parse(new TextDecoder().decode(bytes));
 if(!b||!uuid(b.adventure)||!["status","start","task","audio","text","speech"].includes(b.action))return reply({error:"invalid"},400);
 const a=await learner.from("adventures").select("id,target_locale").eq("id",b.adventure).eq("user_id",uid).maybeSingle();
 if(a.error||!a.data||!officialLocale(a.data.target_locale))return reply({error:"scope"},403);const locale=a.data.target_locale;
 const rescue=await admin.from("guardian_rescues").select("run_id").eq("adventure_id",b.adventure).eq("user_id",uid).eq("target_locale",locale).eq("world_id","island").eq("resident_id","rabbit").maybeSingle();
 if(rescue.error)return reply({error:"unavailable"},503);if(rescue.data)return reply({state:"rescued"});
 const contract=await admin.from("guardian_assessment_contracts").select("enabled").eq("world_id","island").eq("target_locale",locale).eq("content_revision",officialRevision).maybeSingle();
 if(contract.error)return reply({error:"unavailable"},503);
 const profile=await learner.from("profiles").select("birth_date,onboarding_complete").eq("user_id",uid).maybeSingle(),cutoff=new Date();cutoff.setUTCFullYear(cutoff.getUTCFullYear()-18);
 const adult=!profile.error&&profile.data?.onboarding_complete===true&&typeof profile.data.birth_date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(profile.data.birth_date)&&profile.data.birth_date<=cutoff.toISOString().slice(0,10);
 const key=Deno.env.get("LEXORUNE_GROQ_API_KEY")?.trim(),provider=Deno.env.get("LEXORUNE_AI_PILOT_ENABLED")==="true"&&Deno.env.get("LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED")==="true"&&Deno.env.get("LEXORUNE_ASR_ENABLED")!=="false"&&!!key;
 if(!contract.data?.enabled||!adult||!provider)return reply({state:!contract.data?.enabled?"calibrating":!adult?"adult_only":"unavailable"});
 const eligible=await admin.rpc("lexorune_guardian_eligible_v2",{p_adventure:b.adventure,p_user:uid,p_locale:locale});if(eligible.error)return reply({error:"unavailable"},503);
 if(eligible.data!==true)return reply({state:"preparation_required"});
 if(b.action==="status"){
  // A read-only resume must never allocate a new attempt or rotate the form.
  const active=await admin.from("guardian_assessment_runs").select("id").eq("adventure_id",b.adventure).eq("user_id",uid).eq("target_locale",locale).eq("world_id","island").eq("content_revision",officialRevision).is("completed_at",null).maybeSingle();
  if(active.error)return reply({error:"unavailable"},503);
  if(active.data)b.run=active.data.id;
  else {
   const last=await admin.from("guardian_assessment_runs").select("id").eq("adventure_id",b.adventure).eq("user_id",uid).eq("target_locale",locale).eq("world_id","island").eq("content_revision",officialRevision).not("completed_at","is",null).order("started_at",{ascending:false}).limit(1).maybeSingle();
   if(last.error)return reply({error:"unavailable"},503);
   if(!last.data)return reply({state:"ready"});
   b.run=last.data.id;
  }
 }
 if(b.action==="start"){const started=await admin.rpc("lexorune_guardian_begin_v2",{p_adventure:b.adventure,p_user:uid,p_locale:locale});if(started.error||!uuid(started.data))return reply({error:"start_unavailable"},409);b.run=started.data;}
 if(!uuid(b.run))return reply({error:"invalid_run"},400);
 const run=await admin.from("guardian_assessment_runs").select("id,form,completed_at").eq("id",b.run).eq("adventure_id",b.adventure).eq("user_id",uid).eq("target_locale",locale).eq("world_id","island").eq("content_revision",officialRevision).maybeSingle();
 if(run.error||!run.data)return reply({error:"scope"},403);
 const receipts=await admin.from("guardian_assessment_receipts").select("ordinal,result,modality").eq("run_id",b.run).order("ordinal");if(receipts.error||!receipts.data)return reply({error:"unavailable"},503);
 const ordinal=receipts.data.length;if(receipts.data.some((r,i)=>r.ordinal!==i)||ordinal>13)return reply({error:"history"},409);
 if(run.data.completed_at||ordinal===13){
  // A concurrent final submission may have committed after the first rescue lookup.
  const confirmed=await admin.from("guardian_rescues").select("run_id").eq("adventure_id",b.adventure).eq("user_id",uid).eq("target_locale",locale).eq("world_id","island").eq("resident_id","rabbit").maybeSingle();
  if(confirmed.error)return reply({error:"unavailable"},503);
  if(confirmed.data)return reply({state:"rescued"});
  return reply({state:"finished",run:b.run,results:receipts.data.map(r=>({...r,phase:officialTask(run.data.form,r.ordinal,locale).phase}))});
 }
 const f=run.data.form,t=officialTask(f,ordinal,locale),view=()=>reply({state:"task",run:b.run,task:publicTask(f,ordinal,locale)});
 if(b.action==="start"||b.action==="task"||b.action==="status")return view();
 if(!Number.isInteger(b.ordinal)||b.ordinal!==ordinal)return reply({error:"stale_step"},409);
 if(b.action==="audio"){
  const phrases=audioPhrases(f,ordinal,locale);if(!phrases.length)return reply({error:"no_audio"},400);
  const clips:string[]=[];let total=0,deviceVoice=false;
  for(const phrase of phrases){try{const item=await admin.storage.from(courseAudioBucket).download(await courseAudioKey(locale,phrase));if(item.error||!item.data||item.data.size<128||item.data.size>1000000||total+item.data.size>2000000){deviceVoice=true;break;}total+=item.data.size;clips.push(b64(new Uint8Array(await item.data.arrayBuffer())));}catch{deviceVoice=true;break;}}
  // Beta accepts device speech for the authored stimulus. Delivery is not proof of actual playback.
  const recorded=await admin.from("guardian_audio_deliveries").upsert({run_id:b.run,ordinal,source:deviceVoice?"device_tts":"stored_audio"},{onConflict:"run_id,ordinal",ignoreDuplicates:true});if(recorded.error)return reply({error:"audio_unavailable"},503);
  return deviceVoice?reply({source:"device_tts",phrases}):reply({source:"stored_audio",clips});
 }
 let result:"correct"|"incorrect"|"uncertain",evidence:string;
 if(b.action==="text"){
  if(multipart||t.modality==="speaking")return reply({error:"audio_required"},400);
  if(t.modality==="listening"){
   const delivered=await admin.from("guardian_audio_deliveries").select("ordinal").eq("run_id",b.run).eq("ordinal",ordinal).maybeSingle();
   if(delivered.error||!delivered.data)return reply({error:"audio_required"},409);
  }
  result=gradeOfficialText(f,ordinal,locale,b.answer);evidence=t.modality==="listening"?"server_audio":"server_text";
 }else{
  const audio=form?.get("audio");
  if(b.action!=="speech"||t.modality!=="speaking"||!form||!b.confirm||!uuid(b.request)||!(audio instanceof File)||audio.type!=="audio/wav")return reply({error:"invalid_audio"},400);
  const delivered=await admin.from("guardian_audio_deliveries").select("ordinal").eq("run_id",b.run).eq("ordinal",ordinal).maybeSingle();if(delivered.error||!delivered.data)return reply({error:"audio_required"},409);
  const wav=new Uint8Array(await audio.arrayBuffer()),ms=guardianWavDuration(wav);if(ms===null)return reply({error:"invalid_audio"},400);
  if(betaNearSilence(wav))return reply({state:"retry"});
  const model="whisper-large-v3-turbo",quota=await admin.from("lexorune_groq_quota_latest").select("http_status,retry_after,observed_at").eq("model",model).maybeSingle();if(quota.error)return reply({error:"quota_unavailable"},503);
  const wait=quotaRetrySeconds(quota.data);if(wait>0)return reply({error:"provider_rate_limit",retryAfter:wait},429);
  // Shared hard cap; no new paid service. Reservations are never reused for approval.
  const reserved=await admin.rpc("lexorune_guardian_beta_reserve",{p_user:uid,p_request:b.request,p_locale:locale,p_form:f,p_ordinal:ordinal,p_audio_ms:ms});if(reserved.error||reserved.data!=="reserved")return reply({error:"quota_or_busy"},429);
  const begin=Date.now();let checked:ReturnType<typeof gradeGuardianProviderAudio>|null=null;
  try{const upload=new FormData();upload.set("file",audio,"answer.wav");upload.set("model",model);upload.set("response_format","verbose_json");upload.set("temperature","0");guideTargetSpeech(upload,locale);
   const response=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:upload,signal:AbortSignal.timeout(25000)});await observeGroqQuota(model,response,x=>admin.from("lexorune_groq_quota_latest").upsert(x,{onConflict:"model"}));if(response.ok){const payload=await response.json(),d=betaAsrDiagnostic(model,payload,Math.min(120000,Date.now()-begin),locale);const candidate=gradeGuardianProviderAudio(f,ordinal,locale,payload);checked=betaStrongRecognition(d)&&betaTargetSpeechEvidence(d,locale,candidate.result==="correct")?candidate:{result:"uncertain",reason:"audio_uncertain"};}
  }catch{}
  const settled=await admin.from("guardian_beta_attempts").update({status:checked?.result??"unavailable",reason:checked?.reason??"provider_unavailable",elapsed_ms:Math.min(120000,Date.now()-begin)}).eq("request_id",b.request).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
  if(settled.error||!settled.data||!checked)return reply({state:"retry"});
  result=checked.reason==="meaning_uncertain"?"incorrect":checked.result;evidence="server_audio";
 }
 if(result==="uncertain")return reply({state:"retry"});
 const saved=await admin.rpc("lexorune_guardian_commit_v2",{p_run:b.run,p_user:uid,p_ordinal:ordinal,p_result:result,p_evidence:evidence});
 if(saved.error)return reply({error:"retry"},409);
 // No per-turn correctness or transcript is revealed to the learner.
 if(saved.data?.rescued===true){const all=await admin.from("guardian_assessment_receipts").select("ordinal,result,modality").eq("run_id",b.run).order("ordinal");const rows=!all.error&&all.data?all.data.map((r:{ordinal:number;result:string;modality:string})=>({...r,phase:officialTask(run.data.form,r.ordinal,locale).phase})):undefined;return reply({state:"rescued",run:b.run,results:rows});}
 return reply({state:"recorded"});
 }catch{return reply({error:"unavailable"},409);}
});
