// Shared revision player state and transport contract. Server remains grading authority.
import type {TargetLocale,StudyMode,EarlyActivity,CoreChunk,SupportLocale} from "./core.ts";
import {assessLessonAnswer,expectedModality} from "../../../supabase/functions/_shared/lesson-assessment.ts";
import {summarizeAssessment} from "../../../supabase/functions/_shared/assessment-evidence.ts";
import type {Observation,ScopedObservation,RequiredObservation} from "../../../supabase/functions/_shared/assessment-evidence.ts";
import {resumeGreetingActivities,greetingRouteVersion} from "./greeting-revision.ts";
import {greetingSegments,gradeGreetingAnswer} from "../worlds/island/greet-next.ts";
import {studyPrompt,target} from "../early-island.ts";
import {referenceLessonFromRevision,referenceLesson,referenceRevisionFor,referenceActivities,referencePrompt} from "../worlds/island/reference-lessons.ts";
import {contextualGreetingRevision,contextualGreetingActivities,contextualGreetingPrompt} from "../worlds/island/greeting-activities.ts";
export type RevisionRun={id:string;phase_id:string;target_locale:TargetLocale;route_version:string;content_revision:string;mode:StudyMode;cursor:number;total:number;correct:number;completed_at:string|null;passed:boolean|null;activity_policy:"fixed-v1"|"adaptive-v1";activity_order:number[]|null};
export type RevisionReceipt={id:string;run_id:string;ordinal:number;step_id:string;result:"correct"|"incorrect"|"ungraded";created_at:string;feedback_note?:string|null;corrected_form?:string|null;grammar_error?:string|null;assessment?:Observation;observed_modality?:"listening"|"reading"|"writing"|"speaking-attempt"|"speaking-skipped"|"speaking"};
export type RevisionEvidence={transfer_run_id:string;transfer_at:string;retention_run_id:string|null;retained_at:string|null};
export type RevisionStatus={enabled:boolean;runs:RevisionRun[];revision_evidence:RevisionEvidence|null};
export type RevisionResult={run:RevisionRun;receipt:RevisionReceipt};
export type RevisionDetail={run:RevisionRun;receipts:RevisionReceipt[];revision_evidence:RevisionEvidence|null};
export type PendingReceipt={id:string;run_id:string;ordinal:number;step_id:string;revision:string};
export type RevisionTransport={status:()=>Promise<RevisionStatus>;start:(mode:StudyMode)=>Promise<RevisionRun>;get:(run:RevisionRun)=>Promise<RevisionDetail>;recover:(run:RevisionRun,key:PendingReceipt)=>Promise<RevisionResult|null>;submit:(run:RevisionRun,key:PendingReceipt,answer:string)=>Promise<RevisionResult>};
export const isRevisedRun=(r:RevisionRun)=>r.content_revision===contextualGreetingRevision||!!referenceLessonFromRevision(r.content_revision);
// Always recover a previously attempted UUID before another write. No answer is persisted.
// If the write may have succeeded, recover it before surfacing a retry to the learner.
export async function sendRevisionReceipt(transport:RevisionTransport,run:RevisionRun,key:PendingReceipt,answer:string,retry=false){
 if(key.run_id!==run.id||key.ordinal!==run.cursor||key.revision!==run.content_revision||resumeGreetingActivities(run)[run.cursor]?.id!==key.step_id)throw Error("stale receipt scope");
 if(retry){const prior=await transport.recover(run,key);if(prior)return prior;}
 try{return await transport.submit(run,key,answer);}catch(error){const recovered=await transport.recover(run,key);if(recovered)return recovered;throw error;}
}
export type RevisionStep="lesson"|"oral"|"create"|"challenge"|"retention"|"waiting"|"complete";
export type RevisionNavigation={oral:boolean;create:boolean;overheard?:boolean;creationIndex?:number;completedAt?:string};
export type RevisionReplay="lesson"|"oral"|"create"|"challenge"|"retention";
export function availableRevisionReplays(status:RevisionStatus,done:RevisionNavigation):RevisionReplay[]{const result:RevisionReplay[]=[];if(status.runs.some(r=>isRevisedRun(r)&&r.mode==="practice"&&r.completed_at))result.push("lesson");if(done.oral)result.push("oral");if(done.create)result.push("create");if(status.revision_evidence)result.push("challenge");if(status.revision_evidence?.retained_at)result.push("retention");return result;}
export const emptyNavigation:RevisionNavigation={oral:false,create:false};
export function revisionNext(status:RevisionStatus,done:RevisionNavigation,now=Date.now()):RevisionStep{
 const runs=status.runs.filter(isRevisedRun),ev=status.revision_evidence;
 // A remedial practice run opened after an unsuccessful challenge must resume, not disappear behind a completed practice run.
 const active=runs.find(r=>!r.completed_at);if(active?.mode==="practice")return "lesson";if(active?.mode==="transfer"&&!ev&&done.oral&&done.create)return "challenge";
 if(ev?.retained_at)return "complete";
 if(ev)return Date.parse(ev.transfer_at)+86400000<=now?"retention":"waiting";
 if(!runs.some(r=>r.mode==="practice"&&r.completed_at))return "lesson";
 if(!done.oral)return "oral";
 if(!done.create)return "create";
 return "challenge";
}
export function revisionPrompt(run:RevisionRun,a:EarlyActivity,ui:SupportLocale){const lesson=referenceLessonFromRevision(run.content_revision);if(lesson)return referencePrompt(lesson.id,a,run.mode,ui,run.target_locale);return run.content_revision===contextualGreetingRevision?contextualGreetingPrompt(run.target_locale,run.mode,a,ui):studyPrompt(a,run.mode,ui);}
export function revisionApplications(locale:TargetLocale){
 const units=greetingSegments(locale).flat().map(x=>x.chunk),get=(id:string)=>units.find(x=>x.id===id)!;
 // Two different turns, not two incompatible greetings in a single sentence.
 return {oral:{chunk:get("greet-afternoon"),pt:"São 15h. Você encontra o recepcionista do hotel. Cumprimente em voz alta.",en:"It is 3 pm. Greet the hotel receptionist aloud."},create:[
 {chunk:get("morning"),pt:"Você chega a uma cafeteria às 8h. Escreva o cumprimento.",en:"You enter a café at 8 am. Write the greeting."},
 {chunk:get("greet-day"),pt:"Agora você está saindo. Deseje um bom dia ao atendente.",en:"Now you are leaving. Wish the assistant a good day."}
 ]};
}
export function greetingNeedsExtraCreation(detail:RevisionDetail){return detail.receipts.some(r=>r.result==="incorrect"||r.feedback_note==="spelling");}
export function revisionKnown(detail:RevisionDetail):CoreChunk[]{
 const bank=resumeGreetingActivities(detail.run),known=new Map<string,CoreChunk>();
 for(const r of detail.receipts){const a=bank[r.ordinal];if(a?.id===r.step_id&&(a.kind==="discover"||r.result==="correct"))known.set(a.chunk.id,a.chunk);}
 return [...known.values()];
}
export type RevisionObservation={id:string;item_id:string;modality:"writing"|"recognition"|"listening"|"speaking";result:"correct"|"incorrect";created_at:string};
export function revisionObservations(detail:RevisionDetail):RevisionObservation[]{
 const bank=resumeGreetingActivities(detail.run);return detail.receipts.flatMap(r=>{const a=bank[r.ordinal];if(!a||a.id!==r.step_id||r.result==="ungraded")return [];const modality=r.observed_modality==="speaking"?"speaking":r.observed_modality==="listening"?"listening":r.observed_modality==="reading"||a.kind==="choose"?"recognition":a.kind==="recall"?"writing":null;if(!modality)return [];return [{id:r.id,item_id:a.chunk.id,modality,result:r.result,created_at:r.created_at}];});
}
// Studio-only in-memory transport. No account data, no production evidence.
export function createRevisionPreview(locale:TargetLocale,clock=()=>Date.now(),replayMode?:StudyMode,referenceId?:string){
 const lesson=referenceId?referenceLesson(referenceId):undefined;if(referenceId&&!lesson)throw Error("unknown reference lesson");
 const bank=lesson?(locale:TargetLocale,mode:StudyMode)=>referenceActivities(lesson.id,locale,mode):contextualGreetingActivities;
 let runs:RevisionRun[]=[],receipts:RevisionReceipt[]=[],evidence:RevisionEvidence|null=null,offset=0;
 const now=()=>new Date(clock()+offset).toISOString();
 const copy=<T>(value:T):T=>JSON.parse(JSON.stringify(value));
 const status=()=>copy({enabled:true,runs,revision_evidence:evidence});
 const find=(r:RevisionRun)=>{const x=runs.find(x=>x.id===r.id);if(!x)throw Error("unknown preview run");return x;};
 const transport:RevisionTransport={
 status:async()=>status(),
 start:async(mode)=>{const open=runs.find(r=>r.mode===mode&&!r.completed_at);if(open)return copy(open);if(replayMode&&mode!==replayMode)throw Error("wrong replay mode");if(!replayMode&&mode!=="practice"&&!runs.some(r=>r.mode==="practice"&&r.completed_at))throw Error("practice required");if(!replayMode&&mode==="retention"&&(!evidence||clock()+offset<Date.parse(evidence.transfer_at)+86400000))throw Error("retention not due");const r:RevisionRun={id:crypto.randomUUID(),phase_id:lesson?.phase??"island.greet",target_locale:locale,route_version:greetingRouteVersion,content_revision:lesson?referenceRevisionFor(lesson.id):contextualGreetingRevision,mode,cursor:0,total:bank(locale,mode).length,correct:0,completed_at:null,passed:null,activity_policy:mode==="practice"?"adaptive-v1":"fixed-v1",activity_order:mode==="practice"?bank(locale,mode).map((_,i)=>i):null};runs.unshift(r);return copy(r);},
 get:async(run)=>{const r=find(run);return copy({run:r,receipts:receipts.filter(x=>x.run_id===r.id),revision_evidence:evidence});},
 recover:async(run,key)=>{const r=find(run),receipt=receipts.find(x=>x.id===key.id&&x.run_id===r.id&&x.ordinal===key.ordinal&&x.step_id===key.step_id);return receipt?copy({run:r,receipt}):null;},
 submit:async(run,key,answer)=>{const r=find(run),a=resumeGreetingActivities(r)[r.cursor];if(!a||key.run_id!==r.id||key.revision!==r.content_revision||key.ordinal!==r.cursor||key.step_id!==a.id||receipts.some(x=>x.id===key.id))throw Error("stale or duplicate preview receipt");const assessment=assessLessonAnswer(a,locale,r.mode,answer,bank(locale,r.mode),"preview",true);const graded=assessment.graded,result=graded.result;const observed=assessment?.observed;const receipt:RevisionReceipt={id:key.id,run_id:r.id,ordinal:r.cursor,step_id:a.id,...graded,created_at:now(),...(observed?{observed_modality:observed}:{}),assessment:assessment.assessment};receipts.push(receipt);
 if(r.mode==="practice"&&r.activity_order&&(result==="incorrect"||graded.feedback_note==="spelling")&&["listen","choose","recall"].includes(a.kind)){
  const base=bank(locale,"practice"),tail=r.activity_order.slice(base.length),reinforced=new Set(tail.map(i=>base[i].chunk.id));
  if(!reinforced.has(a.chunk.id)&&reinforced.size<2){const extra=base.flatMap((step,i)=>step.chunk.id===a.chunk.id&&["listen","choose","recall"].includes(step.kind)?[i]:[]);r.activity_order.push(...extra);r.total=r.activity_order.length;}
 }
 r.cursor++;if(result==="correct")r.correct++;if(r.cursor===r.total){r.completed_at=now();r.passed=r.mode!=="practice"&&receipts.filter(x=>x.run_id===r.id).every(x=>x.result==="correct"||x.result==="ungraded"&&(x.observed_modality==="speaking-attempt"||x.observed_modality==="speaking-skipped"));if(!replayMode&&r.passed&&r.mode==="transfer"&&!evidence)evidence={transfer_run_id:r.id,transfer_at:now(),retention_run_id:null,retained_at:null};if(!replayMode&&r.passed&&r.mode==="retention"&&evidence&&!evidence.retained_at)evidence={...evidence,retention_run_id:r.id,retained_at:now()};}return copy({run:r,receipt});}
 };
 return {transport,simulateDay:()=>{offset+=86400000;},now:()=>clock()+offset};
}

