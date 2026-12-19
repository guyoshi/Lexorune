import type {EarlyActivity,TargetLocale} from "./study/core.ts";
import {contextualGreetingActivities} from "./worlds/island/greeting-activities.ts";
import {referenceActivities,referenceLesson} from "./worlds/island/reference-lessons.ts";
import {personalisedPracticeCue} from "./personalised-lesson-context.ts";
import type {PracticeContext} from "./personalised-lesson-context.ts";

export type LessonProgress={id:string;practiced:boolean;started:boolean};
export type ScopedEvidence={id:string;item_id:string;modality:string;result:string;created_at:string;error_kind?:string|null;grammar_error?:string|null};
export type LessonPlanEntry={id:string;requiredBefore:string[];teaches:string[];targets:string[];reason:"resume"|"difficulty"|"new"|"context"|"sequence";priority:number};
export function practiceDependencies(bank:readonly EarlyActivity[]){
 const taught=new Set<string>(),required=new Set<string>(),targets=new Set<string>();
 for(const step of bank){
  if(step.kind==="discover")taught.add(step.chunk.id);
  targets.add(step.chunk.id);
  for(const id of [step.chunk.id,...step.options.map(o=>o.id)])if(!taught.has(id))required.add(id);
 }
 return {requiredBefore:[...required],teaches:[...taught],targets:[...targets]};
}
// Advisory only. The caller must pass the server-authorised phase and scoped
// history. This does not change run orders, grades, FSRS or official gates.
export function planPhaseLessons(phase:string,locale:TargetLocale,ids:readonly string[],progress:readonly LessonProgress[],known:readonly string[],events:readonly ScopedEvidence[],context:PracticeContext|undefined,now:number){
 const admitted=new Set(known),latest=new Map<string,ScopedEvidence>(),seen=new Set<string>();
 for(const e of [...events].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||a.id.localeCompare(b.id))){
  const date=Date.parse(e.created_at),key=e.item_id+":"+e.modality;
  if(seen.has(e.id)||!Number.isFinite(date)||date>now||!["recognition","listening","writing","speaking"].includes(e.modality)||!["correct","incorrect"].includes(e.result))continue;
  seen.add(e.id);if(!latest.has(key))latest.set(key,e);
 }
 const rows:LessonPlanEntry[]=[];
 for(const id of [...new Set(ids)]){
  if((id==="island.greet"?id:referenceLesson(id)?.phase)!==phase)continue;
  const state=progress.find(x=>x.id===id);if(!state||state.practiced)continue;
  const bank=id==="island.greet"?contextualGreetingActivities(locale,"practice"):referenceActivities(id,locale,"practice");
  const d=practiceDependencies(bank);
  if(d.requiredBefore.some(key=>!admitted.has(key)))continue;
  const weak=[...latest.values()].filter(e=>d.targets.includes(e.item_id)&&(e.result==="incorrect"||e.error_kind||e.grammar_error)).length;
  const novel=d.teaches.filter(key=>!admitted.has(key)).length;
  const relevance=new Set(bank.filter(a=>personalisedPracticeCue(context,"practice",a.chunk.id,a.kind)).map(a=>a.chunk.id)).size;
  const reason=state.started?"resume":weak?"difficulty":novel?"new":relevance?"context":"sequence";
  // Mandatory unfinished lessons all remain required by the existing challenge
  // gate. Resume first, then observed difficulty, then relevance; authored
  // order breaks ties. Never mark a lesson complete from this recommendation.
  rows.push({id,...d,reason,priority:0});
  rows[rows.length-1].priority=Number(state.started)*100000+Math.min(weak,99)*1000+Math.min(relevance,99)*10+Math.min(novel,9);
 }
 return rows.sort((a,b)=>b.priority-a.priority||ids.indexOf(a.id)-ids.indexOf(b.id));
}

/** A plan for a single authorised phase, including prerequisites which the
 * catalogue cannot currently satisfy. Never treats exposure as mastery. */
export function phaseLessonSchedule(phase:string,locale:TargetLocale,ids:readonly string[],progress:readonly LessonProgress[],known:readonly string[],events:readonly ScopedEvidence[],context:PracticeContext|undefined,now:number){
 const rows=planPhaseLessons(phase,locale,ids,progress,known,events,context,now);
 const admitted=new Set(known),eligible=new Set(rows.map(r=>r.id));
 const remaining=ids.filter(id=>(id==="island.greet"?id:referenceLesson(id)?.phase)===phase&&progress.some(p=>p.id===id&&!p.practiced));
 const blocked=remaining.filter(id=>!eligible.has(id)).map(id=>{
  const bank=id==="island.greet"?contextualGreetingActivities(locale,"practice"):referenceActivities(id,locale,"practice");
  return {id,missing:practiceDependencies(bank).requiredBefore.filter(k=>!admitted.has(k))};
 });
 return {eligible:rows.map(r=>r.id),recommended:rows[0]?.id??null,blocked,remaining:remaining.length};
}
