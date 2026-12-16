// World 3 authored core (draft). All examples and assessment cues are original.
// Same row contract as the Village; the activity engine is shared.
import type {CoreChunk,EarlyPhase,EarlyActivity,TargetLocale,SupportLocale,StudyMode} from "./study/core.ts";
import {forestBanks} from "./worlds/forest/content.ts";
import {villageActivities} from "./village-study.ts";
const b=(pt:string,en:string)=>({pt,en});
const overrides:Partial<Record<TargetLocale,Record<string,string>>>={"en-US":{"f-iz-sound":"She watches the movie.","f-favourite":"My favorite sport is basketball."}};
const alternatives:Record<string,Partial<Record<"en"|"es",readonly string[]>>>={
 "f-half":{en:["It is half past seven","It's seven thirty","It is seven thirty"]},
 "f-quarter":{en:["It is a quarter to nine","It's eight forty-five","It is eight forty-five"]},
 "f-dont-night":{en:["I do not work at night"],es:["Yo no trabajo por la noche"]},
 "f-dont-like":{en:["I do not like football"]},"f-contraction":{en:["I do not like rain"]},
 "f3-no-milk":{en:["She does not drink milk"]},"f3-answer":{en:["Yes he does. No he doesn't","Yes, he does. No, he does not."]},
 "f-reading":{en:["I am reading a book right now"]},"f-wearing":{en:["She is wearing a red coat"]},
 "f-appointment":{en:["The appointment is at half past three","The appointment is at 3:30"]},
 "f-price-number":{en:["The ticket costs one hundred and twenty","The ticket costs one hundred twenty"]},
 "f-r-levanto":{es:["Yo me levanto a las siete"]},"f3-bus":{es:["Él toma el autobús"]}
};
export function forestStudyPhases(variant:TargetLocale):EarlyPhase[]{
 const es=variant.startsWith("es");
 return forestBanks.filter(p=>es?p.id!=="forest.pronunciation":p.id!=="forest.reflexive").map(p=>({id:p.id,title:b(...p.title),objective:b(...p.objective),chunks:p.rows.map(r=>{
  const [id,en,sp,pt,meaningEn]=r,model=overrides[variant]?.[id]??(es?sp:en);
  const aliases=[model,...(alternatives[id]?.[es?"es":"en"]??[])];
  return {id,en:es?en:model,es:es?model:sp,note:meaningEn,meaning:b(pt,meaningEn),context:b(r[5],r[6]),aliasesEn:es?[en]:aliases,aliasesEs:es?aliases:[sp]} satisfies CoreChunk;
 })}));
}
export const forestActivities=(phase:EarlyPhase,mode:StudyMode):EarlyActivity[]=>villageActivities(phase,mode);
export function forestAssessmentPrompt(phaseId:string,chunkId:string,mode:StudyMode,ui:SupportLocale){
 const r=forestBanks.find(p=>p.id===phaseId)?.rows.find(x=>x[0]===chunkId);
 if(!r)throw Error("missing forest assessment cue");
 return r[(mode==="practice"?5:mode==="transfer"?7:9)+(ui==="en-GB"?1:0)];
}
