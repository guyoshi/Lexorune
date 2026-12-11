import {gradeGuardianProviderAudio} from "../_shared/guardian-audio.ts";
import {oralIntent} from "../_shared/guardian-intent.ts";
import {localTravelReply} from "./travel-canon.ts";
import {localCanonReply} from "./canon.ts";
import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {parsePilotInput,pilotMessages,pilotReservation,parsePilotReply,pilotModel,pilotMaxCompletion,worldPackMessages,parseWorldPackReply,parseCompanionChoices,companionMessages,parseCompanionReply,chatFreeEnds,chatSpeechText,chatReplyHash,chatAudioKey,lexoGuard,localLexoRedirect,contextualLexoMessages,parseContextualLexoReply,safeguardModel,moderationMessages,moderationAllows,asrModel,asrFileExtension,cleanTranscript,mergeMemoryFacts,relevantMemoryFacts,explicitInterestDetail,explicitForget} from "./protocol.ts";
import type {WorldChoice,CompanionChoice,ContextualCourse,PilotInput} from "./protocol.ts";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const uid="8952017f-b1a7-4bd0-91f2-c6bd83e7299c"; // Same confirmed creator as Studio.
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const safeCount=(x:unknown)=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0&&x<=1000000?x:null;
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"method"},405);
 try{
 const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!token)return reply({error:"auth"},401);
 let secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
 const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){const keys=JSON.parse(raw);if(typeof keys.default==="string")secret=keys.default;}
 if(!secret)return reply({error:"unavailable"},503);
 const admin=createClient(Deno.env.get("SUPABASE_URL")!,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const user=await admin.auth.getUser(token);if(user.error||!user.data.user)return reply({error:"auth"},401);
 if(user.data.user.id!==uid||!user.data.user.email_confirmed_at)return reply({error:"forbidden"},403);
 // Curriculum and learner data are deliberately not granted to service_role.
 // Use the verified learner JWT and existing ownership RLS; keep billing/ledger privileged.
 let publicKey=Deno.env.get("SUPABASE_ANON_KEY")??"";
 const publishable=Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");if(publishable){const keys=JSON.parse(publishable);if(typeof keys.default==="string")publicKey=keys.default;}
 if(!publicKey)return reply({error:"unavailable"},503);
 const learnerDb=createClient(Deno.env.get("SUPABASE_URL")!,publicKey,{global:{headers:{Authorization:"Bearer "+token}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const multipart=(req.headers.get("content-type")??"").startsWith("multipart/form-data");
 const sizeLimit=multipart?1050000:4096;
 if(Number(req.headers.get("content-length")??0)>sizeLimit)return reply({error:"size"},413);
 const reader=req.body?.getReader();if(!reader)return reply({error:"invalid"},400);let length=0;const chunks:Uint8Array[]=[];while(true){const part=await reader.read();if(part.done)break;length+=part.value.byteLength;if(length>sizeLimit){await reader.cancel();return reply({error:"size"},413);}chunks.push(part.value);}
 const bytes=new Uint8Array(length);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
 const form=multipart?await new Response(bytes,{headers:{"Content-Type":req.headers.get("content-type")!}}).formData():null;
 const b=form?{action:form.get("action"),requestId:form.get("requestId"),adventureId:form.get("adventureId"),confirm:form.get("confirm")==="true",guardianForm:form.get("guardianForm"),guardianOrdinal:form.get("guardianOrdinal"),guardianLocale:form.get("guardianLocale")}:JSON.parse(new TextDecoder().decode(bytes));
 const key=Deno.env.get("LEXORUNE_GROQ_API_KEY")?.trim();
 // A human must verify a dedicated free-only organisation first. No billing upgrade or automatic enable.
 const enabled=Deno.env.get("LEXORUNE_AI_PILOT_ENABLED")==="true"&&Deno.env.get("LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED")==="true"&&!!key;
 const asrEnabled=enabled&&Deno.env.get("LEXORUNE_ASR_ENABLED")!=="false";
 const fishKey=Deno.env.get("FISH_AUDIO_API_KEY")?.trim(),fishVoice=Deno.env.get("LEXORUNE_FISH_CHAT_VOICE_ID")?.trim()??"";
 const fishVoiceConfigured=/^[a-zA-Z0-9_-]{1,128}$/.test(fishVoice);
 const fishChatEnabled=enabled&&!!fishKey&&fishVoiceConfigured&&Deno.env.get("LEXORUNE_FISH_CHAT_ENABLED")==="true"&&Deno.env.get("LEXORUNE_FISH_CHAT_FREE_CONFIRMED")==="true"&&Date.now()<chatFreeEnds;
 const realVoiceEnabled=fishChatEnabled&&Deno.env.get("LEXORUNE_FISH_CHAT_REAL_CONFIRMED")==="true";
 if(b.action==="status"){
  const [summary,recent,history,chatAudio,asr]=await Promise.all([admin.rpc("lexorune_ai_pilot_summary"),admin.from("lexorune_ai_pilot_usage").select("purpose,created_at,reserved_tokens,input_tokens,output_tokens,status,elapsed_ms").order("created_at",{ascending:false}).limit(10),admin.rpc("lexorune_ai_cost_history"),admin.rpc("lexorune_chat_audio_summary"),admin.rpc("lexorune_asr_summary")]);
  if(summary.error||recent.error||history.error||chatAudio.error||asr.error||!summary.data||!history.data)return reply({error:"ledger_unavailable"},503);
  return reply({enabled,keyConfigured:!!key,fishKeyConfigured:!!fishKey,fishVoiceConfigured,fishChatEnabled,realVoiceEnabled,asrEnabled,asrHistory:asr.data??[],chatAudioHistory:chatAudio.data??[],model:pilotModel,ownerDevelopment:true,limits:{completion:pilotMaxCompletion},...summary.data,costHistory:history.data,recent:recent.data??[]});
 }
 if(b.action==="transcribe"||b.action==="guardian-transcribe"){
  const guardian=b.action==="guardian-transcribe";
  const guardianForm=typeof b.guardianForm==="string"&&/^[0-3]$/.test(b.guardianForm)?Number(b.guardianForm):-1;
  const guardianOrdinal=typeof b.guardianOrdinal==="string"&&/^(0|2|3|7|9)$/.test(b.guardianOrdinal)?Number(b.guardianOrdinal):-1;
  const guardianLocale=b.guardianLocale;
  if(guardian&&(!oralIntent(guardianForm,guardianOrdinal)||!["en-GB","en-US","es-ES","es-MX"].includes(guardianLocale)))return reply({error:"invalid_guardian_task"},400);
  if(!asrEnabled)return reply({error:"asr_disabled"},409);
  if(!form||b.confirm!==true||!uuid(b.requestId)||(!guardian&&!uuid(b.adventureId)))return reply({error:"invalid"},400);
  // Guardian lab is owner-only and synthetic; it does not read or modify learner progress.
  if(!guardian){const a=await learnerDb.from("adventures").select("id").eq("id",b.adventureId).eq("user_id",uid).maybeSingle();
  if(a.error)return reply({error:"adventure_unavailable"},503);if(!a.data)return reply({error:"adventure_forbidden"},403);}
  const audio=form.get("audio");if(!(audio instanceof File)||audio.size<64||audio.size>1000000)return reply({error:"invalid_audio"},400);
  const ext=asrFileExtension(audio.type);if(!ext)return reply({error:"invalid_audio"},400);
  const reservation=await admin.rpc("lexorune_ai_pilot_reserve",{p_user:uid,p_request:b.requestId,p_purpose:"transcription",p_tokens:1});
  if(reservation.error||reservation.data!=="reserved")return reply({error:reservation.data??"ledger_unavailable"},429);
  const start=Date.now();const configured=await admin.from("lexorune_ai_pilot_usage").update({model:asrModel,input_usd_per_million:0,output_usd_per_million:0,audio_usd_per_hour:0.04}).eq("request_id",b.requestId).eq("user_id",uid).select("request_id").maybeSingle();
  if(configured.error||!configured.data)return reply({error:"ledger_unavailable"},503);
  let text:string|null=null,seconds:number|null=null,ok=false,guardianResult:ReturnType<typeof gradeGuardianProviderAudio>|null=null;
  try{const upload=new FormData();upload.set("file",audio,"recording."+ext);upload.set("model",asrModel);upload.set("response_format","verbose_json");upload.set("temperature","0");if(guardian)upload.set("language",guardianLocale.startsWith("es")?"es":"en");
   const response=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:upload,signal:AbortSignal.timeout(25000)});
   if(response.ok){const data=await response.json();seconds=typeof data.duration==="number"&&Number.isFinite(data.duration)&&data.duration>=0?data.duration:null;if(guardian){guardianResult=gradeGuardianProviderAudio(guardianForm,guardianOrdinal,guardianLocale,data);ok=true;}else{text=cleanTranscript(data.text);ok=!!text;}}
  }catch{/* no automatic retry, no audio persistence */}
  const settled=await admin.from("lexorune_ai_pilot_usage").update({status:ok?"ok":"failed",input_tokens:0,output_tokens:0,audio_seconds:seconds,elapsed_ms:Math.min(120000,Date.now()-start)}).eq("request_id",b.requestId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
  if(settled.error||!settled.data)return reply({error:"ledger_unavailable"},503);
  return ok?reply(guardian?{...guardianResult,official:false,rubric:"island-pre-a1-intent-v1"}:{text}):reply({error:"transcription_unavailable"},503);
 }
 if(b.action==="speak"){
  if(b.confirm!==true||!uuid(b.requestId)||!["en-GB","en-US","es-ES","es-MX"].includes(b.variant))return reply({error:"invalid"},400);
  const text=chatSpeechText(b.text);if(!text)return reply({error:"invalid"},400);
  const receipt=await admin.from("lexorune_ai_pilot_usage").select("reply_audio_hash").eq("request_id",b.requestId).eq("user_id",uid).eq("status","ok").maybeSingle();
  if(receipt.error||!receipt.data?.reply_audio_hash||receipt.data.reply_audio_hash!==await chatReplyHash(b.variant,text))return reply({error:"invalid_reply"},400);
  const asset=await chatAudioKey(uid,b.variant,text),path=uid+"/"+asset+".mp3",bucket=admin.storage.from("lexorune-chat-audio");
  const existing=await admin.from("lexorune_chat_audio").select("state").eq("asset_key",asset).eq("user_id",uid).maybeSingle();
  if(existing.error)return reply({error:"ledger_unavailable"},503);
  if(existing.data){
   if(existing.data.state!=="ready")return reply({error:"audio_review_required"},409);
   const url=await bucket.createSignedUrl(path,120);if(url.error||!url.data?.signedUrl)return reply({error:"audio_missing_review"},503);
   const hit=await admin.rpc("lexorune_chat_audio_hit",{p_key:asset,p_user:uid});if(hit.error)return reply({error:"ledger_unavailable"},503);
   return reply({url:url.data.signedUrl,cached:true});
  }
  if(!fishChatEnabled)return reply({error:"fish_chat_disabled"},409);
  const reserved=await admin.from("lexorune_chat_audio").insert({asset_key:asset,user_id:uid,model:"s3-pro-free",voice_id:fishVoice,locale:b.variant,bytes:new TextEncoder().encode(text).length,price_per_million:0});
  if(reserved.error)return reply({error:"audio_reserved_or_unavailable"},409);
  try{
   const fish=await fetch("https://api.fish.audio/v1/tts",{method:"POST",headers:{Authorization:"Bearer "+fishKey,"Content-Type":"application/json",model:"s3-pro-free"},body:JSON.stringify({text,reference_id:fishVoice,format:"mp3",mp3_bitrate:64}),signal:AbortSignal.timeout(45000)});
   if(!fish.ok||!/^audio\/(mpeg|mp3|x-mpeg)/i.test(fish.headers.get("content-type")??""))throw Error("provider");
   const bytes=await fish.arrayBuffer(),view=new Uint8Array(bytes);
   if(bytes.byteLength<16||bytes.byteLength>5242880||(!(view[0]===73&&view[1]===68&&view[2]===51)&&!(view[0]===255&&(view[1]&224)===224)))throw Error("format");
   const upload=await bucket.upload(path,bytes,{contentType:"audio/mpeg",upsert:false,cacheControl:"0"});if(upload.error)throw Error("storage");
   const mark=await admin.from("lexorune_chat_audio").update({state:"ready"}).eq("asset_key",asset).eq("user_id",uid);if(mark.error)return reply({error:"audio_review_required"},503);
   const url=await bucket.createSignedUrl(path,120);if(url.error||!url.data?.signedUrl)return reply({error:"audio_missing_review"},503);
   return reply({url:url.data.signedUrl,cached:false});
  }catch{await admin.from("lexorune_chat_audio").update({state:"failed"}).eq("asset_key",asset).eq("user_id",uid);return reply({error:"audio_review_required"},502);}
 }
 if(!uuid(b.requestId)||!["test","prepare_world","companion_choice","whatslexo","lesson_help","oral_feedback","phrase_feedback"].includes(b.action))return reply({error:"invalid"},400);
 if(!enabled)return reply({error:"disabled"},503);
 let purpose:string,messages:{role:string;content:string}[],worldOptions:WorldChoice[]|null=null,companionOptions:CompanionChoice[]|null=null,course:ContextualCourse|null=null,chatInput:PilotInput|null=null,memoryRevision:number|null=null,memorySnapshot:unknown=null,memoryInterestSnapshot:unknown=null,memoryDetailSnapshot:unknown=null;
 if(b.action==="prepare_world"){
  // Resolve the request and all choices from the owner's authenticated server data.
  const request=await learnerDb.from("world_pack_requests").select("id,adventure_id,world_id,target_locale,curriculum_version").eq("id",b.requestId).eq("user_id",uid).maybeSingle();
  if(request.error||!request.data||!["island","village"].includes(request.data.world_id))return reply({error:"invalid"},400);
  const r=request.data;
  const [adventure,world,options,profile,memory]=await Promise.all([
   learnerDb.from("adventures").select("target_locale,goal,self_reported_level").eq("id",r.adventure_id).eq("user_id",uid).maybeSingle(),
   learnerDb.from("curriculum_worlds").select("enabled,curriculum_version").eq("id",r.world_id).maybeSingle(),
   learnerDb.from("curriculum_locale_phases").select("phase_id,phrase_options").eq("target_locale",r.target_locale).eq("world_id",r.world_id).eq("route_version",r.curriculum_version).order("display_order"),
   learnerDb.from("profiles").select("interface_locale").eq("user_id",uid).maybeSingle(),
   learnerDb.from("learner_personal_memory").select("personalisation_consent,interest").eq("user_id",uid).maybeSingle()
  ]);
  if(adventure.error||world.error||options.error||profile.error||memory.error||!adventure.data||!world.data?.enabled||world.data.curriculum_version!==r.curriculum_version||adventure.data.target_locale!==r.target_locale||!options.data?.length||options.data.length>30)return reply({error:"invalid"},400);
  worldOptions=options.data.map(o=>({id:o.phase_id,phrases:o.phrase_options as string[]}));
  if(worldOptions.some(o=>typeof o.id!=="string"||!Array.isArray(o.phrases)||!o.phrases.length||o.phrases.some(p=>typeof p!=="string")))return reply({error:"invalid"},400);
  const goal=["travel","work","everyday","study","culture","other"].includes(adventure.data.goal)?adventure.data.goal:"other";
  const level=["beginner","some","intermediate","advanced","unsure"].includes(adventure.data.self_reported_level)?adventure.data.self_reported_level:"unsure";
  const interest=b.useMemory===true&&b.confirm===true&&memory.data?.personalisation_consent&&["games","films","travel","nature","food","sport","reading","study","music"].includes(memory.data.interest)?memory.data.interest:undefined;
  messages=worldPackMessages(worldOptions,{variant:r.target_locale,ui:profile.data?.interface_locale==="en-GB"?"en-GB":"pt-BR",goal,level,interest});purpose="prepare_world";
 }else if(b.action==="companion_choice"){
  if(!uuid(b.adventureId)||!["daily_greeting","memory_question"].includes(b.purpose))return reply({error:"invalid"},400);
  const choices=parseCompanionChoices(b.choices);if(!choices)return reply({error:"invalid"},400);
  const [a,p,m]=await Promise.all([learnerDb.from("adventures").select("target_locale,goal,self_reported_level").eq("id",b.adventureId).eq("user_id",uid).maybeSingle(),learnerDb.from("profiles").select("interface_locale").eq("user_id",uid).maybeSingle(),learnerDb.from("learner_personal_memory").select("personalisation_consent,memory_questions_enabled,interest").eq("user_id",uid).maybeSingle()]);
  if(a.error||p.error||m.error||!a.data)return reply({error:"invalid"},400);
  const consent=b.useMemory===true&&b.confirm===true&&m.data?.personalisation_consent===true;
  if(b.purpose==="memory_question"&&(!consent||!m.data?.memory_questions_enabled||choices.some(c=>c.category!=="question"||!["direct","curious","gentle"].includes(c.id))))return reply({error:"invalid"},400);
  if(b.purpose==="daily_greeting"&&choices.some(c=>c.category==="question"||c.category==="interest"&&!consent))return reply({error:"invalid"},400);
  const goal=["travel","work","everyday","study","culture","other"].includes(a.data.goal)?a.data.goal:"other";
  const level=["beginner","some","intermediate","advanced","unsure"].includes(a.data.self_reported_level)?a.data.self_reported_level:"unsure";
  const interest=consent&&["games","films","travel","nature","food","sport","reading","study","music"].includes(m.data?.interest)?m.data?.interest:undefined;
  companionOptions=choices;purpose=b.purpose;messages=companionMessages(choices,{purpose,variant:a.data.target_locale,ui:p.data?.interface_locale==="en-GB"?"en-GB":"pt-BR",goal,level,interest});
 }else if(["whatslexo","lesson_help","oral_feedback","phrase_feedback"].includes(b.action)){
  if(b.confirm!==true||!uuid(b.adventureId))return reply({error:"invalid"},400);
  const [a,p,m]=await Promise.all([learnerDb.from("adventures").select("target_locale,goal,self_reported_level").eq("id",b.adventureId).eq("user_id",uid).maybeSingle(),learnerDb.from("profiles").select("interface_locale,birth_date").eq("user_id",uid).maybeSingle(),learnerDb.from("learner_personal_memory").select("personalisation_consent,interest,interest_question_state,revision,personal_memory,interest_detail").eq("user_id",uid).maybeSingle()]);
  if(a.error||p.error||m.error||!a.data||!p.data)return reply({error:"invalid"},400);
  const ui=p.data.interface_locale==="en-GB"?"en-GB":"pt-BR";
  let message=b.message,activity:ContextualCourse["activity"];
  if(b.action!=="whatslexo"){
   if(typeof b.phaseId!=="string"||!/^island\.[a-z-]+$/.test(b.phaseId))return reply({error:"invalid"},400);
   const phase=await learnerDb.from("curriculum_locale_phases").select("phrase_options,released").eq("phase_id",b.phaseId).eq("target_locale",a.data.target_locale).eq("route_version","0.1.0").maybeSingle();
   if(phase.error||!phase.data?.released)return reply({error:"invalid"},400);
   const activeAssessment=await learnerDb.from("island_study_runs").select("id").eq("adventure_id",b.adventureId).eq("user_id",uid).in("mode",["transfer","retention"]).is("completed_at",null).limit(1);
   if(activeAssessment.error||activeAssessment.data?.length)return reply({error:"assessment_active"},409);
   if(b.action==="lesson_help"){
    if(!uuid(b.runId))return reply({error:"invalid"},400);
    const run=await learnerDb.from("island_study_runs").select("id,mode,cursor,phase_id").eq("id",b.runId).eq("adventure_id",b.adventureId).eq("user_id",uid).eq("phase_id",b.phaseId).eq("mode","practice").maybeSingle();
    if(run.error||!run.data||run.data.cursor<1)return reply({error:"lesson_context_unavailable"},409);
   }else if(b.action==="oral_feedback"){
    const run=await learnerDb.from("island_study_runs").select("id").eq("adventure_id",b.adventureId).eq("user_id",uid).eq("phase_id",b.phaseId).eq("mode","practice").not("completed_at","is",null).limit(1);
    if(run.error||!run.data?.length||typeof b.prompt!=="string"||b.prompt.length>240||lexoGuard(b.prompt))return reply({error:"lesson_context_unavailable"},409);
    activity={kind:"oral_feedback",phase:b.phaseId,examples:[],prompt:b.prompt};
   }else{
    if(!uuid(b.attemptId))return reply({error:"invalid"},400);
    const attempt=await admin.from("island_block_attempts").select("exercise_id,answer,result,mode").eq("id",b.attemptId).eq("user_id",uid).eq("adventure_id",b.adventureId).eq("target_locale",a.data.target_locale).eq("mode","production").maybeSingle();
    if(attempt.error||!attempt.data||attempt.data.answer==="__unknown__")return reply({error:"invalid"},400);
    const exercise=await learnerDb.from("island_block_exercises").select("phase_id,prompt_pt,prompt_en,model").eq("id",attempt.data.exercise_id).eq("target_locale",a.data.target_locale).eq("route_version","0.1.0").eq("phase_id",b.phaseId).maybeSingle();
    if(exercise.error||!exercise.data)return reply({error:"invalid"},400);
    message=attempt.data.answer;activity={kind:"phrase_feedback",phase:b.phaseId,examples:[],prompt:ui==="en-GB"?exercise.data.prompt_en:exercise.data.prompt_pt,model:exercise.data.model,observed:attempt.data.result};
   }
   activity={...(activity??{kind:"lesson_help",phase:b.phaseId}),examples:(Array.isArray(phase.data.phrase_options)?phase.data.phrase_options:[]).filter((x:unknown)=>typeof x==="string"&&x.length<=100).slice(0,4)};
  }
  const input=parsePilotInput({purpose:"chat",variant:a.data.target_locale,ui,message,history:b.action==="whatslexo"?b.history:undefined});
  if(!input)return reply({error:"invalid"},400);
  const blocked=lexoGuard(input.message);
  if(blocked)return reply({result:localLexoRedirect(ui,blocked),usage:{inputTokens:0,outputTokens:0,reserved:0,elapsed:0},speechRequestId:null,local:true});
  if(input.history&&(lexoGuard(input.history.learner)||lexoGuard(input.history.lexo)))delete input.history;
  // Fixed authorial replies for exact safe biography questions; no model, tokens, private memory or moderation calls.
  if(b.action==="whatslexo"){const fixed=localTravelReply(input)??localCanonReply(input);if(fixed)return reply({result:fixed,usage:{inputTokens:0,outputTokens:0,reserved:0,elapsed:0},speechRequestId:null,local:true,source:"canon"});}
  const [approved,options]=await Promise.all([
   learnerDb.from("locale_phase_approvals").select("phase_id,transfer_at,retained_at").eq("adventure_id",b.adventureId).eq("target_locale",a.data.target_locale).eq("route_version","0.1.0").not("transfer_at","is",null).order("transfer_at",{ascending:false}).limit(12),
   learnerDb.from("curriculum_locale_phases").select("phase_id,phrase_options").eq("target_locale",a.data.target_locale).eq("route_version","0.1.0").eq("world_id","island").order("display_order").limit(30)
  ]);
  if(approved.error||options.error)return reply({error:"context_unavailable"},503);
  const ids=(approved.data??[]).map(r=>r.phase_id).filter(x=>typeof x==="string");
  const examples=(options.data??[]).filter(r=>ids.includes(r.phase_id)).flatMap(r=>Array.isArray(r.phrase_options)?r.phrase_options.filter((v:unknown)=>typeof v==="string"&&v.length<=80).slice(0,1):[]).slice(-6);
  const today=new Date();today.setUTCFullYear(today.getUTCFullYear()-18);
  const consent=m.data?.personalisation_consent===true&&typeof p.data.birth_date==="string"&&p.data.birth_date<=today.toISOString().slice(0,10)&&b.useMemory===true;
  const interest=consent&&["games","films","travel","nature","food","sport","reading","study","music"].includes(m.data?.interest)?m.data?.interest:undefined;
  const allowMemory=consent,allowInterest=consent&&m.data?.interest===null&&m.data?.interest_question_state==="unasked";
  if(consent){const forget=explicitForget(input.message,m.data?.personal_memory,m.data?.interest);if(forget){let changed=false;if(forget.changed){const patch={personal_memory:forget.memory,...(forget.clearInterest?{interest:null,interest_detail:null,interest_question_state:"skipped",specific_question_asked:false}:{})};const saved=await learnerDb.from("learner_personal_memory").update(patch).eq("user_id",uid).eq("revision",m.data?.revision).eq("personalisation_consent",true).select("revision").maybeSingle();if(saved.error||!saved.data)return reply({error:"memory_conflict"},409);changed=true;}return reply({result:{feedback:changed?(ui==="en-GB"?"I will not keep that in memory.":"Não vou mais guardar essa informação."):(ui==="en-GB"?"I do not have that fact saved.":"Não encontrei esse fato na memória."),outcome:"explain",next:"",newExpression:null},usage:{inputTokens:0,outputTokens:0,reserved:0,elapsed:0},speechRequestId:null,local:true});}}
  course={variant:input.variant,ui,goal:["travel","work","everyday","study","culture","other"].includes(a.data.goal)?a.data.goal:"other",declaredLevel:["beginner","some","intermediate","advanced","unsure"].includes(a.data.self_reported_level)?a.data.self_reported_level:"unsure",approvedPhases:ids.slice(0,8),reviewedExamples:examples,interest,allowMemory,allowInterest,facts:consent?relevantMemoryFacts(m.data?.personal_memory,input.message,a.data.goal):[],activity};
  memoryRevision=allowMemory?Number(m.data?.revision):null;memorySnapshot=m.data?.personal_memory;memoryInterestSnapshot=m.data?.interest;memoryDetailSnapshot=m.data?.interest_detail;chatInput=input;purpose=b.action==="whatslexo"?"chat":b.action;messages=contextualLexoMessages(input,course);
  // Trim optional context before refusing a long prompt; never trim learner intent silently.
  while(pilotReservation(messages)>3500&&course.facts?.length){course.facts.pop();messages=contextualLexoMessages(input,course);}
  while(pilotReservation(messages)>3500&&course.reviewedExamples.length){course.reviewedExamples.pop();messages=contextualLexoMessages(input,course);}
  if(pilotReservation(messages)>3500&&input.history){delete input.history;messages=contextualLexoMessages(input,course);}
  while(pilotReservation(messages)>3500&&course.approvedPhases.length){course.approvedPhases.pop();messages=contextualLexoMessages(input,course);}
 }else{
  const input=parsePilotInput(b);if(!input)return reply({error:"invalid"},400);const blocked=lexoGuard(input.message);if(blocked)return reply({result:localLexoRedirect(input.ui,blocked),usage:{inputTokens:0,outputTokens:0,reserved:0,elapsed:0},speechRequestId:null,local:true});if(input.history&&(lexoGuard(input.history.learner)||lexoGuard(input.history.lexo)))delete input.history;messages=pilotMessages(input);purpose=input.purpose;chatInput=input;
 }
 const reserved=pilotReservation(messages);
 if(reserved>3500)return reply({error:"size"},400);
 const reservation=await admin.rpc("lexorune_ai_pilot_reserve",{p_user:uid,p_request:b.requestId,p_purpose:purpose,p_tokens:reserved});
 if(reservation.error)return reply({error:"ledger_unavailable"},503);
 if(reservation.data!=="reserved")return reply({error:reservation.data},429);
 const start=Date.now();
 // The parent reservation stays in flight until both independent checks finish.
 async function moderate(text:string,stage:"input"|"output"){
  const checkId=crypto.randomUUID(),messages=moderationMessages(text,stage),reserved=pilotReservation(messages);
  if(reserved>3500)return "unavailable";
  const row=await admin.from("lexorune_ai_pilot_usage").insert({request_id:checkId,user_id:uid,purpose:"moderation_"+stage,model:safeguardModel,reserved_tokens:reserved,input_usd_per_million:0.075,output_usd_per_million:0.30});
  if(row.error)return "unavailable";
  const started=Date.now();let allowed=false,measured=false,inp:number|null=null,out:number|null=null;
  try{const response=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:safeguardModel,messages,max_completion_tokens:256,reasoning_effort:"low",response_format:{type:"json_object"},temperature:0}),signal:AbortSignal.timeout(12000)});
   if(response.ok){const data=await response.json();inp=safeCount(data.usage?.prompt_tokens);out=safeCount(data.usage?.completion_tokens);measured=inp!==null&&out!==null;allowed=measured&&moderationAllows(data.choices?.[0]?.message?.content);}
  }catch{}
  const saved=await admin.from("lexorune_ai_pilot_usage").update({status:measured?"ok":"failed",input_tokens:inp,output_tokens:out,elapsed_ms:Math.min(120000,Date.now()-started)}).eq("request_id",checkId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
  return saved.error||!saved.data||!measured?"unavailable":allowed?"allow":"block";
 }
 const moderateChat=!!chatInput;
 const inputModeration=moderateChat?await moderate([chatInput?.history?.learner,chatInput?.message].filter(Boolean).join("\n"),"input"):"allow";
 if(inputModeration!=="allow"){
  const stopped=await admin.from("lexorune_ai_pilot_usage").update({status:"failed",input_tokens:0,output_tokens:0,elapsed_ms:Math.min(120000,Date.now()-start)}).eq("request_id",b.requestId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
  if(stopped.error||!stopped.data)return reply({error:"ledger_unavailable"},503);
  return reply({result:inputModeration==="unavailable"?{feedback:(chatInput?.ui==="en-GB"?"Lexo is temporarily unavailable. Try again later.":"Lexo está temporariamente indisponível. Tente novamente mais tarde."),outcome:"uncertain",next:"",newExpression:null}:localLexoRedirect(chatInput?.ui??"pt-BR","redirect"),speechRequestId:null,local:true,usage:{inputTokens:0,outputTokens:0,reserved,elapsed:Date.now()-start}});
 }
 let inputTokens:number|null=null,outputTokens:number|null=null,status="failed",result=null;
 try{
  const response=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:pilotModel,messages,max_completion_tokens:pilotMaxCompletion,reasoning_effort:"low",response_format:{type:"json_object"},temperature:0.2}),signal:AbortSignal.timeout(25000)});
  if(response.ok){const data=await response.json();inputTokens=safeCount(data.usage?.prompt_tokens);outputTokens=safeCount(data.usage?.completion_tokens);result=worldOptions?parseWorldPackReply(data.choices?.[0]?.message?.content,worldOptions):companionOptions?parseCompanionReply(data.choices?.[0]?.message?.content,companionOptions):course&&chatInput?parseContextualLexoReply(data.choices?.[0]?.message?.content,chatInput,course):parsePilotReply(data.choices?.[0]?.message?.content);if(result&&inputTokens!==null&&outputTokens!==null)status="ok";}
 }catch{/* No retry; uncertain provider usage remains reserved. */}
 if(status==="ok"&&moderateChat&&result&&"feedback" in result&&typeof result.feedback==="string"){const decision=await moderate([result.feedback,result.next,"memoryFacts" in result?JSON.stringify(result.memoryFacts):"","activitySlot" in result?JSON.stringify(result.activitySlot):""].filter(Boolean).join(" "),"output");if(decision==="unavailable")result={feedback:chatInput?.ui==="en-GB"?"I couldn’t prepare a reply just now. Try again later.":"Não consegui preparar uma resposta agora. Tente novamente mais tarde.",outcome:"uncertain",next:"",newExpression:null,memoryInterest:null,memoryFacts:[]};else if(decision==="block")result={...localLexoRedirect(chatInput?.ui??"pt-BR","redirect"),memoryInterest:null,memoryFacts:[]};}
 const elapsed=Math.min(120000,Date.now()-start);
 if(status==="ok"&&b.action==="test"&&result&&"feedback" in result&&typeof result.feedback==="string"&&lexoGuard([result.feedback,result.next].filter(Boolean).join(" ")))result=localLexoRedirect(b.ui,"redirect");
 const spoken=status==="ok"&&(b.action==="test"||b.action==="whatslexo"&&realVoiceEnabled)&&result&&"feedback" in result&&typeof result.feedback==="string"?chatSpeechText([result.feedback,result.next].filter(Boolean).join("\n")):null;
 const reply_audio_hash=spoken?await chatReplyHash(course?.variant??b.variant,spoken):null;
 const settled=await admin.from("lexorune_ai_pilot_usage").update({status,input_tokens:inputTokens,output_tokens:outputTokens,elapsed_ms:elapsed,reply_audio_hash}).eq("request_id",b.requestId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
 if(settled.error||!settled.data)return reply({error:"ledger_unavailable"},503);
 if(status!=="ok")return reply({error:"provider_unavailable"},503);
 // Recheck consent and revision atomically; never overwrite existing memory or retry a conflict.
 if(course?.allowMemory&&memoryRevision!==null&&result&&"memoryInterest" in result){
  const patch:Record<string,unknown>={};
  if(course.allowInterest&&typeof result.memoryInterest==="string"){patch.interest=result.memoryInterest;patch.interest_question_state="answered";}
  const detail=chatInput?explicitInterestDetail(chatInput.message):null;if(detail&&result.outcome==="explain"&&memoryDetailSnapshot===null&&(patch.interest===detail.interest||memoryInterestSnapshot===detail.interest))patch.interest_detail=detail.detail;
  if("memoryFacts" in result&&Array.isArray(result.memoryFacts)&&result.memoryFacts.length){const next=mergeMemoryFacts(memorySnapshot,result.memoryFacts);if(JSON.stringify(next)!==JSON.stringify(memorySnapshot??{}))patch.personal_memory=next;}
  let cacheRevision=memoryRevision;
  if(Object.keys(patch).length){const saved=await learnerDb.from("learner_personal_memory").update(patch).eq("user_id",uid).eq("revision",memoryRevision).eq("personalisation_consent",true).select("revision").maybeSingle();cacheRevision=saved.error||!saved.data?null:Number(saved.data.revision);}
  if(cacheRevision!==null&&"activitySlot" in result&&result.activitySlot&&typeof result.activitySlot==="object"&&"fact" in result.activitySlot&&"fragments" in result.activitySlot){const slot=result.activitySlot;await admin.rpc("lexorune_cache_personal_activity",{p_user:uid,p_revision:cacheRevision,p_fact:slot.fact,p_fragments:slot.fragments});}
 }
 return reply({result,speechRequestId:reply_audio_hash?b.requestId:null,usage:{inputTokens,outputTokens,reserved,elapsed}});
 }catch{return reply({error:"unavailable"},503);}
});
