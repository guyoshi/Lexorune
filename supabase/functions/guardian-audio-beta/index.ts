import {recogniseSpeech,speechRecognitionModel} from "../_shared/speech-recognition.ts";
import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {gradeGuardianProviderAudio} from "../_shared/guardian-audio.ts";
import {guardianIntentRevision,oralIntent} from "../_shared/guardian-intent.ts";
import {guardianWavDuration} from "../_shared/guardian-wav.ts";
import {betaAsrModel,betaNearSilence,betaSemanticMessages,parseBetaSemantic,betaSemanticModel,betaAsrDiagnostic,betaStrongRecognition,betaAsrAgreement,betaNeedsSecond,betaOtherModel,betaIndirectWater,betaChooseRecognition,betaLanguageGate,betaLanguageEvidence,betaTargetSpeechEvidence} from "../_shared/guardian-beta-hybrid.ts";
import type {BetaSemanticVerdict,BetaAsrDiagnostic,BetaAsrModel} from "../_shared/guardian-beta-hybrid.ts";
import {observeGroqQuota,quotaRetrySeconds} from "../_shared/groq-quota.ts";
import {betaReferenceFixture,betaReferenceKey,betaReferenceFreeAllowed} from "../_shared/guardian-beta-reference.ts";
import {fishFreeModel,fishTrialAllowed,fishCatalogIsFree,fishReportedCost,fishRequest,fishHttpFailure} from "../_shared/guardian-beta-fish.ts";
const creator="8952017f-b1a7-4bd0-91f2-c6bd83e7299c";
// Voluntary adult beta outside lessons. Never creates official receipts, runs, approvals or rescues.
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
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
 if(!user.data.user.email_confirmed_at||user.data.user.is_anonymous)return reply({error:"forbidden"},403);
 const uid=user.data.user.id,owner=uid===creator;
 const observe=(model:string,response:Response)=>observeGroqQuota(model,response,row=>admin.from("lexorune_groq_quota_latest").upsert(row,{onConflict:"model"}));
 async function retry(model:string){try{const q=await admin.from("lexorune_groq_quota_latest").select("http_status,retry_after,observed_at").eq("model",model).maybeSingle();return q.error?0:quotaRetrySeconds(q.data);}catch{return 0;}}
 let publicKey=Deno.env.get("SUPABASE_ANON_KEY")??"";const pk=Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");if(pk){const keys=JSON.parse(pk);if(typeof keys.default==="string")publicKey=keys.default;}
 if(!publicKey)return reply({error:"unavailable"},503);
 const learner=createClient(Deno.env.get("SUPABASE_URL")!,publicKey,{global:{headers:{Authorization:"Bearer "+token}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 const profile=await learner.from("profiles").select("birth_date,onboarding_complete").eq("user_id",uid).maybeSingle();
 const cutoff=new Date();cutoff.setUTCFullYear(cutoff.getUTCFullYear()-18);
 if(profile.error||!profile.data?.onboarding_complete||typeof profile.data.birth_date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(profile.data.birth_date)||profile.data.birth_date>cutoff.toISOString().slice(0,10))return reply({error:"adult_beta_only"},403);
 const key=Deno.env.get("LEXORUNE_GROQ_API_KEY")?.trim();
 const enabled=Deno.env.get("LEXORUNE_AI_PILOT_ENABLED")==="true"&&Deno.env.get("LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED")==="true"&&Deno.env.get("LEXORUNE_ASR_ENABLED")!=="false"&&!!key;
 const contentType=req.headers.get("content-type")??"",isJson=contentType.startsWith("application/json"),maxBody=isJson?1024:510000;
 if(isJson&&!owner)return reply({error:"forbidden"},403);
 if(!isJson&&!contentType.startsWith("multipart/form-data")||Number(req.headers.get("content-length")??0)>maxBody)return reply({error:"invalid"},400);
 const reader=req.body?.getReader();if(!reader)return reply({error:"invalid"},400);
 const chunks:Uint8Array[]=[];let size=0;while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>maxBody){await reader.cancel();return reply({error:"size"},413);}chunks.push(part.value);}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
 if(isJson){const body=JSON.parse(new TextDecoder().decode(bytes));
 if(body?.action==="reference-generate"){
  const fixture=betaReferenceFixture(body.form,body.ordinal,body.locale);if(!owner||body.confirm!==true||!fixture)return reply({error:"invalid_reference"},400);
  const assetKey=await betaReferenceKey(fixture.form,fixture.ordinal,fixture.locale),bucket="lexorune-course-audio";
  const prior=await admin.from("audio_generation_ledger").select("state").eq("asset_key",assetKey).maybeSingle();
  if(prior.error)return reply({error:"reference_ledger"},503);if(prior.data)return prior.data.state==="ready"?reply({status:"ready"}):reply({error:"reference_review_required"},409);
  // Read the existing approved, server-side Fish plan. Never activate or bypass its gates.
  const plan=await learner.functions.invoke("course-audio",{body:{action:"plan"},headers:{Authorization:"Bearer "+token}});
  if(plan.error||plan.data?.admin!==true||plan.data?.enabled!==true)return reply({error:"reference_fish_locked"},409);
  if(!betaReferenceFreeAllowed(plan.data.model)||plan.data.pricePerMillion!==0)return reply({error:"reference_free_only"},409);
  const fishKey=Deno.env.get("FISH_AUDIO_API_KEY"),voiceConfig=Deno.env.get("FISH_AUDIO_VOICES_JSON"),budget=Number(plan.data.maxBytes);let voice:string|undefined;
  try{const parsed=JSON.parse(voiceConfig??"{}");if(typeof parsed["en-GB"]==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(parsed["en-GB"]))voice=parsed["en-GB"];}catch{}
  if(!fishKey||!voice||Deno.env.get("FISH_AUDIO_GENERATION_ENABLED")!=="true"||!Number.isSafeInteger(budget)||budget<1||budget>10000000)return reply({error:"reference_fish_locked"},409);
  const reservation=await admin.rpc("reserve_course_audio",{p_key:assetKey,p_locale:fixture.locale,p_bytes:new TextEncoder().encode(fixture.text).length,p_model:"s3-pro-free",p_voice:voice,p_budget:budget});
  if(reservation.error||reservation.data!=="reserved")return reply({error:"reference_review_required"},409);
  try{
   if(!betaReferenceFreeAllowed("s3-pro-free"))throw Error("expired");
   const fish=await fetch("https://api.fish.audio/v1/tts",{method:"POST",headers:{Authorization:"Bearer "+fishKey,"Content-Type":"application/json",model:"s3-pro-free"},body:JSON.stringify({text:fixture.text,reference_id:voice,format:"mp3",mp3_bitrate:64}),signal:AbortSignal.timeout(45000)});
   if(!fish.ok||!/^audio\\/(mpeg|mp3|x-mpeg)/i.test(fish.headers.get("content-type")??""))throw Error("provider");
   const audio=await fish.arrayBuffer(),v=new Uint8Array(audio);if(v.length<16||v.length>1000000||!(v[0]===73&&v[1]===68&&v[2]===51)&&!(v[0]===255&&(v[1]&224)===224))throw Error("format");
   const upload=await admin.storage.from(bucket).upload(assetKey,audio,{contentType:"audio/mpeg",upsert:false,cacheControl:"31536000"});if(upload.error)throw Error("storage");
   const mark=await admin.from("audio_generation_ledger").update({state:"ready"}).eq("asset_key",assetKey).eq("state","reserved").select("asset_key").maybeSingle();if(mark.error||!mark.data)return reply({error:"reference_review_required"},503);
   return reply({status:"ready"});
  }catch{await admin.from("audio_generation_ledger").update({state:"failed"}).eq("asset_key",assetKey).eq("state","reserved");return reply({error:"reference_generation_failed"},502);}
 }
 if(body?.action==="funnel-summary"){if(!owner)return reply({error:"forbidden"},403);const days=Number.isInteger(body.days)&&body.days>=1&&body.days<=400?body.days:30;const f=await admin.rpc("lexorune_funnel_summary",{p_days:days});if(f.error)return reply({error:"funnel_unavailable"},503);return reply({funnel:f.data,ownerDevelopment:true});}
 if(body?.action!=="quota-status")return reply({error:"invalid"},400);const [quota,usage]=await Promise.all([admin.from("lexorune_groq_quota_latest").select("*").order("model"),admin.rpc("lexorune_guardian_beta_usage_today")]);if(quota.error||usage.error)return reply({error:"ledger_unavailable"},503);return reply({quotas:quota.data??[],betaToday:usage.data??[],enabled,ownerDevelopment:true});}
 if(!enabled)return reply({error:"asr_disabled"},409);
 const form=await new Response(bytes,{headers:{"Content-Type":contentType}}).formData();
 const requestId=form.get("requestId"),f=form.get("guardianForm"),o=form.get("guardianOrdinal"),locale=form.get("guardianLocale"),audio=form.get("audio");
 // Generic training recognition uses the same quota and target-language policy, not a fictional guardian task.
 if(form.get("action")==="speech-recognise"){
  if(form.get("confirm")!=="true"||!uuid(requestId)||typeof locale!=="string"||!["en-GB","en-US","es-ES","es-MX"].includes(locale)||!(audio instanceof File)||audio.size<64||audio.size>480044)return reply({error:"invalid"},400);
  const own=await learner.from("adventures").select("id").eq("user_id",uid).eq("target_locale",locale).limit(1);
  if(own.error)return reply({error:"adventure_unavailable"},503);
  if(!own.data?.length&&!owner)return reply({error:"adventure_forbidden"},403);
  const wav=new Uint8Array(await audio.arrayBuffer()),ms=audio.type==="audio/wav"?guardianWavDuration(wav):null;if(ms===null)return reply({error:"invalid_audio"},400);
  if(betaNearSilence(wav))return reply({quality:"uncertain",reason:"no_speech",transcript:null,official:false});
  const model=speechRecognitionModel,wait=await retry(model);if(wait>0)return reply({error:"provider_rate_limit",retryAfter:wait},429);
  const reserved=await admin.rpc("lexorune_speech_practice_reserve",{p_user:uid,p_request:requestId,p_locale:locale,p_audio_ms:ms});
  if(reserved.error||reserved.data!=="reserved")return reply({error:["daily_limit","global_limit","busy","duplicate"].includes(reserved.data)?reserved.data:"not_reserved"},429);
  const start=Date.now();let transcript:string|null=null,quality:"usable"|"uncertain"|"unavailable"="unavailable",reason="provider_unavailable",limited=false;
  try{
   const response=await recogniseSpeech({audio,locale,key:key!,model});await observe(model,response);limited=response.status===429;
   if(response.ok){const diagnostic=betaAsrDiagnostic(model,await response.json(),Date.now()-start,locale);transcript=diagnostic.transcript;quality=betaStrongRecognition(diagnostic)&&betaTargetSpeechEvidence(diagnostic,locale,true)?"usable":"uncertain";reason=quality==="usable"?"checked":"audio_uncertain";}
  }catch{/* No retry or stored transcript. */}
  const settled=await admin.from("guardian_beta_attempts").update({status:quality==="unavailable"?"unavailable":"uncertain",reason,elapsed_ms:Math.min(120000,Date.now()-start)}).eq("request_id",requestId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
  if(settled.error||!settled.data)return reply({error:"ledger_unavailable"},503);
  if(limited)return reply({error:"provider_rate_limit"},429);
  return reply({quality,reason,transcript,official:false});
 }
 const guardianForm=typeof f==="string"&&/^[0-3]$/.test(f)?Number(f):-1,ordinal=typeof o==="string"&&/^(0|2|3|7|9)$/.test(o)?Number(o):-1;
 if(form.get("action")!=="guardian-transcribe"||form.get("confirm")!=="true"||!uuid(requestId)||!oralIntent(guardianForm,ordinal)||typeof locale!=="string"||!["en-GB","en-US","es-ES","es-MX"].includes(locale)||!(audio instanceof File)||audio.size<64||audio.size>480044)return reply({error:"invalid"},400);
 const wav=new Uint8Array(await audio.arrayBuffer()),ms=audio.type==="audio/wav"?guardianWavDuration(wav):null;if(ms===null)return reply({error:"invalid_audio"},400);
 const hybrid=form.get("betaMode")==="hybrid",model=hybrid?betaAsrModel(form.get("asrModel")):"whisper-large-v3-turbo";if(!model)return reply({error:"invalid_model"},400);
 const compare=form.get("compareModels")==="true",requestedLanguage=form.get("asrLanguage");
 if((compare||requestedLanguage!==null)&&!(owner&&hybrid))return reply({error:"forbidden"},403);
 if(requestedLanguage!==null&&requestedLanguage!=="auto"&&requestedLanguage!=="guided")return reply({error:"invalid"},400);
 // Learner recognition is guided by the target. Explicit creator comparison retains automatic/diagnostic modes.
 const automatic=hybrid&&requestedLanguage==="auto";
 const explicitDiagnostic=hybrid&&requestedLanguage==="guided";
 const fishCompare=form.get("compareFish")==="true";
 if(fishCompare&&(!owner||!hybrid||compare||form.get("fishConsent")!=="true"))return reply({error:"forbidden"},403);
 const fishKey=fishCompare?Deno.env.get("LEXORUNE_OPENROUTER_API_KEY")?.trim():null;
 if(fishCompare&&Deno.env.get("LEXORUNE_FISH_TRIAL_RESUMED")!=="true")return reply({error:"fish_paused"},409);
 if(fishCompare){if(!fishTrialAllowed()||Deno.env.get("LEXORUNE_OPENROUTER_FREE_CONFIRMED")!=="true"||!fishKey)return reply({error:"fish_free_locked"},409);
  const previous=await admin.from("guardian_beta_attempts").select("provider_cost_usd").eq("asr_model",fishFreeModel).gt("provider_cost_usd",0).limit(1);if(previous.error||previous.data?.length)return reply({error:"fish_cost_review"},409);
 }
 // No provider call and no quota reservation for near-silent audio.
 if(hybrid&&betaNearSilence(wav))return reply({result:"uncertain",reason:"no_speech",transcript:null,elapsedMs:0,official:false,rubric:guardianIntentRevision,model,source:"local"});
 // Only the confirmed creator in the settings hybrid beta bypasses internal volume counters.
 const wait=await retry(model);if(wait>0)return reply({error:"provider_rate_limit",retryAfter:wait},429);
 const reserved=await admin.rpc(owner&&hybrid?"lexorune_guardian_beta_owner_reserve":"lexorune_guardian_beta_reserve",{p_user:uid,p_request:requestId,p_locale:locale,p_form:guardianForm,p_ordinal:ordinal,p_audio_ms:ms});
 if(reserved.error||reserved.data!=="reserved")return reply({error:["daily_limit","global_limit","busy","duplicate"].includes(reserved.data)?reserved.data:"not_reserved"},429);
 const started=Date.now();
 let result:ReturnType<typeof gradeGuardianProviderAudio>|BetaSemanticVerdict|null=null,transcript:string|null=null,source="rules",semanticInput:number|null=null,semanticOutput:number|null=null,semanticAttempted=false,providerLimited=false,retryAfter:number|null=null;
 const diagnostics:BetaAsrDiagnostic[]=[];let selectedModel=model,corroborated=false;
 const uncertain={result:"uncertain",reason:"audio_uncertain"} as const;
 try{
  const configured=await admin.from("guardian_beta_attempts").update({asr_model:model}).eq("request_id",requestId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();if(configured.error||!configured.data)throw Error("ledger");
  async function recognise(which:BetaAsrModel){
   const start=Date.now();const response=await recogniseSpeech({audio:audio as File,locale,key:key!,model:which,automatic,timeoutMs:hybrid?15000:25000});
   const snapshot=await observe(which,response);const data=response.ok?await response.json():null;
   const diagnostic=betaAsrDiagnostic(which,data,Date.now()-start,locale);diagnostics.push(diagnostic);
   return {diagnostic,grade:data?gradeGuardianProviderAudio(guardianForm,ordinal,locale,data):null,limited:response.status===429,retryAfter:snapshot?.retry_after??null};
  }
  const first=await recognise(model);providerLimited=first.limited;retryAfter=first.retryAfter;
  if(first.grade){result=first.grade;transcript=first.diagnostic.transcript;
   if(hybrid&&first.diagnostic.quality!=="usable")result=uncertain;
   if(!hybrid&&(!betaStrongRecognition(first.diagnostic)||!betaTargetSpeechEvidence(first.diagnostic,locale,result.result==="correct")))result=uncertain;
   if(hybrid&&owner&&!fishCompare&&!providerLimited&&(compare||automatic&&betaLanguageEvidence(first.diagnostic,locale)!=="other")&&(betaNeedsSecond(compare,first.diagnostic.quality,result.result)||first.diagnostic.avgLogprob!==null&&first.diagnostic.avgLogprob<-.65)){
    const alternate=betaOtherModel(model);
    // Each additional provider attempt has its own metadata row, under the authenticated creator's original reservation.
    // No additional learner quota or retries; bound both calls to 15s each and one semantic call to 12s.
    if(await retry(alternate)===0){
     const secondId=crypto.randomUUID();
     const extra=await admin.from("guardian_beta_attempts").insert({request_id:secondId,user_id:uid,target_locale:locale,form:guardianForm,ordinal,audio_ms:ms,development:true,asr_model:alternate}).select("request_id").maybeSingle();
     if(!extra.error&&extra.data){
      let second:Awaited<ReturnType<typeof recognise>>|null=null;
      try{second=await recognise(alternate);}catch{/* no retry */}
      const secondGrade=second?.grade&&second.diagnostic.quality==="usable"?second.grade:second?.grade?uncertain:null;
      const settledExtra=await admin.from("guardian_beta_attempts").update({status:secondGrade?.result??"unavailable",reason:secondGrade?.reason??"provider_unavailable",elapsed_ms:second?.diagnostic.elapsedMs??null}).eq("request_id",secondId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
      if(settledExtra.error||!settledExtra.data){result=uncertain;source="comparison_ledger_unavailable";}
      else if(second&&betaAsrAgreement(first.diagnostic,second.diagnostic)){corroborated=true;source=compare?"comparison_agreed":"asr_agreed";}
      else if(second&&secondGrade){const choice=betaChooseRecognition(first.diagnostic,result.result,second.diagnostic,secondGrade.result);
       if(choice==="primary"){source="asr_primary_retained";}
       else if(choice==="alternate"){result=secondGrade;transcript=second.diagnostic.transcript;selectedModel=alternate;source="asr_fallback";}
       else {result=uncertain;source=first.diagnostic.quality==="usable"&&second.diagnostic.quality==="usable"?"asr_disagreement":"asr_unconfirmed";}
      }else if(first.diagnostic.quality!=="usable"||result.result!=="correct"||compare){result=uncertain;source="asr_unconfirmed";}
     }else if(compare||result.result!=="correct"){result=uncertain;source="comparison_ledger_unavailable";}
    }else if(compare||result.result!=="correct"){result=uncertain;source="asr_rate_limit";}
   }
   if(fishCompare){
    // Fish is diagnostic only until calibrated. No semantic call or third ASR in this mode.
    result=uncertain;source="fish_comparison";
    const fishId=crypto.randomUUID();let fishCost:number|null=null,fishText:string|null=null,fishStatus="unavailable",fishStart=Date.now(),fishHttpStatus:number|null=null,fishStage="catalogue";
    try{
     const price=await fetch("https://openrouter.ai/api/v1/models?output_modalities=all",{headers:{Authorization:"Bearer "+fishKey},signal:AbortSignal.timeout(6000)});
     if(!price.ok){fishHttpStatus=price.status;source=fishHttpFailure(price.status);throw Error("catalogue_http");}
     if(!fishCatalogIsFree(await price.json())||!fishTrialAllowed()){source="fish_catalogue_locked";throw Error("free_catalog_unconfirmed");}
     fishStage="reservation";
     const extra=await admin.from("guardian_beta_attempts").insert({request_id:fishId,user_id:uid,target_locale:locale,form:guardianForm,ordinal,audio_ms:ms,development:true,asr_model:fishFreeModel}).select("request_id").maybeSingle();
     if(extra.error||!extra.data)throw Error("ledger");
     try{
      if(!fishTrialAllowed())throw Error("expired");
      fishStage="transcription";
      const response=await fetch("https://openrouter.ai/api/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+fishKey,"Content-Type":"application/json","HTTP-Referer":"https://lexorune.pages.dev","X-OpenRouter-Title":"Lexorune"},body:JSON.stringify(fishRequest(wav,locale,automatic)),signal:AbortSignal.timeout(15000)});
      fishHttpStatus=response.status;
      if(response.ok){const data=await response.json();fishCost=fishReportedCost(data?.usage);if(fishCost!==null&&fishCost>0){source="fish_cost_review";}else if(typeof data?.text==="string"&&data.text.trim()&&data.text.length<=240){fishText=data.text.trim();fishStatus="uncertain";}else{source="fish_empty_response";}}
      else source=fishHttpFailure(response.status);
     }finally{const saved=await admin.from("guardian_beta_attempts").update({status:fishStatus,reason:fishStatus==="uncertain"?"audio_uncertain":"provider_unavailable",elapsed_ms:Math.min(120000,Date.now()-fishStart),provider_cost_usd:fishCost}).eq("request_id",fishId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();if(saved.error||!saved.data){source="fish_ledger_unavailable";fishText=null;}}
    }catch{if(source==="fish_comparison")source=fishStage==="reservation"?"fish_ledger_unavailable":"fish_unavailable";}
    diagnostics.push({model:fishFreeModel,transcript:fishText,quality:fishText?"uncertain":"unavailable",avgLogprob:null,noSpeech:null,compression:null,elapsedMs:Date.now()-fishStart,language:null,providerCostUsd:fishCost,providerHttpStatus:fishHttpStatus,providerStage:fishStage});
    if(!fishText&&source==="fish_comparison")source="fish_unavailable";
   }else if(hybrid&&(explicitDiagnostic||automatic&&betaLanguageGate(true,diagnostics,selectedModel,locale,result.result==="correct")!=="confirmed"||!automatic&&!betaTargetSpeechEvidence(diagnostics.find(d=>d.model===selectedModel)!,locale,result.result==="correct"))){result=uncertain;source=explicitDiagnostic?"guided_diagnostic":"language_uncertain";}
   else if(hybrid&&betaIndirectWater(guardianForm,ordinal,locale,transcript)&&result.reason!=="audio_uncertain")result={result:"uncertain",reason:"meaning_uncertain"};
   else if(hybrid&&result.reason==="meaning_uncertain"&&transcript){const messages=betaSemanticMessages(guardianForm,ordinal,locale,transcript);if(messages){source="semantic_unavailable";if(await retry(betaSemanticModel)>0){source="semantic_rate_limit";}else try{semanticAttempted=true;const verdict=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:betaSemanticModel,messages,max_completion_tokens:256,reasoning_effort:"low",response_format:{type:"json_object"},temperature:0}),signal:AbortSignal.timeout(12000)});await observe(betaSemanticModel,verdict);if(verdict.status===429)source="semantic_rate_limit";if(verdict.ok){const d=await verdict.json();const count=(n:unknown)=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<=10000?n:null;semanticInput=count(d.usage?.prompt_tokens);semanticOutput=count(d.usage?.completion_tokens);const judged=parseBetaSemantic(d.choices?.[0]?.message?.content);if(judged&&semanticInput!==null&&semanticOutput!==null){result=judged;source="semantic";if(judged.result==="incorrect"&&(!corroborated||judged.reason==="other_language")){result={result:"uncertain",reason:judged.reason==="other_language"?"audio_uncertain":"meaning_uncertain"};}}}}catch{/* preserve uncertain result; no retry */}}}
  }
 }catch{/* No automatic retry after transport failures; no transcript or audio stored. */}
 if(hybrid&&owner&&result?.result==="incorrect"&&!corroborated){result=uncertain;}
 if(hybrid&&compare&&diagnostics.length!==2&&result){result=uncertain;source="comparison_incomplete";}
 const elapsedMs=Math.min(120000,Date.now()-started);
 const settled=await admin.from("guardian_beta_attempts").update({status:result?.result??"unavailable",reason:result?.reason==="other_language"?"checked":result?.reason??"provider_unavailable",elapsed_ms:elapsedMs,semantic_attempted:semanticAttempted,semantic_input_tokens:semanticInput,semantic_output_tokens:semanticOutput}).eq("request_id",requestId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
 if(settled.error||!settled.data)return reply({error:"ledger_unavailable"},503);
 if(providerLimited)return reply({error:"provider_rate_limit",retryAfter},429);
 return result?reply({...result,transcript,elapsedMs,official:false,rubric:guardianIntentRevision,...(hybrid?{model:selectedModel,source,semanticInput,semanticOutput,asrLanguage:automatic?"auto":"guided",diagnostics}:{})}):reply({error:"transcription_unavailable"},503);
 }catch{return reply({error:"unavailable"},503);}
});
