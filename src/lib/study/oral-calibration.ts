import type {TargetLocale} from "./core.ts";
export const calibrationVariants=["en-GB","en-US","es-ES","es-MX"] as const;
export const calibrationModes=["transfer","retention"] as const;
export const calibrationScenarios=["natural","alias","wrong","other_language","silence","noise"] as const;
export type CalibrationScenario=typeof calibrationScenarios[number]|"unclassified";
export type HumanVerdict=""|"correct"|"incorrect"|"inconclusive";
type Verdict="correct"|"inconclusive";
type CalibrationResult={verdict:Verdict;ruleVerdict?:string;reason:string;quality?:string;elapsedMs?:number;model?:string;rubric?:string;official:false;pronunciation:"not-assessed"};
// Explicit metadata projection: never export provider text, identifiers, audio or raw payloads.
export function calibrationResult(raw:unknown):CalibrationResult|null{
 if(!raw||typeof raw!=="object")return null;
 const x=raw as Record<string,unknown>;
 if(x.official!==false||x.pronunciation!=="not-assessed"||x.verdict!=="correct"&&x.verdict!=="inconclusive")return null;
 const reason=typeof x.reason==="string"&&["no_speech","audio_or_language_uncertain","checked","negative_needs_corroboration","meaning_uncertain"].includes(x.reason)?x.reason:"unknown";
 const result:CalibrationResult={verdict:x.verdict,reason,official:false,pronunciation:"not-assessed"};
 if(typeof x.ruleVerdict==="string"&&["correct","incorrect","inconclusive","unassessed"].includes(x.ruleVerdict))result.ruleVerdict=x.ruleVerdict;
 if(typeof x.quality==="string"&&["usable","uncertain","unavailable"].includes(x.quality))result.quality=x.quality;
 if(typeof x.elapsedMs==="number"&&Number.isFinite(x.elapsedMs)&&x.elapsedMs>=0&&x.elapsedMs<=120000)result.elapsedMs=x.elapsedMs;
 if(typeof x.model==="string"&&["whisper-large-v3","whisper-large-v3-turbo"].includes(x.model))result.model=x.model;
 if(x.rubric==="lesson-closed-intent-v1")result.rubric=x.rubric;
 return result;
}
export type CalibrationRow={variant:TargetLocale;mode:typeof calibrationModes[number];step:string;scenario:CalibrationScenario;expected:HumanVerdict;result:CalibrationResult};
export function calibrationSummary(rows:readonly CalibrationRow[]){
 const counts=(items:readonly CalibrationRow[])=>({
  reviewed:items.filter(x=>x.expected!=="").length,
  falseAccepts:items.filter(x=>x.result.verdict==="correct"&&x.expected==="incorrect").length,
  unconfirmedAccepts:items.filter(x=>x.result.verdict==="correct"&&(x.expected===""||x.expected==="inconclusive")).length,
  missedCorrect:items.filter(x=>x.result.verdict==="inconclusive"&&x.expected==="correct").length,
  confirmedCorrect:items.filter(x=>x.result.verdict==="correct"&&x.expected==="correct").length
 });
 const groups=calibrationVariants.map(variant=>{
  const items=rows.filter(x=>x.variant===variant);
  const covered=calibrationModes.reduce((n,mode)=>n+calibrationScenarios.filter(s=>items.some(x=>x.mode===mode&&x.scenario===s&&x.expected!=="")).length,0);
  return {variant,covered,total:calibrationModes.length*calibrationScenarios.length,...counts(items)};
 });
 return {...counts(rows),covered:groups.reduce((n,g)=>n+g.covered,0),total:groups.reduce((n,g)=>n+g.total,0),groups};
}
export function calibrationReport(rows:readonly CalibrationRow[],revision:string){
 // Rows are authored task identifiers and manually selected labels; never include transcript or audio.
 const projected=rows.map(x=>({variant:x.variant,mode:x.mode,step:x.step,scenario:x.scenario,expected:x.expected,result:calibrationResult(x.result)!}));
 return {schema:"lexorune-greeting-oral-calibration-v2",revision,official:false,summary:calibrationSummary(projected),rows:projected} as const;
}

// Restore a local report across daily quotas. Recompute the summary; never accept claimed official evidence.
export function importCalibrationReport(raw:string,revision:string,validStep:(variant:TargetLocale,mode:CalibrationRow["mode"],step:string)=>boolean):CalibrationRow[]|null{
 if(raw.length>500000)return null;
 try{
  const x=JSON.parse(raw);
  if(!x||x.schema!=="lexorune-greeting-oral-calibration-v2"||x.revision!==revision||x.official!==false||!Array.isArray(x.rows)||x.rows.length>1000)return null;
  const rows:CalibrationRow[]=[];
  for(const r of x.rows){
   if(!r||!calibrationVariants.includes(r.variant)||!calibrationModes.includes(r.mode)||r.scenario!=="unclassified"&&!calibrationScenarios.includes(r.scenario)||!["","correct","incorrect","inconclusive"].includes(r.expected)||typeof r.step!=="string"||!validStep(r.variant,r.mode,r.step))return null;
   const result=calibrationResult(r.result);if(!result)return null;
   rows.push({variant:r.variant,mode:r.mode,step:r.step,scenario:r.scenario,expected:r.expected,result});
  }
  return rows;
 }catch{return null;}
}
