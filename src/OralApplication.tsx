import {lessonOralBetaTask} from "./lib/lesson-oral-beta";
import {useEffect,useState} from "react";
import {NativeLessonAid} from "./NativeLessonAid";
import {PronunciationPractice} from "./PronunciationPractice";
import {RuneCompanion} from "./RuneCompanion";
import {useUi} from "./lib/i18n";
import {oralApplication} from "./lib/oral-application";
import {ApplicationScene} from "./ApplicationScene";
import {useActiveStudy} from "./lib/use-daily-journey";
import {syncDaily} from "./lib/journey-sync";
import type {Adventure} from "./lib/onboarding";
import type {TargetLocale} from "./lib/early-island";
export function OralApplication({adventure,phase,known,guided=false,owner=false,oralBetaAllowed=false}:{adventure:Adventure;phase:string;known:readonly string[];guided?:boolean;owner?:boolean;oralBetaAllowed?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale,[open,setOpen]=useState(false);
 const mission=oralApplication(phase,variant,new Set(known));
 useActiveStudy(adventure,(guided||open)&&!!mission);
 useEffect(()=>()=>{void syncDaily(adventure).catch(()=>{});},[adventure.id,adventure.target_locale]);
 if(!mission)return null;
 if(guided)return <section className="oral-application"><RuneCompanion say={mission.prompt[locale==="en-GB"?1:0]}/><ApplicationScene id={mission.sceneId}/><PronunciationPractice independent key={phase+":"+variant} phrase={mission.phrase} variant={variant} itemId={mission.chunks[0]} oralBetaTask={lessonOralBetaTask(phase,mission.chunks,variant,oralBetaAllowed)}/>{owner&&<NativeLessonAid adventure={adventure} phaseId={phase} kind="oral_feedback" prompt={mission.prompt[locale==="en-GB"?1:0]}/>}</section>;
 return <section className="oral-application"><RuneCompanion say={mission.prompt[locale==="en-GB"?1:0]}/><details open={open} onToggle={e=>setOpen(e.currentTarget.open)}><summary>{l("Aplicar na vida real · falar","Use it in real life · speak")}</summary>{open&&<><ApplicationScene id={mission.sceneId}/><PronunciationPractice independent key={phase+":"+variant} phrase={mission.phrase} variant={variant} itemId={mission.chunks[0]} oralBetaTask={lessonOralBetaTask(phase,mission.chunks,variant,oralBetaAllowed)}/>{owner&&<NativeLessonAid adventure={adventure} phaseId={phase} kind="oral_feedback" prompt={mission.prompt[locale==="en-GB"?1:0]}/>}</>}</details></section>;
}
