// Server-owned practice contract. This is not a curriculum approval or Guardian contract.
import {islandReferenceLessons,referenceLesson,referenceActivities,referenceRevisionFor,referenceChunks} from "../../../src/lib/worlds/island/reference-lessons.ts";
import {contextualGreetingActivities,contextualGreetingRevision} from "../../../src/lib/worlds/island/greeting-activities.ts";
import {greetingSegments} from "../../../src/lib/worlds/island/greet-next.ts";
import {assessLessonAnswer} from "./lesson-assessment.ts";
import {assessmentRevision,summarizeAssessment} from "./assessment-evidence.ts";
import type {Observation,ScopedObservation,RequiredObservation} from "./assessment-evidence.ts";
import {expectedModality} from "./lesson-assessment.ts";
import type {TargetLocale,StudyMode,EarlyActivity} from "../../../src/lib/study/core.ts";
export const contract="island-revised-learning-v1";
export const lessonIds=["island.greet",...islandReferenceLessons.map(l=>l.id)];
export function phaseFor(id:string){return id==="island.greet"?id:referenceLesson(id)?.phase;}
export const localeOk=(v:unknown):v is TargetLocale=>typeof v==="string"&&["en-GB","en-US","es-ES","es-MX"].includes(v);
export const modeOk=(v:unknown):v is StudyMode=>typeof v==="string"&&["practice","transfer","retention"].includes(v);
export const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v);
export const bankFor=(id:string,v:TargetLocale,m:StudyMode)=>id==="island.greet"?contextualGreetingActivities(v,m):referenceActivities(id,v,m);
export const revisionFor=(id:string)=>id==="island.greet"?contextualGreetingRevision:referenceRevisionFor(id);
export type Run={id:string;phase_id:string;target_locale:TargetLocale;route_version:string;content_revision:string;mode:StudyMode;cursor:number;total:number;correct:number;completed_at:string|null;passed:boolean|null;activity_policy:"fixed-v1"|"adaptive-v1";activity_order:number[]|null;bank_hash:string};
export type Receipt={id:string;run_id:string;ordinal:number;step_id:string;result:"correct"|"incorrect"|"ungraded";created_at:string;feedback_note?:string;corrected_form?:string;assessment?:Observation;observed_modality?:"reading"|"listening"|"writing"|"speaking-attempt"|"speaking-skipped"};
export type Evidence={transfer_run_id:string;transfer_at:string;retention_run_id:string|null;retained_at:string|null};
export type State={runs:Run[];receipts:Receipt[];revision_evidence:Evidence|null};
export const emptyState=():State=>({runs:[],receipts:[],revision_evidence:null});
export const publicRun=(r:Run)=>{const {bank_hash:_,...run}=r;return run;};
export const status=(s:State)=>({enabled:true,runs:s.runs.map(publicRun),revision_evidence:s.revision_evidence});
export const detail=(s:State,r:Run)=>({run:publicRun(r),receipts:s.receipts.filter(x=>x.run_id===r.id),revision_evidence:s.revision_evidence});
export const summary=(s:State)=>({practiced:s.runs.some(r=>r.mode==="practice"&&r.completed_at!==null),started:s.runs.some(r=>r.completed_at===null),transfer:!!s.revision_evidence,retained:!!s.revision_evidence?.retained_at});
export async function hashBank(bank:EarlyActivity[]){const bytes=new TextEncoder().encode(JSON.stringify(bank));const hash=await crypto.subtle.digest("SHA-256",bytes);return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,"0")).join("");}
export function taughtChunks(id:string,locale:TargetLocale){return id==="island.greet"?greetingSegments(locale).flat().map(x=>x.chunk.id):referenceChunks(id,locale).map(x=>x.id);}
export function retentionOrder(id:string,locale:TargetLocale,known:ReadonlySet<string>){
 const bank=bankFor(id,locale,"retention"),own=new Set(taughtChunks(id,locale));
 // Earlier material is included only when the corresponding revised lesson was actually completed.
 // Do not infer teaching from a historical route approval.
 return bank.flatMap((a,i)=>own.has(a.chunk.id)||(known.has(a.chunk.id)&&a.options.every(o=>own.has(o.id)||known.has(o.id)))?[i]:[]);
}
export async function startRun(s:State,id:string,locale:TargetLocale,mode:StudyMode,known:ReadonlySet<string>,now:string):Promise<Run>{
 const open=s.runs.find(r=>r.mode===mode&&!r.completed_at);if(open)return open;
 if(!phaseFor(id)||!localeOk(locale)||!modeOk(mode))throw Error("scope");
 if(mode!=="practice"&&!s.runs.some(r=>r.mode==="practice"&&r.completed_at))throw Error("practice_required");
 if(mode==="retention"&&(!s.revision_evidence||Date.parse(now)<Date.parse(s.revision_evidence.transfer_at)+86400000))throw Error("retention_not_due");
 if(s.runs.length>=90)throw Error("practice_history_limit");
 const bank=bankFor(id,locale,mode),order=mode==="practice"?bank.map((_,i)=>i):mode==="retention"&&id!=="island.greet"?retentionOrder(id,locale,known):null;
 if(!bank.length||order?.length===0)throw Error("bank");
 const r:Run={id:crypto.randomUUID(),phase_id:phaseFor(id)!,target_locale:locale,route_version:"0.1.0",content_revision:revisionFor(id),mode,cursor:0,total:order?.length??bank.length,correct:0,completed_at:null,passed:null,activity_policy:mode==="practice"?"adaptive-v1":"fixed-v1",activity_order:order,bank_hash:await hashBank(bank)};s.runs.unshift(r);return r;
}
export async function submit(s:State,id:string,r:Run,key:{id:string;run_id:string;ordinal:number;step_id:string;revision:string},answer:string,now:string):Promise<Receipt>{
 if(!uuid(key.id)||key.run_id!==r.id||key.ordinal!==r.cursor||key.revision!==r.content_revision||r.completed_at||s.receipts.some(x=>x.id===key.id)||typeof answer!=="string"||!answer.trim()||answer.length>240)throw Error("stale_or_invalid");
 const bank=bankFor(id,r.target_locale,r.mode);
 if(r.bank_hash!==await hashBank(bank))throw Error("revision_changed");
 const a=bank[r.activity_order?.[r.cursor]??r.cursor];if(!a||a.id!==key.step_id)throw Error("wrong_step");
 const fallback=a.kind==="listen"&&answer.startsWith("read:"),raw=fallback?answer.slice(5):answer;
 if((a.kind==="repeat"||a.kind==="discover")&&!["continue","skip"].includes(raw))throw Error("invalid_attempt");
 if((a.kind==="listen"||a.kind==="choose")&&!a.options.some(x=>x.id===raw))throw Error("invalid_option");
 const checked=assessLessonAnswer(a,r.target_locale,r.mode,answer,bank,"practice"),graded=checked.graded,result=graded.result;
 // Client speech markers are rejected above; this route remains practice-only.
 const observed:Receipt["observed_modality"]=checked.observed==="speaking"?undefined:checked.observed;
 const receipt:Receipt={id:key.id,run_id:r.id,ordinal:r.cursor,step_id:a.id,...graded,created_at:now,...(observed?{observed_modality:observed}:{}),assessment:checked.assessment};
 s.receipts.push(receipt);
 if(r.mode==="practice"&&r.activity_order&&(result==="incorrect"||graded.feedback_note==="spelling")&&["listen","choose","recall"].includes(a.kind)){
  const tail=r.activity_order.slice(bank.length),reinforced=new Set(tail.map(i=>bank[i].chunk.id));
  if(!reinforced.has(a.chunk.id)&&reinforced.size<2){const extra=bank.flatMap((step,i)=>step.chunk.id===a.chunk.id&&["listen","choose","recall"].includes(step.kind)?[i]:[]);r.activity_order.push(...extra.slice(0,4-tail.length));r.total=r.activity_order.length;}
 }
 r.cursor++;if(result==="correct")r.correct++;
 if(r.cursor===r.total){r.completed_at=now;r.passed=r.mode!=="practice"&&s.receipts.filter(x=>x.run_id===r.id).every(x=>x.result==="correct"||x.result==="ungraded");if(r.passed&&r.mode==="transfer"&&!s.revision_evidence)s.revision_evidence={transfer_run_id:r.id,transfer_at:now,retention_run_id:null,retained_at:null};if(r.passed&&r.mode==="retention"&&s.revision_evidence&&!s.revision_evidence.retained_at)s.revision_evidence={...s.revision_evidence,retention_run_id:r.id,retained_at:now};}
 return receipt;
}