// Deliberately never upgrades old or preview records into official assessment evidence.
export function revisionAssessmentSummary(detail:RevisionDetail){
 const r=detail.run,bank=resumeGreetingActivities(r),mode=r.mode==="retention"?"retention":"transfer";
 const required:RequiredObservation[]=bank.flatMap((a,i)=>{const modality=expectedModality(a);return modality?[{ordinal:i,stepId:a.id,modality,skill:a.chunk.id}]:[];});
 const rows:ScopedObservation[]=detail.receipts.flatMap(x=>x.assessment&&x.assessment.authority!=="official"&&required.some(q=>q.ordinal===x.ordinal&&q.stepId===x.step_id)?[{id:x.id,runId:x.run_id,revision:r.content_revision,locale:r.target_locale,ordinal:x.ordinal,stepId:x.step_id,observation:x.assessment}]:[]);
 return summarizeAssessment({runId:r.id,revision:r.content_revision,locale:r.target_locale,mode},required,rows);
}

 // Guided learner navigation must never select the optional practice check/retention
 // merely because an old preview/practice result exists. Official phase authority is separate.
 export function learnerLessonNext(status:RevisionStatus,done:RevisionNavigation):RevisionStep{
 const runs=status.runs.filter(isRevisedRun);
 if(runs.some(r=>r.mode==="practice"&&!r.completed_at)||!runs.some(r=>r.mode==="practice"&&r.completed_at))return "lesson";
 if(!done.oral)return "oral";
 if(!done.create)return "create";
 return "complete";
 }
