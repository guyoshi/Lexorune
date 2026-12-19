import {spokenMatch} from "./oral-review.ts";
import type {SpeechRecognitionResult} from "./speech-recognition.ts";
// Presentation policy only: an unavailable engine is not an incorrect answer.
export type MeaningFeedback={kind:"idle"|"pending"|"correct"|"incorrect"|"uncertain"|"unavailable";text?:string;reason?:string};
export type LocalFeedback="idle"|"pending"|"no-signal"|"practice"|"natural-variation"|"coverage"|"uncertain"|"unavailable"|"reference"|"quiet"|"recording";
export function audioFeedbackKind(local:LocalFeedback,meaning?:MeaningFeedback|null){
 if(meaning===null||meaning?.kind==="pending")return null;
 if(meaning&&meaning.kind!=="idle")return meaning.kind==="unavailable"&&local==="no-signal"?"pronunciation-only":meaning.kind==="correct"?"understood":meaning.kind==="incorrect"?"meaning-different":meaning.kind==="uncertain"?"meaning-uncertain":"meaning-unavailable";
 return local==="idle"||local==="pending"?null:local;
}

export type PracticeSpeechFeedback={kind:"correct"|"incorrect"|"uncertain"|"unavailable";text?:string;reason?:string};
// Generic, non-official repetition: a complete matching transcript is useful
// evidence of the phrase recognised, not a pronunciation score or official receipt.
// Never override a task-specific verdict or a missing/failed/silent recognition.
export function practiceSpeechFeedback(recognised:SpeechRecognitionResult,expected?:string):PracticeSpeechFeedback{
 const text=recognised.text??undefined,reason=recognised.reason;
 if(recognised.verdict)return {kind:recognised.verdict,text,reason};
 if(recognised.quality==="unavailable")return {kind:"unavailable",text,reason};
 if(text&&expected&&spokenMatch(text,[expected])){
  if(recognised.quality==="usable")return {kind:"correct",text,reason};
  if(recognised.quality==="uncertain"&&reason==="audio_uncertain")return {kind:"correct",text,reason:"transcript_match"};
 }
 return {kind:"uncertain",text,reason};
}
