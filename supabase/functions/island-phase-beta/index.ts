import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {phaseBetaRevision,phaseBetaPhases,phaseBetaBank,phaseBetaHash,phaseBetaPublicTask,phaseBetaStimulus,gradePhaseBetaText,gradePhaseBetaSpeechDetailed,phaseBetaSpeechModel} from "../_shared/phase-beta.ts";
import {uuid,localeOk} from "../_shared/island-revised-learning.ts";
import {guardianWavDuration} from "../_shared/guardian-wav.ts";
import {betaNearSilence,guideTargetSpeech} from "../_shared/guardian-beta-hybrid.ts";
import {observeGroqQuota,quotaRetrySeconds} from "../_shared/groq-quota.ts";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]),table="island_phase_beta_runs",attempts="island_phase_beta_audio_attempts";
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
 if(multipart){form=await new Response(bytes,{headers:{"Content-Type":type}}).formData();b={action:form.get("action"),adventure:form.get("adventure"),phase:form.get("phase"),run:form.get("run"),ordinal:Number(form.get("ordinal")),request:form.get("request"),confirm:form.get("confirm")==="true"};}
 else b=JSON.parse(new TextDecoder().decode(bytes));
 if(!b||!uuid(b.adventure)||typeof b.phase!=="string"||!phaseBetaPhases.includes(b.phase)||!["status","start","task","audio","text","speech","skip"].includes(b.action))return reply({error:"invalid"},400);
 const a=await learner.from("adventures").select("id,target_locale").eq("id",b.adventure).eq("user_id",uid).maybeSingle();
 if(a.error||!a.data||!localeOk(a.data.target_locale))return reply({error:"scope"},403);const locale=a.data.target_locale,scope={adventure_id:b.adventure,user_id:uid,target_locale:locale,phase_id:b.phase,content_revision:phaseBetaRevision};
 const route=await learner.rpc("lexorune_locale_route",{p_adventure_id:b.adventure});
 if(route.error||!Array.isArray(route.data)||!route.data.some(x=>x.phase_id===b.phase&&["available","approved"].includes(x.state)))return reply({error:"phase_locked"},403);
 const approval=await learner.from("locale_phase_approvals").select("transfer_at,retained_at").eq("adventure_id",b.adventure).eq("target_locale",locale).eq("phase_id",b.phase).eq("route_version","0.1.0").maybeSingle();
 if(approval.error)return reply({error:"history"},503);
 const due=!!approval.data&&!approval.data.retained_at&&Date.now()-Date.parse(approval.data.transfer_at)>=86400000;
 const currentMode=approval.data?"retention":"transfer";
 if((b.action==="status"||b.action==="start")&&approval.data&&!due)return reply({state:"passed",mode:approval.data.retained_at?"retention":"transfer"});
 const profile=await learner.from("profiles").select("birth_date,onboarding_complete").eq("user_id",uid).maybeSingle(),cutoff=new Date();cutoff.setUTCFullYear(cutoff.getUTCFullYear()-18);
 const adult=!profile.error&&profile.data?.onboarding_complete===true&&typeof profile.data.birth_date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(profile.data.birth_date)&&profile.data.birth_date<=cutoff.toISOString().slice(0,10);
 const key=Deno.env.get("LEXORUNE_GROQ_API_KEY")?.trim(),provider=Deno.env.get("LEXORUNE_AI_PILOT_ENABLED")==="true"&&Deno.env.get("LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED")==="true"&&Deno.env.get("LEXORUNE_ASR_ENABLED")!=="false"&&!!key;
 if(!adult||!provider)return reply({state:!adult?"adult_only":"unavailable",mode:currentMode});
 const ready=await admin.rpc("lexorune_phase_beta_ready",{p_adventure:b.adventure,p_user:uid,p_locale:locale,p_phase:b.phase});
 if(ready.error)return reply({error:"unavailable"},503);if(ready.data!==true)return reply({state:"preparation_required",mode:currentMode});
 const query=()=>admin.from(table).select("id,mode,bank_hash,tasks,receipts,delivered,completed_at,passed").match(scope);
 if(b.action==="status"){
  const active=await query().eq("mode",currentMode).is("completed_at",null).maybeSingle();if(active.error)return reply({error:"history"},503);
  if(active.data)b.run=active.data.id;
  else {
   const last=await query().eq("mode",currentMode).not("completed_at","is",null).order("started_at",{ascending:false}).limit(1).maybeSingle();if(last.error)return reply({error:"history"},503);
   if(last.data)b.run=last.data.id;else return reply({state:"ready",mode:currentMode});
  }
 }
 if(b.action==="start"){
  const bank=phaseBetaBank(b.phase,locale,currentMode),hash=await phaseBetaHash(bank);
  const started=await admin.rpc("lexorune_phase_beta_begin",{p_adventure:b.adventure,p_user:uid,p_locale:locale,p_phase:b.phase,p_mode:currentMode,p_hash:hash,p_tasks:bank.map(t=>({step:t.activity.id,modality:t.modality}))});
  if(started.error||!uuid(started.data))return reply({error:"start_unavailable"},409);b.run=started.data;
 }
 if(!uuid(b.run))return reply({error:"invalid_run"},400);
 const r=await query().eq("id",b.run).maybeSingle();if(r.error||!r.data)return reply({error:"scope"},403);
 const row=r.data,mode=row.mode;if(mode!=="transfer"&&mode!=="retention")return reply({error:"history"},409);
 const bank=phaseBetaBank(b.phase,locale,mode),hash=await phaseBetaHash(bank);
 if(hash!==row.bank_hash||!Array.isArray(row.tasks)||row.tasks.length!==bank.length||row.tasks.some((x,i)=>x.step!==bank[i].activity.id||x.modality!==bank[i].modality)||!Array.isArray(row.receipts)||row.receipts.length>bank.length||row.receipts.some((x,i)=>x.ordinal!==i||x.step!==bank[i].activity.id))return reply({error:"revision_changed"},409);
 const ordinal=row.receipts.length,total=bank.length,base={run:row.id,mode,total};
 if(row.completed_at)return reply({state:row.passed?"passed":"finished",...base,results:row.receipts.map(x=>({ordinal:x.ordinal,modality:x.modality,result:x.result,lesson:bank[x.ordinal].lesson}))});
 const task=bank[ordinal];if(!task)return reply({error:"history"},409);
 if(b.action==="status"||b.action==="start"||b.action==="task")return reply({state:"task",...base,task:phaseBetaPublicTask(task,ordinal,locale,mode)});
 if(!Number.isInteger(b.ordinal)||b.ordinal!==ordinal)return reply({error:"stale_step"},409);
 if(b.action==="audio"){
  const phrase=phaseBetaStimulus(task,locale);if(!phrase)return reply({error:"audio_unavailable"},400);
  const delivered=await admin.rpc("lexorune_phase_beta_deliver",{p_run:row.id,p_user:uid,p_ordinal:ordinal});if(delivered.error||delivered.data!==true)return reply({error:"audio_unavailable"},409);
  return reply({phrase});
 }
 let heard:string|null=null,retryReason="unconfirmed";let result:"correct"|"incorrect"|"inconclusive"|"unassessed",source:string,request:string|null=null;
 if(b.action==="skip"){if(multipart)return reply({error:"invalid"},400);result="unassessed";source="self_report";}
 else if(b.action==="text"){
  if(multipart||task.modality==="speaking"||task.modality==="listening"&&!row.delivered?.includes(ordinal))return reply({error:"audio_required"},409);
  result=gradePhaseBetaText(task,bank,locale,b.answer);source=task.modality==="listening"?"server_audio":"server_text";
 }else {
  const audio=form?.get("audio");
  if(b.action!=="speech"||task.modality!=="speaking"||!form||!b.confirm||!uuid(b.request)||!(audio instanceof File)||audio.type!=="audio/wav")return reply({error:"invalid_audio"},400);
  const wav=new Uint8Array(await audio.arrayBuffer()),ms=guardianWavDuration(wav);if(ms===null)return reply({error:"invalid_audio"},400);
  if(betaNearSilence(wav))return reply({state:"retry",reason:"no_speech"});
  const prior=await admin.from(attempts).select("request_id").eq("run_id",row.id).eq("user_id",uid).eq("ordinal",ordinal).eq("status","inconclusive").limit(1).maybeSingle();
  if(prior.error)return reply({state:"retry",reason:"provider_unavailable"});
  const model=phaseBetaSpeechModel(!!prior.data);
  const quota=await admin.from("lexorune_groq_quota_latest").select("http_status,retry_after,observed_at").eq("model",model).maybeSingle();if(quota.error)return reply({error:"quota_unavailable"},503);
  const wait=quotaRetrySeconds(quota.data);if(wait>0)return reply({error:"provider_rate_limit",retryAfter:wait},429);
  request=b.request;const reserved=await admin.rpc("lexorune_phase_beta_reserve",{p_run:row.id,p_user:uid,p_request:request,p_ordinal:ordinal,p_audio_ms:ms});if(reserved.error||reserved.data!=="reserved")return reply({error:"quota_or_busy"},429);
  const begin=Date.now();let checked:"correct"|"incorrect"|"inconclusive"|null=null;
  try{
   const upload=new FormData();upload.set("file",audio,"answer.wav");upload.set("model",model);upload.set("response_format","verbose_json");upload.set("temperature","0");
   guideTargetSpeech(upload,locale); // target locale from owned adventure, never the expected answer.
   const response=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:upload,signal:AbortSignal.timeout(25000)});
   await observeGroqQuota(model,response,x=>admin.from("lexorune_groq_quota_latest").upsert(x,{onConflict:"model"}));
   if(response.ok){const body=await response.json();const evidence=gradePhaseBetaSpeechDetailed(task,bank,locale,body,Math.min(120000,Date.now()-begin),model,true);heard=evidence.transcript;checked=evidence.result;retryReason=evidence.reason;
    if(checked==="inconclusive")console.info("phase speech retry",model,retryReason);}
  }catch{}
  const settled=await admin.from(attempts).update({status:checked??"unavailable"}).eq("request_id",request).eq("user_id",uid).eq("run_id",row.id).eq("status","reserved").select("request_id").maybeSingle();
  if(settled.error||!settled.data||!checked)return reply({state:"retry",reason:"provider_unavailable"});
  result=checked;source="server_audio";
 }
 if(result==="inconclusive")return reply({state:"retry",reason:retryReason,...(heard?{transcript:heard}:{})});
 const saved=await admin.rpc("lexorune_phase_beta_commit",{p_run:row.id,p_user:uid,p_ordinal:ordinal,p_step:task.activity.id,p_result:result,p_source:source,p_request:request});
 if(saved.error||saved.data!==true)return reply({error:"retry"},409);
 return reply({state:"recorded",...(heard?{transcript:heard}:{})});
 }catch{return reply({error:"unavailable"},409);}
});
