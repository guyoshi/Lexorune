import {useState} from "react";
import {OverheardDialogue} from "./OverheardDialogue";
import {overheardForLesson} from "./lib/worlds/island/overheard-dialogues";
import {taughtDialogueIds} from "./lib/worlds/island/reference-dialogues";
import {ExerciseMicroTask} from "./ExerciseMicroTask";
import {RetellExercise} from "./RetellExercise";
import {enrichmentsFor} from "./lib/worlds/island/lesson-enrichment";
import {useUi} from "./lib/i18n";
import type {TargetLocale} from "./lib/study/core";
// One optional application at a time; no extra grade, gate, receipt or FSRS write.
export function LessonEnrichment({lessonId,variant,known,onDone}:{lessonId:string;variant:TargetLocale;known?:ReadonlySet<string>;onDone:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[index,setIndex]=useState(0);
 const tasks=enrichmentsFor(lessonId,variant,known),task=tasks[index],repertoire=known??taughtDialogueIds(lessonId,variant),conversation=overheardForLesson(lessonId,variant,repertoire).length>0;
 function advance(){if(index+1>=tasks.length+(conversation?1:0))onDone();else setIndex(i=>i+1);}
 if(!task&&conversation&&index===tasks.length)return <section data-exercise-template="overheard-dialogue"><h2>{l("O que você entendeu?","What did you understand?")}</h2><OverheardDialogue variant={variant} lessonId={lessonId} known={repertoire} onDone={onDone}/><button type="button" className="text-button" onClick={onDone}>{l("Pular reforço opcional","Skip optional practice")}</button></section>;
 if(!task)return <button onClick={onDone}>{l("Continuar","Continue")}</button>;
 return <section data-exercise-template={task.id}><h2>{l("Experimente em outra situação","Try another situation")}</h2>{task.id==="retell-experience"?<RetellExercise key={task.id} variant={variant} onDone={advance}/>:<ExerciseMicroTask key={task.id} id={task.id} variant={variant} lessonId={lessonId} onDone={advance}/>}<button type="button" className="text-button" onClick={onDone}>{l("Pular reforço opcional","Skip optional practice")}</button></section>;
}
