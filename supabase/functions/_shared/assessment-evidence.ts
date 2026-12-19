// Shared evidence vocabulary. Pure, provider-independent. No persistence or unlock authority.
export const assessmentRevision="assessment-evidence-v1";
export type Verdict="correct"|"incorrect"|"inconclusive"|"unassessed";
export type Modality="reading"|"listening"|"writing"|"speaking"|"interaction";
export type Source="authored-option"|"authored-text"|"browser-asr"|"provider-asr"|"reference-acoustic"|"self-report"|"none";
export type Authority="preview"|"practice"|"official";
export type Observation={revision:typeof assessmentRevision;verdict:Verdict;expected:Modality|null;observed:Modality|null;source:Source;authority:Authority;independent:boolean;reason:string;orthography:"clean"|"note"|"not-assessed";pronunciation:"not-assessed"|"reference-only"};
export function observation(value:Omit<Observation,"revision">):Observation{return {revision:assessmentRevision,...value};}
export function normalizeOralAnswer(raw:unknown):string|null{
 if(typeof raw!=="string"||raw.length>240||/[<>\u0000-\u001f]/u.test(raw))return null;
 const s=raw.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?¡¿,;:]/g,"").replace(/\s+/gu," ").trim();
 return s&&s.split(" ").length<=24?s:null;
}
// Reviewed complete expressions valid in more than one supported language. This is
// NOT a language classifier: only a correct task-specific rubric match may use it.
// Extend the list with reviewed full expressions; never infer overlap from cognates.
const sharedEsPt=["agua","agua por favor","por favor agua","por favor","de nada","cafe","cafe por favor","por favor cafe","un cafe por favor","un cafe","por favor un cafe","mapa","mapa por favor","por favor mapa","medico","medico por favor","ambulancia","ambulancia por favor","policia","policia por favor","restaurante"];
const sharedInternational=["hotel","taxi","pizza","internet","radio","chocolate","banana","hospital"];
function spokenKey(raw:unknown):string|null{
 const n=normalizeOralAnswer(raw);return n?n.normalize("NFD").replace(/\p{M}/gu,"").replace(/^(um cafe)(?= por favor$|$)/,"un cafe").replace(/^por favor um cafe$/,"por favor un cafe"):null;
}
function sharedLanguages(raw:unknown):readonly string[]{
 const key=spokenKey(raw);
 return key&&sharedEsPt.includes(key)?["es","pt"]:key&&sharedInternational.includes(key)?["en","es","pt"]:[];
}
export function sharedSpokenKey(raw:unknown):string|null{return sharedLanguages(raw).length?spokenKey(raw):null;}
export function sharedSpokenLanguage(raw:unknown,locale:string,label:unknown):boolean{
 if(typeof label!=="string")return false;
 const lang=({english:"en",spanish:"es",portuguese:"pt",en:"en",es:"es",pt:"pt"} as Record<string,string>)[label.trim().toLowerCase()];
 const target=locale.slice(0,2),langs=sharedLanguages(raw);
 return !!lang&&lang!==target&&langs.includes(target)&&langs.includes(lang);
}
// ASR is not a spelling test. Permit omitted acute accents in a complete
// authored utterance, but never substitute letters, move/add accents or erase ñ/ü.
// Single-word ambiguous forms require an explicit alias or the reviewed overlap list.
function omittedAcute(observed:string,expected:string):boolean{
 if(!observed.includes(" ")||!expected.includes(" "))return false;
 const a=Array.from(observed.normalize("NFD")),b=Array.from(expected.normalize("NFD"));let i=0,omitted=false;
 for(const ch of b){if(ch===a[i]){i++;continue;}if(ch==="\u0301"){omitted=true;continue;}return false;}
 return omitted&&i===a.length;
}
// Complete utterances, not substrings or guesswork. A different authored function is a
// known mismatch. Unrecognised paraphrases remain inconclusive, not wrong by default.
export function gradeClosedOral(raw:unknown,accepted:readonly string[],other:readonly string[]=[],spoken=false,allowSharedOverlap=true):Verdict{
 const normalize=(value:unknown)=>normalizeOralAnswer(spoken&&typeof value==="string"?value.replace(/[,;:]/g," "):value);
 const n=normalize(raw);if(!n)return "inconclusive";
 const expected=accepted.map(normalize).filter((x):x is string=>x!==null);
 const alternatives=other.map(normalize).filter((x):x is string=>x!==null);
 if(expected.includes(n))return "correct";
 // A conflicting exact or accent-omitted authored alternative means we cannot
 // establish the intended meaning from a transcription alone.
 const accentMatch=spoken&&expected.some(a=>omittedAcute(n,a));
 if(accentMatch&&(alternatives.includes(n)||alternatives.some(a=>omittedAcute(n,a))))return "inconclusive";
 if(alternatives.includes(n))return "incorrect";
 if(accentMatch||spoken&&allowSharedOverlap&&sharedSpokenKey(raw)!==null&&accepted.some(a=>sharedSpokenKey(raw)===sharedSpokenKey(a)))return "correct";
 return "inconclusive";
}
export function providerTranscript(payload:unknown):string|null{
 if(!payload||typeof payload!=="object")return null;
 const d=payload as Record<string,unknown>,duration=d.duration;
 if(typeof duration!=="number"||!Number.isFinite(duration)||duration<.35||duration>15||!Array.isArray(d.segments)||!d.segments.length||d.segments.length>20)return null;
 for(const item of d.segments){
  if(!item||typeof item!=="object")return null;
  const seg=item as Record<string,unknown>,p=seg.no_speech_prob,lp=seg.avg_logprob,cr=seg.compression_ratio;
  if(typeof p!=="number"||!Number.isFinite(p)||p<0||p>.55||typeof lp!=="number"||!Number.isFinite(lp)||lp< -1.0||lp>0||typeof cr!=="number"||!Number.isFinite(cr)||cr<=0||cr>2.4)return null;
 }
 return normalizeOralAnswer(d.text)?d.text as string:null;
}
export function oralObservation(verdict:Verdict,source:"browser-asr"|"provider-asr",authority:Authority,independent:boolean,expected:"speaking"|"interaction"="speaking"):Observation{
 return observation({verdict,expected,observed:verdict==="correct"||verdict==="incorrect"?expected:null,source,authority,independent,reason:verdict==="inconclusive"?"meaning_or_audio_unconfirmed":verdict==="unassessed"?"not_attempted":"closed_intent",orthography:"not-assessed",pronunciation:"not-assessed"});
}
// Summary of supplied observations, not an approval endpoint. Official authority may be
// set ONLY by a server after authenticated, scoped checks; never trust a client observation.
export type AssessmentScope={runId:string;revision:string;locale:string;mode:"transfer"|"retention"};
export type RequiredObservation={ordinal:number;stepId:string;modality:Modality;skill:string};
export type ScopedObservation={id:string;runId:string;revision:string;locale:string;ordinal:number;stepId:string;observation:Observation};
export type AssessmentSummary={state:"incomplete"|"needs-practice"|"needs-evidence"|"candidate-complete";required:number;correct:number;incorrect:number;inconclusive:number;unassessed:number;missing:number;officialEligible:boolean;byModality:Record<Modality,{required:number;correct:number;unconfirmed:number}>};
const modalities:Modality[]=["reading","listening","writing","speaking","interaction"];
export function summarizeAssessment(scope:AssessmentScope,required:readonly RequiredObservation[],rows:readonly ScopedObservation[]):AssessmentSummary{
 const byModality=Object.fromEntries(modalities.map(m=>[m,{required:0,correct:0,unconfirmed:0}])) as AssessmentSummary["byModality"];
 const out:AssessmentSummary={state:"incomplete",required:required.length,correct:0,incorrect:0,inconclusive:0,unassessed:0,missing:0,officialEligible:false,byModality};
 if(!required.length||new Set(required.map(x=>x.ordinal)).size!==required.length||new Set(rows.map(x=>x.id)).size!==rows.length||new Set(rows.map(x=>x.ordinal)).size!==rows.length||rows.some(r=>r.runId!==scope.runId||r.revision!==scope.revision||r.locale!==scope.locale||!required.some(e=>e.ordinal===r.ordinal&&e.stepId===r.stepId)))return {...out,missing:required.length};
 let official=true;
 for(const task of required){
  const tally=byModality[task.modality];tally.required++;
  const r=rows.find(x=>x.ordinal===task.ordinal),o=r?.observation;
  if(!o||o.revision!==assessmentRevision||o.expected!==task.modality){out.missing++;tally.unconfirmed++;official=false;continue;}
  if(o.verdict==="inconclusive"){out.inconclusive++;tally.unconfirmed++;official=false;continue;}
  const sourceFits=task.modality==="speaking"||task.modality==="interaction"?["browser-asr","provider-asr"].includes(o.source):task.modality==="writing"?o.source==="authored-text":task.modality==="listening"?o.source==="authored-option":["authored-option","authored-text"].includes(o.source);
  if(o.observed!==task.modality||!o.independent||!sourceFits||o.orthography==="note"||!["preview","practice","official"].includes(o.authority)){out.unassessed++;tally.unconfirmed++;official=false;continue;}
  if(o.verdict==="incorrect"){out.incorrect++;tally.unconfirmed++;official=false;continue;}
  if(o.verdict!=="correct"){out.unassessed++;tally.unconfirmed++;official=false;continue;}
  out.correct++;tally.correct++;
  if(o.authority!=="official"||(task.modality==="speaking"||task.modality==="interaction")&&o.source!=="provider-asr"||task.modality==="listening"&&o.source!=="authored-option"||(task.modality==="reading"||task.modality==="writing")&&!["authored-option","authored-text"].includes(o.source))official=false;
 }
 out.state=out.missing?"incomplete":out.incorrect?"needs-practice":out.correct!==out.required?"needs-evidence":"candidate-complete";
 out.officialEligible=official&&out.state==="candidate-complete";
 return out;
}
