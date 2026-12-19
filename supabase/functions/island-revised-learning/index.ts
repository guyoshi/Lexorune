import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {contract,lessonIds,phaseFor,localeOk,modeOk,uuid,emptyState,status,detail,summary,publicRun,startRun,submit,taughtChunks,memoryProjection} from "../_shared/island-revised-learning.ts";
import type {State} from "../_shared/island-revised-learning.ts";
import {phaseLessonSchedule} from "../../../src/lib/adaptive-lesson-plan.ts";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const table="island_revised_learning";
// Navigation metadata from completed server practice runs, never assessment authority.
function completedPractice(state:State,locale:string,lesson:string){return state.runs.filter(r=>r.mode==="practice"&&r.completed_at&&r.target_locale===locale&&r.phase_id===phaseFor(lesson)).map(r=>({runId:r.id,completedAt:r.completed_at!}));}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"",headers={"Content-Type":"application/json","Cache-Control":"no-store",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"method"},405);
 try{
  const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!token)return reply({error:"auth"},401);
  const envKey=(legacy:string,modern:string)=>{const raw=Deno.env.get(modern);if(raw){const k=JSON.parse(raw);if(typeof k.default==="string")return k.default;}return Deno.env.get(legacy)??"";};
  const secret=envKey("SUPABASE_SERVICE_ROLE_KEY","SUPABASE_SECRET_KEYS"),pub=envKey("SUPABASE_ANON_KEY","SUPABASE_PUBLISHABLE_KEYS"),url=Deno.env.get("SUPABASE_URL");
  if(!secret||!pub||!url)return reply({error:"unavailable"},503);
  const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}}),user=await admin.auth.getUser(token);
  if(user.error||!user.data.user||!user.data.user.email_confirmed_at||user.data.user.is_anonymous)return reply({error:"auth"},401);
  const uid=user.data.user.id,learner=createClient(url,pub,{global:{headers:{Authorization:"Bearer "+token}},auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const reader=req.body?.getReader();if(!reader)return reply({error:"invalid"},400);
  const decoder=new TextDecoder();let raw="",size=0;while(true){const p=await reader.read();if(p.done)break;size+=p.value.byteLength;if(size>8192){await reader.cancel();return reply({error:"size"},413);}raw+=decoder.decode(p.value,{stream:true});}raw+=decoder.decode();
  let b;try{b=JSON.parse(raw);}catch{return reply({error:"invalid"},400);}
  if(!b||b.contract!==contract||!uuid(b.adventure)||!localeOk(b.locale)||!["overview","status","start","get","recover","submit","history"].includes(b.action))return reply({error:"invalid"},400);
  const locale=b.locale,lesson=b.lesson,phase=b.action==="overview"?b.phase:typeof lesson==="string"?phaseFor(lesson):undefined;
  if(b.action!=="history"&&(typeof phase!=="string"||!lessonIds.some(id=>phaseFor(id)===phase)))return reply({error:"invalid_phase"},400);
  // ES-MX frozen (Etapa B): official Cumprimentos does not serve it; stored
  // state is preserved and history remains readable, nothing is deleted.
  if(b.action!=="history"&&phase==="island.greet"&&locale==="es-MX")return reply({error:"locale_frozen"},403);
  const a=await learner.from("adventures").select("id,target_locale,goal,goal_detail").eq("id",b.adventure).eq("user_id",uid).maybeSingle();
  if(a.error||!a.data||a.data.target_locale!==locale)return reply({error:"scope"},403);
  const scope={adventure_id:b.adventure,user_id:uid,target_locale:locale,contract};
  const query=()=>admin.from(table).select("lesson_id,state,version").match(scope);
  if(b.action==="history"){
   const offset=b.offset??0;if(!Number.isInteger(offset)||offset<0||offset>100000)return reply({error:"invalid_offset"},400);
   const rows=await query();if(rows.error)return reply({error:"unavailable"},503);
   const parts=(rows.data??[]).filter(r=>lessonIds.includes(r.lesson_id)).map(r=>memoryProjection(r.lesson_id,locale,r.state as State)),known=[...new Set(parts.flatMap(p=>p.known))],events=parts.flatMap(p=>p.events).sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id)),lastActivity=parts.reduce<number|null>((n,p)=>p.lastActivity===null?n:Math.max(n??p.lastActivity,p.lastActivity),null);
   const practiceCompletions=(rows.data??[]).filter(r=>lessonIds.includes(r.lesson_id)).flatMap(r=>completedPractice(r.state as State,locale,r.lesson_id).map(p=>({lessonId:r.lesson_id,...p})));
   return reply({contract,known,events:events.slice(offset,offset+1000),lastActivity,practiceCompletions,next:offset+1000<events.length?offset+1000:null});
  }
  const route=await learner.rpc("lexorune_locale_route",{p_adventure_id:b.adventure});
  if(route.error||!Array.isArray(route.data)||!route.data.some(r=>r.phase_id===phase&&["available","approved"].includes(r.state)))return reply({error:"phase_locked"},403);
  if(b.action==="overview"){
   // Only the owner, locale and server-authorised phase can reach this snapshot.
   // Planning is navigation metadata, not assessment authority.
   const rs=await query();if(rs.error)return reply({error:"unavailable"},503);
   const scopedRows=(rs.data??[]).filter(r=>lessonIds.includes(r.lesson_id));
   const ids=lessonIds.filter(id=>phaseFor(id)===phase);
   const lessons=ids.map(id=>{const state:State=scopedRows.find(x=>x.lesson_id===id)?.state??emptyState();return {id,...summary(state),practiceCompletions:completedPractice(state,locale,id)};});
   const parts=scopedRows.map(r=>memoryProjection(r.lesson_id,locale,r.state as State));
   const goal=typeof a.data.goal==="string"?a.data.goal:"",detail=typeof a.data.goal_detail==="string"?a.data.goal_detail:"";
   const schedule=phaseLessonSchedule(phase,locale,ids,lessons,[...new Set(parts.flatMap(p=>p.known))],parts.flatMap(p=>p.events),{goal,detail},Date.now());
   return reply({contract,lessons,schedule});
  }
  const scoped={...scope,lesson_id:lesson};
  let row=await query().eq("lesson_id",lesson).maybeSingle();if(row.error)return reply({error:"unavailable"},503);
  if(!row.data&&b.action==="status")return reply(status(emptyState()));
  if(!row.data&&b.action==="start"){const created=await admin.from(table).upsert({...scoped,state:emptyState()},{onConflict:"adventure_id,target_locale,lesson_id,contract",ignoreDuplicates:true});if(created.error)return reply({error:"unavailable"},503);row=await query().eq("lesson_id",lesson).maybeSingle();}
  if(row.error||!row.data)return reply({error:"not_found"},404);
  const state=row.data.state as State,version=row.data.version,now=new Date().toISOString();
  if(b.action==="status")return reply(status(state));
  if(b.action==="start"){
   if(!modeOk(b.mode))return reply({error:"invalid_mode"},400);
   const existing=state.runs.find(r=>r.mode===b.mode&&!r.completed_at);if(existing)return reply(publicRun(existing));
   const known=new Set<string>();
   if(b.mode==="retention"){const earlier=lessonIds.slice(0,lessonIds.indexOf(lesson));if(earlier.length){const prior=await query().in("lesson_id",earlier);if(prior.error)return reply({error:"unavailable"},503);for(const item of prior.data??[])if(summary(item.state as State).practiced)for(const id of taughtChunks(item.lesson_id,locale))known.add(id);}}
   const run=await startRun(state,lesson,locale,b.mode,known,now);
   const saved=await admin.from(table).update({state,version:version+1,updated_at:now}).match(scoped).eq("version",version).select("version").maybeSingle();
   if(saved.error||!saved.data)return reply({error:"retry"},409);return reply(publicRun(run));
  }
  if(!uuid(b.run))return reply({error:"invalid_run"},400);
  const run=state.runs.find(r=>r.id===b.run&&r.content_revision===b.revision);
  if(!run)return reply({error:"not_found"},404);
  if(b.action==="get")return reply(detail(state,run));
  const k=b.key;if(!k||!uuid(k.id)||k.run_id!==run.id||k.revision!==run.content_revision||typeof k.step_id!=="string"||!Number.isInteger(k.ordinal))return reply({error:"invalid_receipt"},400);
  if(b.action==="recover"){const receipt=state.receipts.find(r=>r.id===k.id&&r.run_id===run.id&&r.ordinal===k.ordinal&&r.step_id===k.step_id);return reply({found:!!receipt,value:receipt?{run:publicRun(run),receipt}:null});}
  const receipt=await submit(state,lesson,run,k,b.answer,now);
  const saved=await admin.from(table).update({state,version:version+1,updated_at:now}).match(scoped).eq("version",version).select("version").maybeSingle();
  if(saved.error||!saved.data)return reply({error:"retry"},409);
  return reply({run:publicRun(run),receipt});
 }catch{return reply({error:"practice_unavailable"},409);}
});
