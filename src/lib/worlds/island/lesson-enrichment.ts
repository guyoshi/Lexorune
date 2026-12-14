import {contextualListening,contextualTaskData} from "./contextual-listening.ts";
import type {TargetLocale} from "../../study/core.ts";
import {dialogueChunk,taughtDialogueIds} from "./reference-dialogues.ts";
import {microTask} from "../../exercise-micro-tasks.ts";
import type {MicroTaskId} from "../../exercise-micro-tasks.ts";
const baseEnrichment=[
 {lessonId:"island.need.1",id:"chunk-transformation",required:["need-water","map"]},
 {lessonId:"island.need.2",id:"cumulative-recall",required:["excuse"]},
 {lessonId:"island.location.2",id:"listen-act",required:["straight","left"]},
 {lessonId:"island.location.2",id:"read-act",required:["straight","right"]},
 {lessonId:"island.help.1",id:"retell-experience",required:["lost","need-help"]}
] as const;
export type EnrichmentId=typeof baseEnrichment[number]["id"]|"contextual-listen-identify";
export const lessonEnrichment:readonly {lessonId:string;id:EnrichmentId;required:readonly string[]}[]=[...baseEnrichment,...Object.entries(contextualListening).map(([lessonId,required])=>({lessonId,id:"contextual-listen-identify" as const,required}))];
export function enrichmentsFor(lessonId:string,variant:TargetLocale,known?:ReadonlySet<string>){
 const taught=taughtDialogueIds(lessonId,variant);
 return lessonEnrichment.filter(x=>x.lessonId===lessonId&&(x.id!=="contextual-listen-identify"||!!contextualTaskData(lessonId,variant,known))&&x.required.every(id=>taught.has(dialogueChunk(id,variant).id)&&(!known||known.has(dialogueChunk(id,variant).id))));
}
export function enrichmentTask(id:Exclude<EnrichmentId,"retell-experience">,variant:TargetLocale,lessonId?:string){return microTask(id as MicroTaskId,variant,lessonId);}
export function dialogueExerciseId(lessonId:string){return lessonId==="island.need.3"?"information-gap":lessonId==="island.repair.1"?"repair-conversation":"situational-conversation";}
