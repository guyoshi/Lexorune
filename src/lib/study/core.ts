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
export function normaliseStudyAnswer(s:string){return s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[,;:，；：](?=\p{L})/gu,"$& ").replace(/[.!?¡¿,;:…，。！？；：]/g,"").replace(/\s+/g," ").trim();}
export function gradeActivity(activity:EarlyActivity,locale:TargetLocale,answer:string):"correct"|"incorrect"|"ungraded"{
 if(activity.kind==="discover"||activity.kind==="repeat")return "ungraded";
 if(activity.kind==="listen"||activity.kind==="choose")return activity.options.some(x=>x.id===answer)&&answer===activity.chunk.id?"correct":"incorrect";
 const aliases=locale.startsWith("es")?activity.chunk.aliasesEs:activity.chunk.aliasesEn;
 return aliases.some(x=>normaliseStudyAnswer(x)===normaliseStudyAnswer(answer))?"correct":"incorrect";
}

// Conservative spelling note for a common Portuguese-to-Spanish typing slip.
// Only one whole article may differ, with the entire rest of an authored phrase identical.
// Never accept a missing word, changed gender/number, negation, or a different phrase.
export function minorStudySpelling(activity:EarlyActivity,locale:TargetLocale,answer:string):string|undefined{
 if(activity.kind!=="recall"||!locale.startsWith("es"))return;
 const words=normaliseStudyAnswer(answer).split(" ");
 const positions=words.flatMap((word,i)=>word==="um"&&i<words.length-1?[i]:[]);
 if(positions.length!==1||words.length<2)return;
 const expected=words.map((word,i)=>i===positions[0]?"un":word).join(" ");
 return [activity.chunk.es,...activity.chunk.aliasesEs].find(form=>normaliseStudyAnswer(form)===expected);
}
