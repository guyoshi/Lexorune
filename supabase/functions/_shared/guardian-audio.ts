import {gradeGuardianIntent,oralIntent} from "./guardian-intent.ts";
import type {IntentVerdict} from "./guardian-intent.ts";
import {providerTranscript,oralObservation} from "./assessment-evidence.ts";
// Only call with a provider response obtained by the authenticated server.
// Provisional quality limits are conservative engineering guards, not calibrated proficiency thresholds.
export function gradeGuardianProviderAudio(form:unknown,ordinal:unknown,locale:unknown,payload:unknown):{result:IntentVerdict;reason:"checked"|"audio_uncertain"|"meaning_uncertain"}{
 const uncertain={result:"uncertain",reason:"audio_uncertain"} as const;
 if(!oralIntent(form,ordinal))return uncertain;
 const text=providerTranscript(payload);if(text===null)return uncertain;
 const result=gradeGuardianIntent(form,ordinal,locale,text);
 return {result,reason:result==="uncertain"?"meaning_uncertain":"checked"};
}

// Shared diagnostic projection, no changes to the existing official result/receipt contract.
export function guardianAudioObservation(form:unknown,ordinal:unknown,locale:unknown,payload:unknown,authority:"preview"|"practice"|"official"="practice"){
 const checked=gradeGuardianProviderAudio(form,ordinal,locale,payload);return oralObservation(checked.result==="uncertain"?"inconclusive":checked.result,"provider-asr",authority,true,"interaction");
}
