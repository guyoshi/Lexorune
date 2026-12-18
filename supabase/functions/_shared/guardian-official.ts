import {guardianReference} from "../../../src/lib/worlds/island/reference-checkpoints.ts";
import {gradeWritten} from "../../../src/lib/written-answer.ts";
import type {TargetLocale} from "../../../src/lib/study/core.ts";
export const officialRevision="island-guardian-audio-v2";
export const officialLocale=(v:unknown):v is TargetLocale=>typeof v==="string"&&["en-GB","en-US","es-ES","es-MX"].includes(v);
export function officialTask(form:number,ordinal:number,locale:TargetLocale){
 if(!Number.isInteger(form)||form<0||form>3||!Number.isInteger(ordinal)||ordinal<0||ordinal>12||!officialLocale(locale))throw Error("task");
 return guardianReference(form,locale)[ordinal];
}
export function audioPhrases(form:number,ordinal:number,locale:TargetLocale):string[]{
 const t=officialTask(form,ordinal,locale),es=locale.startsWith("es");
 if(t.interaction)return [es?t.interaction.audio.es:t.interaction.audio.en];
 if(t.modality!=="listening")return [];
 return t.audioSequence?.map(c=>es?c.es:c.en)??[es?t.chunk.es:t.chunk.en];
}
export function publicTask(form:number,ordinal:number,locale:TargetLocale){
 const t=officialTask(form,ordinal,locale),es=locale.startsWith("es");
 return {ordinal,modality:t.modality,scene:["map","help","walk"].includes(t.scene)?"street":t.scene,
 prompt:t.interaction?.cue??(t.question?{pt:es?t.question.es:t.question.en,en:es?t.question.es:t.question.en}:t.prompt),
 passage:t.passage?(es?t.passage.es:t.passage.en):null,
 options:t.options?.map(o=>t.visualChoices?.[o.id]?{pt:t.visualChoices[o.id],en:t.visualChoices[o.id]}:o.meaning)??[]};
}
export function gradeOfficialText(form:number,ordinal:number,locale:TargetLocale,value:unknown):"correct"|"incorrect"{
 const t=officialTask(form,ordinal,locale);
 if(t.modality==="speaking")throw Error("audio required");
 if(t.modality==="listening"){if(typeof value!=="number"||!Number.isInteger(value)||!t.options?.[value])throw Error("option");return t.options[value].id===t.chunk.id?"correct":"incorrect";}
 if(typeof value!=="string"||!value.trim()||value.length>240)throw Error("answer");
 // Official checkpoint: strict rubric through the shared written-answer policy.
 // Surface differences (case, spacing, punctuation) never invalidate the answer; the
 // spelling layer is not applied here because this gate has no orthography note channel.
 return gradeWritten(value,(locale.startsWith("es")?[t.chunk.es,...t.chunk.aliasesEs]:[t.chunk.en,...t.chunk.aliasesEn]),{locale,strict:true}).result==="correct"?"correct":"incorrect";
}
