import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {parsePilotInput,pilotMessages,pilotReservation,parsePilotReply,pilotModel,pilotMaxCompletion,worldPackMessages,parseWorldPackReply,parseCompanionChoices,companionMessages,parseCompanionReply} from "./protocol.ts";
import type {WorldChoice,CompanionChoice} from "./protocol.ts";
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
 if(Number(req.headers.get("content-length")??0)>4096)return reply({error:"size"},413);
 const body=await req.text();if(body.length>4096)return reply({error:"size"},413);
 const b=JSON.parse(body);
 const key=Deno.env.get("LEXORUNE_GROQ_API_KEY")?.trim();
 // A human must verify a dedicated free-only organisation first. No billing upgrade or automatic enable.
 const enabled=Deno.env.get("LEXORUNE_AI_PILOT_ENABLED")==="true"&&Deno.env.get("LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED")==="true"&&!!key;
 if(b.action==="status"){
  const [summary,recent,history]=await Promise.all([admin.rpc("lexorune_ai_pilot_summary"),admin.from("lexorune_ai_pilot_usage").select("purpose,created_at,reserved_tokens,input_tokens,output_tokens,status,elapsed_ms").order("created_at",{ascending:false}).limit(10),admin.rpc("lexorune_ai_cost_history")]);
  if(summary.error||recent.error||history.error||!summary.data||!history.data)return reply({error:"ledger_unavailable"},503);
  return reply({enabled,keyConfigured:!!key,fishKeyConfigured:!!Deno.env.get("FISH_AUDIO_API_KEY")?.trim(),model:pilotModel,ownerDevelopment:true,limits:{completion:pilotMaxCompletion},...summary.data,costHistory:history.data,recent:recent.data??[]});
 }
 if(!uuid(b.requestId)||!["test","prepare_world","companion_choice"].includes(b.action))return reply({error:"invalid"},400);
 if(!enabled)return reply({error:"disabled"},503);
 let purpose:string,messages:{role:string;content:string}[],worldOptions:WorldChoice[]|null=null,companionOptions:CompanionChoice[]|null=null;
 if(b.action==="prepare_world"){
  // Resolve the request and all choices from the owner's authenticated server data.
  const request=await admin.from("world_pack_requests").select("id,adventure_id,world_id,target_locale,curriculum_version").eq("id",b.requestId).eq("user_id",uid).maybeSingle();
  if(request.error||!request.data||!["island","village"].includes(request.data.world_id))return reply({error:"invalid"},400);
  const r=request.data;
  const [adventure,world,options,profile,memory]=await Promise.all([
   admin.from("adventures").select("target_locale,goal,self_reported_level").eq("id",r.adventure_id).eq("user_id",uid).maybeSingle(),
   admin.from("curriculum_worlds").select("enabled,curriculum_version").eq("id",r.world_id).maybeSingle(),
   admin.from("curriculum_locale_phases").select("phase_id,phrase_options").eq("target_locale",r.target_locale).eq("world_id",r.world_id).eq("route_version",r.curriculum_version).order("display_order"),
   admin.from("profiles").select("interface_locale").eq("user_id",uid).maybeSingle(),
   admin.from("learner_personal_memory").select("personalisation_consent,interest").eq("user_id",uid).maybeSingle()
  ]);
  if(adventure.error||world.error||options.error||profile.error||memory.error||!adventure.data||!world.data?.enabled||world.data.curriculum_version!==r.curriculum_version||adventure.data.target_locale!==r.target_locale||!options.data?.length||options.data.length>30)return reply({error:"invalid"},400);
  worldOptions=options.data.map(o=>({id:o.phase_id,phrases:o.phrase_options as string[]}));
  if(worldOptions.some(o=>typeof o.id!=="string"||!Array.isArray(o.phrases)||!o.phrases.length||o.phrases.some(p=>typeof p!=="string")))return reply({error:"invalid"},400);
  const goal=["travel","work","everyday","study","culture","other"].includes(adventure.data.goal)?adventure.data.goal:"other";
  const level=["beginner","some","intermediate","advanced","unsure"].includes(adventure.data.self_reported_level)?adventure.data.self_reported_level:"unsure";
  const interest=memory.data?.personalisation_consent&&["games","films","travel","nature","food","sport","reading"].includes(memory.data.interest)?memory.data.interest:undefined;
  messages=worldPackMessages(worldOptions,{variant:r.target_locale,ui:profile.data?.interface_locale==="en-GB"?"en-GB":"pt-BR",goal,level,interest});purpose="prepare_world";
 }else if(b.action==="companion_choice"){
  if(!uuid(b.adventureId)||!["daily_greeting","memory_question"].includes(b.purpose))return reply({error:"invalid"},400);
  const choices=parseCompanionChoices(b.choices);if(!choices)return reply({error:"invalid"},400);
  const [a,p,m]=await Promise.all([admin.from("adventures").select("target_locale,goal,self_reported_level").eq("id",b.adventureId).eq("user_id",uid).maybeSingle(),admin.from("profiles").select("interface_locale").eq("user_id",uid).maybeSingle(),admin.from("learner_personal_memory").select("personalisation_consent,memory_questions_enabled,interest").eq("user_id",uid).maybeSingle()]);
  if(a.error||p.error||m.error||!a.data)return reply({error:"invalid"},400);
  const consent=m.data?.personalisation_consent===true;
  if(b.purpose==="memory_question"&&(!consent||!m.data?.memory_questions_enabled||choices.some(c=>c.category!=="question"||!["direct","curious","gentle"].includes(c.id))))return reply({error:"invalid"},400);
  if(b.purpose==="daily_greeting"&&choices.some(c=>c.category==="question"||c.category==="interest"&&!consent))return reply({error:"invalid"},400);
  const goal=["travel","work","everyday","study","culture","other"].includes(a.data.goal)?a.data.goal:"other";
  const level=["beginner","some","intermediate","advanced","unsure"].includes(a.data.self_reported_level)?a.data.self_reported_level:"unsure";
  const interest=consent&&["games","films","travel","nature","food","sport","reading"].includes(m.data?.interest)?m.data?.interest:undefined;
  companionOptions=choices;purpose=b.purpose;messages=companionMessages(choices,{purpose,variant:a.data.target_locale,ui:p.data?.interface_locale==="en-GB"?"en-GB":"pt-BR",goal,level,interest});
 }else{
  const input=parsePilotInput(b);if(!input)return reply({error:"invalid"},400);messages=pilotMessages(input);purpose=input.purpose;
 }
 const reserved=pilotReservation(messages);
 if(reserved>3500)return reply({error:"size"},400);
 const reservation=await admin.rpc("lexorune_ai_pilot_reserve",{p_user:uid,p_request:b.requestId,p_purpose:purpose,p_tokens:reserved});
 if(reservation.error)return reply({error:"ledger_unavailable"},503);
 if(reservation.data!=="reserved")return reply({error:reservation.data},429);
 const start=Date.now();
 let inputTokens:number|null=null,outputTokens:number|null=null,status="failed",result=null;
 try{
  const response=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:pilotModel,messages,max_completion_tokens:pilotMaxCompletion,reasoning_effort:"low",response_format:{type:"json_object"},temperature:0.2}),signal:AbortSignal.timeout(25000)});
  if(response.ok){const data=await response.json();inputTokens=safeCount(data.usage?.prompt_tokens);outputTokens=safeCount(data.usage?.completion_tokens);result=worldOptions?parseWorldPackReply(data.choices?.[0]?.message?.content,worldOptions):companionOptions?parseCompanionReply(data.choices?.[0]?.message?.content,companionOptions):parsePilotReply(data.choices?.[0]?.message?.content);if(result&&inputTokens!==null&&outputTokens!==null)status="ok";}
 }catch{/* No retry; uncertain provider usage remains reserved. */}
 const elapsed=Math.min(120000,Date.now()-start);
 const settled=await admin.from("lexorune_ai_pilot_usage").update({status,input_tokens:inputTokens,output_tokens:outputTokens,elapsed_ms:elapsed}).eq("request_id",b.requestId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
 if(settled.error||!settled.data)return reply({error:"ledger_unavailable"},503);
 if(status!=="ok")return reply({error:"provider_unavailable"},503);
 return reply({result,usage:{inputTokens,outputTokens,reserved,elapsed}});
 }catch{return reply({error:"unavailable"},503);}
});
