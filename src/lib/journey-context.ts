import {extraCatalogue} from "./expression-extras.ts";
import type {RoutePhase} from "./locale-route";
import type {DueApproval} from "./study-session";
import type {LessonEvent,LessonModality} from "./review";
import {earlyPhases,target} from "./early-island.ts";
import type {TargetLocale} from "./early-island";
const modalities:LessonModality[]=["writing","recognition","listening","speaking"];
const grammar=["conjugation","article","pronoun","word_order"] as const;
export function buildJourneyContext(locale:TargetLocale,route:RoutePhase[],approvals:DueApproval[],known:string[],events:LessonEvent[],dueCount:number){
 const latest=new Map<string,LessonEvent>();
 for(const e of [...events].sort((a,b)=>a.created_at.localeCompare(b.created_at)))if(modalities.includes(e.modality))latest.set(e.item_id+":"+e.modality,e);
 const learned=new Set(known),phases=[...earlyPhases.flatMap(p=>p.chunks.map(c=>({id:c.id,phrase:target(c,locale),phase:p.id}))),...extraCatalogue(locale).map(e=>({id:e.id,phrase:e.entry.phrase,phase:e.stageId,optional:true}))];
 const expressions=phases.filter(c=>learned.has(c.id)).map(c=>({...c,observations:Object.fromEntries(modalities.map(m=>[m,latest.get(c.id+":"+m)?.result??"not_observed"]))}));
 const errors=grammar.map(kind=>({kind,count:[...latest.values()].filter(e=>e.result==="incorrect"&&e.grammar_error===kind).length})).filter(x=>x.count>0);
 return {schema:"lexorune.journey.v1",target_locale:locale,curriculum_version:"0.1.0",world:"island",cefr_verified:null,phases:route.map(p=>({id:p.id,state:p.state,written_transfer:approvals.some(a=>a.phase_id===p.id&&!!a.transfer_at),written_retention:approvals.some(a=>a.phase_id===p.id&&!!a.retained_at)})),expressions,grammar_to_review:errors,due_review_count:dueCount,limitations:["Correct means observed in an exercise, not mastery.","Speaking observations are speech recognition only, not phonetic pronunciation assessment.","No verified CEFR level or independent oral proficiency is inferred."]};
}
export type JourneyContext=ReturnType<typeof buildJourneyContext>;