// Memory projection, not official proof; never scores spoken attempts.
export type MemoryEvent={id:string;item_id:string;modality:"writing"|"recognition"|"listening";result:"correct"|"incorrect";error_kind?:"spelling"|"unclassified";created_at:string};
export function memoryProjection(lesson:string,locale:TargetLocale,state:State){
 const known=new Set<string>(),events:MemoryEvent[]=[];let lastActivity:number|null=null;
 for(const run of state.runs){
  if(run.target_locale!==locale||run.content_revision!==revisionFor(lesson)||run.phase_id!==phaseFor(lesson))continue;
  const bank=bankFor(lesson,locale,run.mode);
  for(const receipt of state.receipts.filter(r=>r.run_id===run.id)){
   const a=bank[run.activity_order?.[receipt.ordinal]??receipt.ordinal];if(!a||receipt.step_id!==a.id||receipt.ordinal>=run.cursor)continue;
   const time=Date.parse(receipt.created_at);if(!Number.isFinite(time))continue;lastActivity=Math.max(lastActivity??time,time);
   if(a.kind==="discover"&&run.mode==="practice"||receipt.result==="correct")known.add(a.chunk.id);
   if(receipt.result==="ungraded"||a.kind==="discover"||a.kind==="repeat")continue;
   // Unknown paraphrases are neither correct nor incorrect evidence for FSRS.
   // Older receipts without the new rubric keep their previous projection.
   if(receipt.assessment?.revision===assessmentRevision&&(receipt.assessment.verdict==="inconclusive"||receipt.assessment.verdict==="unassessed"))continue;
   const modality=a.kind==="recall"?"writing":a.kind==="listen"&&receipt.observed_modality==="listening"?"listening":"recognition";
   const spelling=receipt.feedback_note==="spelling"&&modality==="writing",result=spelling?"incorrect":receipt.result;
   events.push({id:receipt.id,item_id:a.chunk.id,modality,result,created_at:receipt.created_at,...(spelling?{error_kind:"spelling" as const}:result==="incorrect"?{error_kind:"unclassified" as const}:{})});
  }
 }
 return {known:[...known],events,lastActivity};
}

// Server-side shadow audit only. Never converts practice receipts to official authority.
export function practiceAssessmentAudit(lesson:string,run:Run,state:State){
 if(run.mode==="practice"||run.content_revision!==revisionFor(lesson)||run.phase_id!==phaseFor(lesson)||!localeOk(run.target_locale))throw Error("assessment_scope");
 const bank=bankFor(lesson,run.target_locale,run.mode),order=run.activity_order??bank.map((_,i)=>i),required:RequiredObservation[]=order.flatMap((i,ordinal)=>{const a=bank[i],modality=a&&expectedModality(a);return modality?[{ordinal,stepId:a.id,modality,skill:a.chunk.id}]:[];});
 const rows:ScopedObservation[]=state.receipts.filter(r=>r.run_id===run.id&&r.assessment&&required.some(q=>q.ordinal===r.ordinal)).map(r=>({id:r.id,runId:r.run_id,revision:run.content_revision,locale:run.target_locale,ordinal:r.ordinal,stepId:r.step_id,observation:{...r.assessment!,authority:"practice"}}));
 return {legacyPracticePassed:run.passed===true,assessment:summarizeAssessment({runId:run.id,revision:run.content_revision,locale:run.target_locale,mode:run.mode},required,rows)};
}
