import {target} from "./early-island.ts";
import {support,normaliseStudyAnswer} from "./study/core.ts";
import type {CoreChunk,SupportLocale,TargetLocale} from "./study/core.ts";
import {stableChoices} from "./adaptive-study.ts";
// The translation remains intact in the library. In same-language practice, a semantic cue replaces a verbatim answer.
export const normalCue=normaliseStudyAnswer;
export function comprehensionCue(c:CoreChunk,variant:TargetLocale,ui:SupportLocale){return ui==="en-GB"&&variant.startsWith("en")?(c.note||support(c.context,ui)):support(c.meaning,ui);}
export function recallCue(c:CoreChunk,variant:TargetLocale,ui:SupportLocale){if(c.id.includes("-freq-"))return support(c.context,ui);return ui==="en-GB"&&variant.startsWith("en")?comprehensionCue(c,variant,ui):support(c.context,ui)+" · "+support(c.meaning,ui);}
// Writing steps name the authored situation and the meaning taught with the phrase; same-language practice keeps the authored cue only.
export function productionCue(c:CoreChunk,variant:TargetLocale,ui:SupportLocale,context:string){return c.id.includes("-freq-")||ui==="en-GB"&&variant.startsWith("en")?context:context+" · "+support(c.meaning,ui);}
const semanticGroups:Record<string,string>={hello:"greeting",morning:"morning",bye:"farewell",thanks:"thanks","help-thanks":"thanks",excuse:"attention",sorry:"apology","can-help":"request-help","need-help":"need-help","extra-en-gb-01-1":"farewell","extra-en-us-01-1":"farewell","extra-es-es-01-1":"farewell","extra-es-mx-01-1":"farewell","extra-en-gb-01-2":"farewell","extra-en-us-01-2":"farewell","extra-es-es-01-2":"farewell","extra-es-mx-01-2":"farewell","extra-en-gb-01-3":"thanks","extra-en-us-01-3":"greeting","extra-es-es-01-3":"greeting","extra-es-mx-01-3":"greeting","extra-en-gb-02-1":"reassure","extra-en-us-02-1":"reassure","extra-es-es-02-1":"reassure","extra-es-mx-02-1":"reassure","extra-en-gb-02-3":"reassure","extra-en-gb-02-2":"welcome","extra-en-us-02-2":"welcome","extra-es-es-02-2":"welcome","extra-es-mx-02-2":"welcome","extra-en-us-02-3":"agree","extra-es-es-02-3":"agree","extra-es-mx-02-3":"clarify"};
export function reviewOptions(correct:CoreChunk,known:readonly CoreChunk[],variant:TargetLocale,ui:SupportLocale,modality:string,seed:string){
 const label=(c:CoreChunk)=>modality==="listening"?comprehensionCue(c,variant,ui):target(c,variant);
 const aliases=(c:CoreChunk)=>(variant.startsWith("es")?c.aliasesEs:c.aliasesEn).map(normalCue);
 const used=new Set([normalCue(label(correct))]),answerAliases=new Set(aliases(correct)),result=[correct];
 for(const c of stableChoices(known.filter(x=>x.id!==correct.id),seed+":alternatives")){
  const key=normalCue(label(c)),group=semanticGroups[correct.id];if(!key||used.has(key)||group&&semanticGroups[c.id]===group||aliases(c).some(a=>answerAliases.has(a)))continue;
  used.add(key);result.push(c);if(result.length===4)break;
 }
 return stableChoices(result,seed);
}
