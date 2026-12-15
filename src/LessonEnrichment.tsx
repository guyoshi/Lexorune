import {ExpandedExercise} from "./ExpandedExercise";
import {expandedTasks,eligibleExpandedTasks} from "./lib/expanded-exercises";
import {useState} from "react";
import {ExerciseMicroTask} from "./ExerciseMicroTask";
import {RetellExercise} from "./RetellExercise";
import {enrichmentsFor} from "./lib/worlds/island/lesson-enrichment";
import {useUi} from "./lib/i18n";
import type {TargetLocale} from "./lib/study/core";
// One optional application at a time; no extra grade, gate, receipt or FSRS write.
export function LessonEnrichment({lessonId,variant,known,onDone,expandedPreview=false,pilot=false,silent=false}:{lessonId:string;variant:TargetLocale;known?:ReadonlySet<string>;onDone:()=>void;expandedPreview?:boolean;pilot?:boolean;silent?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[index,setIndex]=useState(0);
 const candidate=expandedPreview?expandedTasks(lessonId,variant,known).find(t=>!silent||t.mode!=="oral"):known?eligibleExpandedTasks(lessonId,variant,known,{pilot,silent})[0]:undefined;
 const tasks=enrichmentsFor(lessonId,variant,known),task=tasks[index];
 function advance(){if(index+1>=tasks.length)onDone();else setIndex(i=>i+1);}
 if(candidate)return <section data-exercise-template={candidate.model}><ExpandedExercise key={candidate.id} task={candidate} variant={variant} lessonId={lessonId} onDone={onDone}/><button type="button" className="text-button" onClick={onDone}>{l("Pular reforço opcional","Skip optional practice")}</button></section>;
 if(!task)return <button onClick={onDone}>{l("Continuar","Continue")}</button>;
 return <section data-exercise-template={task.id}><h2>{l("Experimente em outra situação","Try another situation")}</h2>{task.id==="retell-experience"?<RetellExercise key={task.id} variant={variant} onDone={advance}/>:<ExerciseMicroTask key={task.id} id={task.id} variant={variant} lessonId={lessonId} onDone={advance}/>}<button type="button" className="text-button" onClick={onDone}>{l("Pular reforço opcional","Skip optional practice")}</button></section>;
}
