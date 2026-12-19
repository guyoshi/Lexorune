import {supabase} from "../supabase";
import type {TargetLocale} from "./core";
import type {RevisionTransport,RevisionRun,RevisionStatus,RevisionDetail,RevisionResult,PendingReceipt} from "./revision-player";
import {resumeGreetingActivities} from "./greeting-revision";
import {referenceLesson,referenceRevisionFor} from "../worlds/island/reference-lessons";
import {contextualGreetingRevision} from "../worlds/island/greeting-activities";
export const revisedIslandContract="island-revised-learning-v1";
export type PracticeCompletion={runId:string;completedAt:string};
export type RevisedLessonSummary={id:string;practiced:boolean;started:boolean;transfer:boolean;retained:boolean;practiceCompletions?:PracticeCompletion[]};
type Scope={adventure:string;locale:TargetLocale};
async function call(scope:Scope,body:Record<string,unknown>){if(!supabase)throw Error("offline");const r=await supabase.functions.invoke("island-revised-learning",{body:{...body,...scope,contract:revisedIslandContract}});if(r.error||!r.data)throw Error("practice unavailable");return r.data;}
export type RevisedSchedule={eligible:string[];recommended:string|null;blocked:Array<{id:string;missing:string[]}>;remaining:number};
export function parseRevisedSchedule(value:unknown,lessons:readonly RevisedLessonSummary[]):RevisedSchedule|null{
 if(!value||typeof value!=="object")return null;
 const x=value as RevisedSchedule,ids=new Set(lessons.filter(l=>!l.practiced).map(l=>l.id));
 if(!Array.isArray(x.eligible)||!Array.isArray(x.blocked)||x.remaining!==ids.size)return null;
 if(x.eligible.some(id=>!ids.has(id))||x.blocked.some(b=>!b||!ids.has(b.id)||!Array.isArray(b.missing)||!b.missing.length||b.missing.some(id=>typeof id!=="string")))return null;
 const all=[...x.eligible,...x.blocked.map(b=>b.id)];
 if(all.length!==ids.size||new Set(all).size!==all.length||x.recommended!==(x.eligible[0]??null))return null;
 return x;
}
export async function revisedOverviewWithSchedule(scope:Scope,phase:string):Promise<{lessons:RevisedLessonSummary[];schedule:RevisedSchedule|null}>{
 const d=await call(scope,{action:"overview",phase});if(d.contract!==revisedIslandContract||!Array.isArray(d.lessons))throw Error("overview");
 const lessons=d.lessons.filter((x:RevisedLessonSummary)=>typeof x.id==="string"&&[x.practiced,x.started,x.transfer,x.retained].every(v=>typeof v==="boolean"));
 return {lessons,schedule:parseRevisedSchedule(d.schedule,lessons)};
}
export async function revisedOverview(scope:Scope,phase:string):Promise<RevisedLessonSummary[]>{
 return (await revisedOverviewWithSchedule(scope,phase)).lessons;
}
export function createRevisedIslandTransport(scope:Scope,lesson:string):RevisionTransport{
 const phase=lesson==="island.greet"?lesson:referenceLesson(lesson)?.phase,revision=lesson==="island.greet"?contextualGreetingRevision:referenceRevisionFor(lesson);
 if(!phase)throw Error("unknown lesson");
 const invoke=(action:string,data:Record<string,unknown>={})=>call(scope,{...data,action,lesson});
 function run(value:unknown):RevisionRun{
  const r=value as RevisionRun;
  if(!r||typeof r.id!=="string"||r.phase_id!==phase||r.target_locale!==scope.locale||r.route_version!=="0.1.0"||r.content_revision!==revision||!["practice","transfer","retention"].includes(r.mode)||!Number.isInteger(r.correct)||r.correct<0||r.correct>r.cursor||!["fixed-v1","adaptive-v1"].includes(r.activity_policy)||(r.completed_at===null)!==(r.cursor<r.total)||r.completed_at!==null&&!Number.isFinite(Date.parse(r.completed_at))||!(r.passed===null||typeof r.passed==="boolean"))throw Error("invalid run");
  resumeGreetingActivities(r);return r;
 }
 const runScope=(r:RevisionRun)=>({run:r.id,revision:r.content_revision});
 const result=(d:RevisionResult,r:RevisionRun,k:PendingReceipt):RevisionResult=>{const updated=run(d.run),x=d.receipt;if(updated.id!==r.id||updated.cursor<=k.ordinal||!x||x.id!==k.id||x.run_id!==r.id||x.ordinal!==k.ordinal||x.step_id!==k.step_id||!["correct","incorrect","ungraded"].includes(x.result))throw Error("invalid receipt");return {run:updated,receipt:x};};
 return {
  status:async()=>{const d=await invoke("status") as RevisionStatus;if(!Array.isArray(d.runs)||d.enabled!==true)throw Error("invalid status");return {...d,runs:d.runs.map(run)};},
  start:async mode=>{const r=run(await invoke("start",{mode}));if(r.mode!==mode)throw Error("wrong mode");return r;},
  get:async r=>{const d=await invoke("get",runScope(r)) as RevisionDetail;const updated=run(d.run);if(updated.id!==r.id||!Array.isArray(d.receipts)||d.receipts.length!==updated.cursor||new Set(d.receipts.map(x=>x.ordinal)).size!==d.receipts.length||d.receipts.some(x=>x.run_id!==r.id||x.ordinal<0||x.ordinal>=updated.cursor||!["correct","incorrect","ungraded"].includes(x.result)))throw Error("invalid history");return {...d,run:updated};},
  recover:async(r,key)=>{const d=await invoke("recover",{...runScope(r),key});return d.found===true?result(d.value,r,key):null;},
  submit:async(r,key,answer)=>result(await invoke("submit",{...runScope(r),key,answer}),r,key)
 };
}

