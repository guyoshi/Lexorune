// Shared study primitives used by Island and Village; no authored lesson data or server authorization.
export type TargetLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
export type SupportLocale="pt-BR"|"en-GB";
export type Bilingual={pt:string;en:string};
export type CoreChunk={id:string;en:string;es:string;note?:string;meaning:Bilingual;context:Bilingual;aliasesEn:readonly string[];aliasesEs:readonly string[]};
export type EarlyPhase={id:string;title:Bilingual;objective:Bilingual;chunks:readonly CoreChunk[]};
export type ActivityKind="discover"|"repeat"|"listen"|"choose"|"recall";
export type EarlyActivity={id:string;kind:ActivityKind;chunk:CoreChunk;options:readonly CoreChunk[];passage?:{en:string;es:string};question?:{en:string;es:string};skill?:string};
export type StudyMode="practice"|"transfer"|"retention";
export const support=(v:Bilingual,locale:SupportLocale)=>locale==="en-GB"?v.en:v.pt;
export function normaliseStudyAnswer(s:string){return s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?¡¿,;:]/g,"").replace(/\s+/g," ").trim();}
export function gradeActivity(activity:EarlyActivity,locale:TargetLocale,answer:string):"correct"|"incorrect"|"ungraded"{
 if(activity.kind==="discover"||activity.kind==="repeat")return "ungraded";
 if(activity.kind==="listen"||activity.kind==="choose")return activity.options.some(x=>x.id===answer)&&answer===activity.chunk.id?"correct":"incorrect";
 const aliases=locale.startsWith("es")?activity.chunk.aliasesEs:activity.chunk.aliasesEn;
 return aliases.some(x=>normaliseStudyAnswer(x)===normaliseStudyAnswer(answer))?"correct":"incorrect";
}
