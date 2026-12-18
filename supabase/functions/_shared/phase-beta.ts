// One provisional official assessment for each revised lexical phase.
// Authored prompts and aliases only; no approval logic, transcripts or client authority.
import {lessonIds,phaseFor,bankFor,revisionFor,taughtChunks,hashBank} from "./island-revised-learning.ts";
import {expectedModality,gradeLessonSpeech} from "./lesson-assessment.ts";
import {gradeClosedOral} from "./assessment-evidence.ts";
import {betaAsrDiagnostic,betaLanguageGate,betaStrongRecognition} from "./guardian-beta-hybrid.ts";
import {contextualGreetingPrompt,greetingContext} from "../../../src/lib/worlds/island/greeting-context.ts";
import {referencePrompt,referenceScene} from "../../../src/lib/worlds/island/reference-lessons.ts";
import {target} from "../../../src/lib/early-island.ts";
import type {TargetLocale,EarlyActivity} from "../../../src/lib/study/core.ts";
export const phaseBetaRevision="island-phase-multimodal-v1";
export const phaseBetaPhases=[...new Set(lessonIds.map(id=>phaseFor(id)!))];
export type PhaseBetaMode="transfer"|"retention";
export type PhaseBetaTask={lesson:string;revision:string;activity:EarlyActivity;modality:"speaking"|"listening"|"reading"|"writing"};
export function phaseBetaBank(phase:string,locale:TargetLocale,mode:PhaseBetaMode):PhaseBetaTask[]{
 if(!phaseBetaPhases.includes(phase)||!["transfer","retention"].includes(mode))throw Error("phase_scope");
 const lessons=lessonIds.filter(id=>phaseFor(id)===phase);
 // Retention must not assess unstudied material from a different phase. Preserve the
 // authored current-phase tasks, with cumulative daily review handled separately.
 const bank=lessons.flatMap(lesson=>{
  const own=new Set(taughtChunks(lesson,locale));
  return bankFor(lesson,locale,mode).filter(a=>own.has(a.chunk.id)).flatMap(activity=>{
   const modality=expectedModality(activity);return modality&&modality!=="interaction"?[{lesson,revision:revisionFor(lesson),activity,modality}]:[];
  });
 });
 if(!bank.length||new Set(bank.map(t=>t.modality)).size!==4||new Set(bank.map(t=>t.activity.id)).size!==bank.length||bank.some(t=>(t.modality==="listening"||t.modality==="reading")&&(t.activity.options.length<2||new Set(t.activity.options.map(x=>x.id)).size!==t.activity.options.length)))throw Error("phase_bank");
 return bank;
}
export async function phaseBetaHash(bank:readonly PhaseBetaTask[]){
 const bytes=new TextEncoder().encode(JSON.stringify(bank));const hash=await crypto.subtle.digest("SHA-256",bytes);return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
export function phaseBetaPublicTask(task:PhaseBetaTask,ordinal:number,locale:TargetLocale,mode:PhaseBetaMode){
 const a=task.activity,isGreeting=task.lesson==="island.greet";
 const prompt=(ui:"pt-BR"|"en-GB")=>isGreeting?contextualGreetingPrompt(locale,mode,a,ui):referencePrompt(task.lesson,a,mode,ui);
 return {ordinal,modality:task.modality,scene:isGreeting?null:mode==="transfer"&&a.chunk.id==="island-ref-water-please"?"cafe":referenceScene(task.lesson,mode),cue:isGreeting?greetingContext(a.chunk.id,locale,mode,a.kind,a.id.endsWith(".extra")):null,
 prompt:task.modality==="speaking"||task.modality==="writing"?{pt:prompt("pt-BR"),en:prompt("en-GB")}:null,
 passage:task.modality==="reading"?target(a.chunk,locale):null,
 options:task.modality==="reading"||task.modality==="listening"?a.options.map(o=>o.meaning):[]};
}
export function phaseBetaStimulus(task:PhaseBetaTask,locale:TargetLocale){return task.modality==="listening"?target(task.activity.chunk,locale):null;}
export function gradePhaseBetaText(task:PhaseBetaTask,bank:readonly PhaseBetaTask[],locale:TargetLocale,value:unknown):"correct"|"incorrect"|"inconclusive"{
 if(task.modality==="speaking")throw Error("audio_required");
 const a=task.activity;
 if(task.modality==="listening"||task.modality==="reading"){
  if(typeof value!=="number"||!Number.isInteger(value)||!a.options[value])throw Error("option");
  return a.options[value].id===a.chunk.id?"correct":"incorrect";
 }
 const aliases=(c:EarlyActivity["chunk"])=>[target(c,locale),...(locale.startsWith("es")?c.aliasesEs:c.aliasesEn)];
 const result=gradeClosedOral(value,aliases(a.chunk),bank.filter(t=>t.activity.chunk.id!==a.chunk.id).flatMap(t=>aliases(t.activity.chunk)));
 return result==="unassessed"?"inconclusive":result;
}
export function gradePhaseBetaSpeech(task:PhaseBetaTask,bank:readonly PhaseBetaTask[],locale:TargetLocale,payload:unknown,elapsedMs:number):"correct"|"incorrect"|"inconclusive"{
 if(task.modality!=="speaking")return "inconclusive";
 const model="whisper-large-v3-turbo",d=betaAsrDiagnostic(model,payload,elapsedMs,locale);
 if(d.quality!=="usable"||betaLanguageGate(true,[d],model,locale)!=="confirmed")return "inconclusive";
 // A known contradictory authored expression can fail this beta task. Unknown
 // paraphrases or uncertain recognition never pass and never become a negative receipt.
 const result=gradeLessonSpeech(task.activity,locale,d.transcript,bank.map(t=>t.activity));
 // A usable exact authored answer with low silence may pass even when short speech
 // has moderate confidence; require strong evidence for a negative receipt.
 if(result==="correct"&&d.noSpeech!==null&&d.noSpeech<=.15)return "correct";
 return result==="incorrect"&&betaStrongRecognition(d)?"incorrect":"inconclusive";
}