import type {LessonEvent} from "../review";
export async function revisedIslandHistory(scope:Scope):Promise<{known:string[];events:LessonEvent[];lastActivity:number|null;practiceCompletions:Array<PracticeCompletion&{lessonId:string}>}>{
 const known=new Set<string>(),events=new Map<string,LessonEvent>(),completions=new Map<string,PracticeCompletion&{lessonId:string}>();let offset=0,lastActivity:number|null=null;
 for(;;){const d=await call(scope,{action:"history",offset});
  if(d.contract!==revisedIslandContract||!Array.isArray(d.known)||!Array.isArray(d.events)||d.events.length>1000||!(d.next===null||d.next===offset+1000))throw Error("invalid revised history");
  for(const id of d.known)if(typeof id==="string"&&/^[a-z0-9][a-z0-9-]{0,119}$/.test(id))known.add(id);
  for(const e of d.events)if(e&&typeof e.id==="string"&&typeof e.item_id==="string"&&["writing","recognition","listening"].includes(e.modality)&&["correct","incorrect"].includes(e.result)&&Number.isFinite(Date.parse(e.created_at)))events.set(e.id,{id:e.id,item_id:e.item_id,modality:e.modality,result:e.result,created_at:e.created_at,error_kind:e.error_kind==="spelling"||e.error_kind==="unclassified"?e.error_kind:undefined});
  if(Array.isArray(d.practiceCompletions))for(const p of d.practiceCompletions)if(p&&typeof p.runId==="string"&&typeof p.lessonId==="string"&&typeof p.completedAt==="string"&&Number.isFinite(Date.parse(p.completedAt)))completions.set(p.runId,p);
  if(typeof d.lastActivity==="number"&&Number.isFinite(d.lastActivity))lastActivity=Math.max(lastActivity??d.lastActivity,d.lastActivity);
  if(d.next===null)break;offset=d.next;
 }
 return {known:[...known],events:[...events.values()],lastActivity,practiceCompletions:[...completions.values()]};
}
