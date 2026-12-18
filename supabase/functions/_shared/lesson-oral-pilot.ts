import {contextualGreetingActivities,contextualGreetingRevision} from "../../../src/lib/worlds/island/greeting-context.ts";
import type {TargetLocale} from "../../../src/lib/study/core.ts";
import {assessLessonProviderSpeech,lessonAssessmentRevision} from "./lesson-assessment.ts";
import {betaAsrDiagnostic,betaLanguageGate} from "./guardian-beta-hybrid.ts";
export const lessonPilotModel="whisper-large-v3-turbo";
export const lessonPilotLimits={daily:12,lifetime:100} as const;
export function lessonPilotTask(locale:unknown,mode:unknown,step:unknown){
 if(typeof locale!=="string"||!["en-GB","en-US","es-ES","es-MX"].includes(locale)||mode!=="transfer"&&mode!=="retention"||typeof step!=="string")return null;
 const variant=locale as TargetLocale,bank=contextualGreetingActivities(variant,mode),activity=bank.find(a=>a.id===step&&a.kind==="repeat");
 return activity?{variant,mode,activity,bank,revision:contextualGreetingRevision}:null;
}
export function gradeLessonPilot(task:NonNullable<ReturnType<typeof lessonPilotTask>>,payload:unknown,elapsedMs:number){
 const diagnostic=betaAsrDiagnostic(lessonPilotModel,payload,elapsedMs,task.variant);
 const checked=assessLessonProviderSpeech(task.activity,task.variant,payload,task.bank,true);
 const usable=diagnostic.quality==="usable"&&betaLanguageGate(true,[diagnostic],lessonPilotModel,task.variant,checked.verdict==="correct")==="confirmed";
 // One recogniser is not enough to assert that a negative transcript reflects a learner error.
 const verdict=usable&&checked.verdict==="correct"?"correct":"inconclusive";
 return {verdict,ruleVerdict:usable?checked.verdict:"inconclusive",reason:!usable?"audio_or_language_uncertain":checked.verdict==="correct"?"checked":checked.verdict==="incorrect"?"negative_needs_corroboration":"meaning_uncertain",pronunciation:"not-assessed",official:false,model:lessonPilotModel,rubric:lessonAssessmentRevision,quality:diagnostic.quality,elapsedMs} as const;
}
