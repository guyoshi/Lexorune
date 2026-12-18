import type {EarlyActivity,TargetLocale,StudyMode,CoreChunk} from "../../../src/lib/study/core.ts";
import {gradeCompactGreeting} from "../../../src/lib/worlds/island/greet-next.ts";
import {variantOverrides} from "../../../src/lib/worlds/island/content.ts";
const target=(chunk:CoreChunk,locale:TargetLocale)=>variantOverrides[locale]?.[chunk.id]??(locale.startsWith("es")?chunk.es:chunk.en);
import {gradeClosedOral,observation,oralObservation,providerTranscript} from "./assessment-evidence.ts";
import type {Authority,Modality,Observation,Verdict} from "./assessment-evidence.ts";
export const lessonAssessmentRevision="lesson-closed-intent-v1";
export const expectedModality=(a:EarlyActivity):Modality|null=>a.kind==="discover"?null:a.kind==="repeat"?"speaking":a.kind==="listen"?"listening":a.kind==="choose"?"reading":"writing";
const aliases=(c:CoreChunk,v:TargetLocale)=>[target(c,v),...(v.startsWith("es")?c.aliasesEs:c.aliasesEn)];
export function gradeLessonSpeech(a:EarlyActivity,variant:TargetLocale,raw:unknown,bank:readonly EarlyActivity[]=[]):Verdict{
 if(a.kind!=="repeat")return "inconclusive";
 const other=bank.filter(x=>x.chunk.id!==a.chunk.id).flatMap(x=>aliases(x.chunk,variant));
 return gradeClosedOral(raw,aliases(a.chunk,variant),other,true);
}
// Provider response is meaningful only if obtained by an authenticated server. This
// pure function is ready for the pilot; no provider request or official approval here.
export function assessLessonProviderSpeech(a:EarlyActivity,variant:TargetLocale,payload:unknown,bank:readonly EarlyActivity[],independent:boolean){
 const text=providerTranscript(payload),verdict=text===null?"inconclusive":gradeLessonSpeech(a,variant,text,bank);
 return oralObservation(verdict,"provider-asr","practice",independent);
}
export function assessLessonAnswer(a:EarlyActivity,v:TargetLocale,mode:StudyMode,answer:string,bank:readonly EarlyActivity[],authority:Exclude<Authority,"official">,allowBrowserSpeech=false){
 const expected=expectedModality(a),fallback=a.kind==="listen"&&answer.startsWith("read:"),raw=fallback?answer.slice(5):answer,independent=mode!=="practice";
 if(a.kind==="repeat"&&allowBrowserSpeech&&independent&&raw.startsWith("speech:")){
  const verdict=raw==="speech:unknown"?"incorrect":gradeLessonSpeech(a,v,raw.slice(7),bank);
  const assessment=raw==="speech:unknown"?observation({verdict:"unassessed",expected:"speaking",observed:null,source:"self-report",authority,independent,reason:"learner_does_not_remember",orthography:"not-assessed",pronunciation:"not-assessed"}):oralObservation(verdict,"browser-asr",authority,independent);
  return {graded:{result:verdict==="correct"||verdict==="incorrect"?verdict:"ungraded" as const,feedback_note:undefined,corrected_form:undefined},observed:raw!=="speech:unknown"&&(verdict==="correct"||verdict==="incorrect")?"speaking" as const:"speaking-skipped" as const,assessment};
 }
 const graded=gradeCompactGreeting(a,v,raw);
 const observed=a.kind==="discover"?undefined:a.kind==="repeat"?raw==="continue"?"speaking-attempt" as const:"speaking-skipped" as const:a.kind==="listen"?fallback?"reading" as const:"listening" as const:a.kind==="choose"?"reading" as const:"writing" as const;
 let verdict:Verdict=graded.result==="ungraded"?"unassessed":graded.result;
 // A closed authored writing key can reject the match, but not every possible paraphrase.
 if(a.kind==="recall"&&graded.result==="incorrect"&&raw!=="__unknown__")verdict="inconclusive";
 const assessment:Observation=observation({verdict,expected,observed:a.kind==="discover"||a.kind==="repeat"?null:observed as Modality,source:a.kind==="discover"?"none":a.kind==="repeat"?"self-report":a.kind==="recall"?"authored-text":"authored-option",authority,independent:independent&&!fallback,reason:fallback?"reading_fallback":a.kind==="repeat"?"speech_not_verified":a.kind==="discover"?"exposure":graded.feedback_note==="spelling"?"spelling_note":verdict==="inconclusive"?"open_form_not_confirmed":"authored_key",orthography:a.kind==="recall"?graded.feedback_note==="spelling"?"note":graded.result==="correct"?"clean":"not-assessed":"not-assessed",pronunciation:"not-assessed"});
 return {graded,observed,assessment};
}
