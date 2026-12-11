import {gradeGuardianIntent,oralIntent} from "./guardian-intent.ts";
import type {IntentVerdict} from "./guardian-intent.ts";
// Only call with a provider response obtained by the authenticated server.
// Provisional quality limits are conservative engineering guards, not calibrated proficiency thresholds.
export function gradeGuardianProviderAudio(form:unknown,ordinal:unknown,locale:unknown,payload:unknown):{result:IntentVerdict;reason:"checked"|"audio_uncertain"|"meaning_uncertain"}{
 const uncertain={result:"uncertain",reason:"audio_uncertain"} as const;
 if(!oralIntent(form,ordinal)||!payload||typeof payload!=="object")return uncertain;
 const data=payload as Record<string,unknown>,duration=data.duration;
 if(typeof duration!=="number"||!Number.isFinite(duration)||duration<.35||duration>15||!Array.isArray(data.segments)||!data.segments.length||data.segments.length>20)return uncertain;
 for(const item of data.segments){
  if(!item||typeof item!=="object")return uncertain;
  const seg=item as Record<string,unknown>,p=seg.no_speech_prob,lp=seg.avg_logprob,cr=seg.compression_ratio;
  if(typeof p!=="number"||!Number.isFinite(p)||p<0||p>.55||typeof lp!=="number"||!Number.isFinite(lp)||lp< -1.0||lp>0||typeof cr!=="number"||!Number.isFinite(cr)||cr<=0||cr>2.4)return uncertain;
 }
 const result=gradeGuardianIntent(form,ordinal,locale,data.text);
 return {result,reason:result==="uncertain"?"meaning_uncertain":"checked"};
}
