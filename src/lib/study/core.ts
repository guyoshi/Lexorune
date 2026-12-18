// Shared study primitives used by Island and Village; no authored lesson data or server authorization.
import {writtenSurface,gradeWritten} from "../written-answer.ts";
export type TargetLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
export type SupportLocale="pt-BR"|"en-GB";
export type Bilingual={pt:string;en:string};
export type CoreChunk={id:string;en:string;es:string;note?:string;meaning:Bilingual;context:Bilingual;aliasesEn:readonly string[];aliasesEs:readonly string[]};
export type EarlyPhase={id:string;title:Bilingual;objective:Bilingual;chunks:readonly CoreChunk[]};
export type ActivityKind="discover"|"repeat"|"listen"|"choose"|"recall";
export type EarlyActivity={id:string;kind:ActivityKind;chunk:CoreChunk;options:readonly CoreChunk[];passage?:{en:string;es:string};question?:{en:string;es:string};skill?:string};
export type StudyMode="practice"|"transfer"|"retention";
export const support=(v:Bilingual,locale:SupportLocale)=>locale==="en-GB"?v.en:v.pt;
export function normaliseStudyAnswer(s:string){return writtenSurface(s);}
export function gradeActivity(activity:EarlyActivity,locale:TargetLocale,answer:string):"correct"|"incorrect"|"ungraded"{
 if(activity.kind==="discover"||activity.kind==="repeat")return "ungraded";
 if(activity.kind==="listen"||activity.kind==="choose")return activity.options.some(x=>x.id===answer)&&answer===activity.chunk.id?"correct":"incorrect";
 const aliases=locale.startsWith("es")?activity.chunk.aliasesEs:activity.chunk.aliasesEn;
 return gradeWritten(answer,aliases,{locale}).result==="correct"?"correct":"incorrect";
}

// Retained for callers that only need the recommended form of an accepted spelling variant.
export function minorStudySpelling(activity:EarlyActivity,locale:TargetLocale,answer:string):string|undefined{
 if(activity.kind!=="recall"||!locale.startsWith("es"))return;
 const graded=gradeWritten(answer,[activity.chunk.es,...activity.chunk.aliasesEs],{locale});
 return graded.match==="spelling"?graded.corrected_form:undefined;
}
