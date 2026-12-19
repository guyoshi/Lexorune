// Persisted-run resolution for the revised island lessons. A run always
// resolves activities using its persisted server-owned content revision;
// unknown or retired revisions (legacy written route, staged candidates)
// fail closed instead of silently remapping receipts.
import type {TargetLocale,StudyMode,EarlyActivity} from "./core.ts";
import {referenceLessonFromRevision,referenceActivities} from "../worlds/island/reference-lessons.ts";
import {contextualGreetingRevision,contextualGreetingActivities} from "../worlds/island/greeting-activities.ts";

export const greetingRouteVersion="0.1.0";
export const greetingLocales=["en-GB","en-US","es-ES","es-MX"] as const;
export type GreetingRunScope={target_locale:TargetLocale;route_version:string;phase_id:string;content_revision:unknown;mode:StudyMode;cursor:number;total:number;activity_order:readonly number[]|null;activity_policy?:"fixed-v1"|"adaptive-v1"};
// Reconstruct exact persisted order, including bounded remediation steps.
export function resumeGreetingActivities(run:GreetingRunScope):EarlyActivity[]{
 const lesson=referenceLessonFromRevision(run.content_revision);
 if(run.route_version!==greetingRouteVersion||run.phase_id!==(lesson?.phase??"island.greet"))throw Error("wrong route");
 if(!lesson&&run.content_revision!==contextualGreetingRevision)throw Error("unknown content revision");
 const bank=lesson?referenceActivities(lesson.id,run.target_locale,run.mode):contextualGreetingActivities(run.target_locale,run.mode);
 const order=run.activity_order??bank.map((_,i)=>i);
 if(run.activity_order!==null){
 if(lesson&&run.mode==="retention"&&run.activity_policy==="fixed-v1"){
  const required=new Set(lesson.units.map(u=>u.chunk.id)),base=bank.flatMap((a,i)=>required.has(a.chunk.id)?[i]:[]);
  if(order.length<base.length||order.length>bank.length||base.some(i=>!order.includes(i))||order.some((i,j)=>j>0&&i<=order[j-1]))throw Error("invalid scoped retention order");
 }else if(run.mode!=="practice"||order.length<bank.length||order.length>bank.length+4||bank.some((_,i)=>order[i]!==i)||order.slice(bank.length).some(i=>!bank[i]||!["listen","choose","recall"].includes(bank[i].kind)))throw Error("invalid contextual practice order");
 }
 if(!Number.isInteger(run.cursor)||run.cursor<0||run.cursor>run.total||!Number.isInteger(run.total)||run.total!==order.length||!order.length)throw Error("invalid run position");
 if(order.some(i=>!Number.isInteger(i)||i<0||i>=bank.length))throw Error("invalid activity ordinal");
 return order.map(i=>bank[i]);
}
