// G03-2 staging contract only: no route activation and no client authority.
// A run always resolves activities using its persisted server-owned content revision.
import type {TargetLocale,StudyMode,EarlyActivity} from "./core.ts";
import {normaliseStudyAnswer} from "./core.ts";
import {earlyPhases,studyActivities} from "../early-island.ts";
import {greetingContentRevision,greetingActivities,compactGreetingPreviewRevision,compactGreetingActivities} from "../worlds/island/greet-next.ts";

import {referenceLessonFromRevision,referenceActivities} from "../worlds/island/reference-lessons.ts";
import {contextualGreetingRevision,contextualGreetingActivities} from "../worlds/island/greeting-activities.ts";

export const legacyGreetingRevision="legacy-0.1.0";
export const greetingRouteVersion="0.1.0";
export const greetingLocales=["en-GB","en-US","es-ES","es-MX"] as const;
export type GreetingRevision=typeof legacyGreetingRevision|typeof greetingContentRevision;
export type GreetingKey={target_locale:TargetLocale;route_version:string;phase_id:string;content_revision:GreetingRevision;mode:StudyMode;ordinal:number;step_id:string;chunk_id:string;kind:EarlyActivity["kind"];answers:string[]};
export function resolveGreetingActivities(locale:TargetLocale,revision:unknown,mode:StudyMode):EarlyActivity[]{
 if(!greetingLocales.includes(locale)||!["practice","transfer","retention"].includes(mode))throw Error("unsupported scope");
 if(revision===legacyGreetingRevision)return studyActivities(earlyPhases.find(p=>p.id==="island.greet")!,mode);
 if(revision===greetingContentRevision)return greetingActivities(locale,mode);
 throw Error("unknown content revision");
}
// Candidate keys for private server import only. Never bundle into the learner path or treat client output as authoritative.
export function compileGreetingKeys(locale:TargetLocale,revision:GreetingRevision,mode:StudyMode):GreetingKey[]{
 return resolveGreetingActivities(locale,revision,mode).map((a,ordinal)=>{
  const raw=a.kind==="discover"||a.kind==="repeat"?["continue","skip"]:a.kind==="listen"||a.kind==="choose"?[a.chunk.id]:locale.startsWith("es")?a.chunk.aliasesEs:a.chunk.aliasesEn;
  const answers=[...new Set(raw.map(normaliseStudyAnswer))];
  if(!answers.length||answers.some(x=>!x))throw Error("empty answer key");
  return {target_locale:locale,route_version:greetingRouteVersion,phase_id:"island.greet",content_revision:revision,mode,ordinal,step_id:a.id,chunk_id:a.chunk.id,kind:a.kind,answers};
 });
}
export type GreetingRunScope={target_locale:TargetLocale;route_version:string;phase_id:string;content_revision:unknown;mode:StudyMode;cursor:number;total:number;activity_order:readonly number[]|null;activity_policy?:"fixed-v1"|"adaptive-v1"};
// Reconstruct exact persisted order, including repeated legacy remediation steps. Unknown scope fails closed.
export function resumeGreetingActivities(run:GreetingRunScope):EarlyActivity[]{
 const lesson=referenceLessonFromRevision(run.content_revision);
 if(run.route_version!==greetingRouteVersion||run.phase_id!==(lesson?.phase??"island.greet"))throw Error("wrong route");
 const bank=lesson?referenceActivities(lesson.id,run.target_locale,run.mode):run.content_revision===contextualGreetingRevision?contextualGreetingActivities(run.target_locale,run.mode):run.content_revision===compactGreetingPreviewRevision?compactGreetingActivities(run.target_locale,run.mode):resolveGreetingActivities(run.target_locale,run.content_revision,run.mode);
 if((run.content_revision===greetingContentRevision||run.content_revision===compactGreetingPreviewRevision )&&run.activity_order!==null)throw Error("candidate uses fixed segmented order");
 const order=run.activity_order??bank.map((_,i)=>i);
 if((lesson||run.content_revision===contextualGreetingRevision)&&run.activity_order!==null){
 if(lesson&&run.mode==="retention"&&run.activity_policy==="fixed-v1"){
  const required=new Set(lesson.units.map(u=>u.chunk.id)),base=bank.flatMap((a,i)=>required.has(a.chunk.id)?[i]:[]);
  if(order.length<base.length||order.length>bank.length||base.some(i=>!order.includes(i))||order.some((i,j)=>j>0&&i<=order[j-1]))throw Error("invalid scoped retention order");
 }else if(run.mode!=="practice"||order.length<bank.length||order.length>bank.length+4||bank.some((_,i)=>order[i]!==i)||order.slice(bank.length).some(i=>!bank[i]||!["listen","choose","recall"].includes(bank[i].kind)))throw Error("invalid contextual practice order");
 }
 if(!Number.isInteger(run.cursor)||run.cursor<0||run.cursor>run.total||!Number.isInteger(run.total)||run.total!==order.length||!order.length)throw Error("invalid run position");
 if(order.some(i=>!Number.isInteger(i)||i<0||i>=bank.length))throw Error("invalid activity ordinal");
 return order.map(i=>bank[i]);
}
