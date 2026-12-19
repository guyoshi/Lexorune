// One provisional official assessment for each revised lexical phase.
// Authored prompts and aliases only; no approval logic, transcripts or client authority.
import {lessonIds,phaseFor,bankFor,revisionFor,taughtChunks,hashBank} from "./island-revised-learning.ts";
import {expectedModality,gradeLessonSpeech} from "./lesson-assessment.ts";
import {gradeClosedOral} from "./assessment-evidence.ts";
import type {BetaAsrModel} from "./guardian-beta-hybrid.ts";
import {betaAsrDiagnostic,betaLanguageGate,betaStrongRecognition,betaTargetSpeechEvidence} from "./guardian-beta-hybrid.ts";
import {contextualGreetingPrompt} from "../../../src/lib/worlds/island/greeting-activities.ts";
import {lessonSituationalCue} from "../../../src/lib/worlds/island/reference-situational-cues.ts";
import {referenceContextScene} from "../../../src/lib/worlds/island/reference-context-prompts.ts";
import {contextualOriginAliases} from "../../../src/lib/study/contextual-answer-variants.ts";
import {gradeWritten} from "../../../src/lib/written-answer.ts";
import {referencePrompt} from "../../../src/lib/worlds/island/reference-lessons.ts";
import {target} from "../../../src/lib/early-island.ts";
import type {TargetLocale,EarlyActivity} from "../../../src/lib/study/core.ts";
export const phaseBetaRevision="island-phase-multimodal-v1";
export const phaseBetaPhases=[...new Set(lessonIds.map(id=>phaseFor(id)!))];
export type PhaseBetaMode="transfer"|"retention";
export type PhaseBetaTask={lesson:string;revision:string;activity:EarlyActivity;modality:"speaking"|"listening"|"reading"|"writing"};
export function phaseBetaBank(phase:string,locale:TargetLocale,mode:PhaseBetaMode):PhaseBetaTask[]{
 if(!phaseBetaPhases.includes(phase)||!["transfer","retention"].includes(mode))throw Error("phase_scope");
 // ES-MX frozen (Etapa B): no official Cumprimentos challenge in that locale.
 if(phase==="island.greet"&&locale==="es-MX")throw Error("locale_frozen");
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
 const prompt=(ui:"pt-BR"|"en-GB")=>mode==="transfer"&&task.modality==="speaking"&&a.chunk.id==="island-ref-water-please"?(ui==="pt-BR"?"Você está num balcão de café. Peça água ou café, com cortesia.":"You're at a café counter. Politely order water or coffee."):isGreeting?contextualGreetingPrompt(locale,mode,a,ui):referencePrompt(task.lesson,a,mode,ui,locale);
 const cue=lessonSituationalCue(task.lesson,a.chunk.id,locale,mode,a.kind,a.id.endsWith(".extra"))??null;
 return {ordinal,modality:task.modality,scene:cue?null:mode==="transfer"&&a.chunk.id==="island-ref-water-please"?"cafe":referenceContextScene(a.chunk.id,mode),cue,
 prompt:task.modality==="speaking"||task.modality==="writing"?{pt:prompt("pt-BR"),en:prompt("en-GB")}:task.modality==="listening"?{pt:"Ouça o áudio e escolha a opção que corresponde ao que ouviu.",en:"Listen to the audio and choose the matching option."}:{pt:"Leia a expressão e escolha a opção que corresponde ao seu significado.",en:"Read the expression and choose the matching meaning."},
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
 const aliases=(c:EarlyActivity["chunk"])=>[target(c,locale),...(locale.startsWith("es")?c.aliasesEs:c.aliasesEn),...contextualOriginAliases(c.id,locale)];
 // Writing is judged by the shared written-answer policy, never the oral grader:
 // a tolerable spelling advances, a determined error (including protected-word
 // accents such as si/sí) is recorded, and only an unrecognised paraphrase stays
 // inconclusive so the learner can rephrase without a false verdict.
 if(typeof value!=="string"||!value.trim()||value.length>240)return "inconclusive";
 const graded=gradeWritten(value,aliases(a.chunk),{locale,other:bank.filter(t=>t.activity.chunk.id!==a.chunk.id).flatMap(t=>aliases(t.activity.chunk))});
 if(graded.result==="correct")return "correct";
 return graded.determined?"incorrect":"inconclusive";
}
// A fresh attempt after an inconclusive one uses the more capable target-guided ASR.
 // One target-guided provider request per recording; never provide the expected answer.
export function phaseBetaSpeechModel(hasInconclusive:boolean):BetaAsrModel{return hasInconclusive?"whisper-large-v3":"whisper-large-v3-turbo";}
type SpeechResult="correct"|"incorrect"|"inconclusive";
type SpeechReason="checked"|"audio_uncertain"|"language_uncertain"|"phrase_uncertain";
export function gradePhaseBetaSpeechDetailed(task:PhaseBetaTask,bank:readonly PhaseBetaTask[],locale:TargetLocale,payload:unknown,elapsedMs:number,model:BetaAsrModel=phaseBetaSpeechModel(false),targetGuided=false):{result:SpeechResult;reason:SpeechReason;transcript:string|null}{
 const d=betaAsrDiagnostic(model,payload,elapsedMs,locale);
 const transcript=d.transcript?.slice(0,240)??null;
 const uncertain=(reason:SpeechReason)=>({result:"inconclusive" as const,reason,transcript});
 if(task.modality!=="speaking"||!transcript)return uncertain("audio_uncertain");
 // Complete, explicitly authored Spanish water-order variants; the shared language
 // rule below applies only if the task-specific answer matches. Preserve bank/hash.
 const waterAliases=["Agua por favor","Água por favor","Quisiera agua por favor","Quiero agua por favor","Me da agua por favor","Un vaso de agua por favor","Quisiera un vaso de agua por favor","Me puede dar agua por favor","Por favor agua"];
 const coffeeAliases=locale.startsWith("es")?["Un café por favor","Café por favor","Por favor un café","Quisiera un café por favor","Quiero un café por favor","Me da un café por favor","Me puede dar un café por favor"]:["A coffee please","Coffee please","One coffee please","Please a coffee","I'd like a coffee please","Can I have a coffee please","Could I have a coffee please"];
 const isWater=task.activity.chunk.id==="island-ref-water-please";
 const extra=isWater&&(locale.startsWith("es")&&gradeClosedOral(d.transcript,waterAliases,[],true)==="correct"||task.activity.id.includes(".transfer.")&&gradeClosedOral(d.transcript,coffeeAliases,[],true)==="correct");
 const origin=contextualOriginAliases(task.activity.chunk.id,locale),originMatch=origin.length>0&&gradeClosedOral(d.transcript,origin,[],true)==="correct";
 const result=extra||originMatch?"correct":gradeLessonSpeech(task.activity,locale,d.transcript,bank.map(t=>t.activity));
 if(!targetGuided&&betaLanguageGate(true,[d],model,locale,result==="correct")!=="confirmed")return uncertain("language_uncertain");
 if(targetGuided&&!betaTargetSpeechEvidence(d,locale,result==="correct"))return uncertain(d.quality==="usable"&&d.language&&d.coherence==="suspect"?"language_uncertain":"audio_uncertain");
 if(d.quality!=="usable")return uncertain("audio_uncertain");
 if(result==="correct"&&d.noSpeech!==null&&d.noSpeech<=.15)return {result:"correct",reason:"checked",transcript};
 if(result==="incorrect"&&betaStrongRecognition(d))return {result:"incorrect",reason:"checked",transcript};
 return uncertain(result==="correct"||result==="incorrect"?"audio_uncertain":"phrase_uncertain");
}
export function gradePhaseBetaSpeech(task:PhaseBetaTask,bank:readonly PhaseBetaTask[],locale:TargetLocale,payload:unknown,elapsedMs:number,model:BetaAsrModel=phaseBetaSpeechModel(false),targetGuided=false):SpeechResult{
 return gradePhaseBetaSpeechDetailed(task,bank,locale,payload,elapsedMs,model,targetGuided).result;
}
