import type {TargetLocale} from "../../study/core.ts";
import {dialogueChunk,taughtDialogueIds} from "./reference-dialogues.ts";
import {microTask} from "../../exercise-micro-tasks.ts";
import type {MicroTaskId} from "../../exercise-micro-tasks.ts";
export const lessonEnrichment=[
 {lessonId:"island.need.1",id:"chunk-transformation",required:["need-water","map"]},
 {lessonId:"island.need.2",id:"cumulative-recall",required:["excuse"]},
 {lessonId:"island.location.2",id:"listen-act",required:["straight","left"]},
 {lessonId:"island.location.2",id:"read-act",required:["straight","right"]},
 {lessonId:"island.help.1",id:"retell-experience",required:["lost","need-help"]}
] as const;
export type EnrichmentId=typeof lessonEnrichment[number]["id"];
export function enrichmentsFor(lessonId:string,variant:TargetLocale,known?:ReadonlySet<string>){
 const taught=taughtDialogueIds(lessonId,variant);
 return lessonEnrichment.filter(x=>x.lessonId===lessonId&&x.required.every(id=>taught.has(dialogueChunk(id,variant).id)&&(!known||known.has(dialogueChunk(id,variant).id))));
}
export function enrichmentTask(id:Exclude<EnrichmentId,"retell-experience">,variant:TargetLocale){return microTask(id as MicroTaskId,variant);}
export function dialogueExerciseId(lessonId:string){return lessonId==="island.need.3"?"information-gap":lessonId==="island.repair.1"?"repair-conversation":"situational-conversation";}
