// Presentation policy only: an unavailable engine is not an incorrect answer.
export type MeaningFeedback={kind:"idle"|"pending"|"correct"|"incorrect"|"uncertain"|"unavailable";text?:string;reason?:string};
export type LocalFeedback="idle"|"pending"|"no-signal"|"practice"|"natural-variation"|"coverage"|"uncertain"|"unavailable"|"reference"|"quiet"|"recording";
export function audioFeedbackKind(local:LocalFeedback,meaning?:MeaningFeedback|null){
 if(meaning===null||meaning?.kind==="pending")return null;
 if(meaning&&meaning.kind!=="idle")return meaning.kind==="unavailable"&&local==="no-signal"?"pronunciation-only":meaning.kind==="correct"?"understood":meaning.kind==="incorrect"?"meaning-different":meaning.kind==="uncertain"?"meaning-uncertain":"meaning-unavailable";
 return local==="idle"||local==="pending"?null:local;
}
