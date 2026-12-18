import {lessonOralBetaTask} from "./lib/lesson-oral-beta";
import {useEffect,useState} from "react";
import {NativeLessonAid} from "./NativeLessonAid";
import {StandardLessonTemplate} from "./StandardLessonTemplate";
import {useSilent} from "./SilentMode";
import {useUi} from "./lib/i18n";
import {oralApplication} from "./lib/oral-application";
import {ApplicationScene} from "./ApplicationScene";
import {useActiveStudy} from "./lib/use-daily-journey";
import {syncDaily} from "./lib/journey-sync";
import type {Adventure} from "./lib/onboarding";
import type {TargetLocale} from "./lib/early-island";
export function OralApplication({adventure,phase,known,guided=false,owner=false,oralBetaAllowed=false,onDone}:{onDone?:()=>void;adventure:Adventure;phase:string;known:readonly string[];guided?:boolean;owner?:boolean;oralBetaAllowed?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale,[open,setOpen]=useState(false),[recordingReady,setRecordingReady]=useState(false),silent=useSilent(adventure);
 const mission=oralApplication(phase,variant,new Set(known));
 useActiveStudy(adventure,(guided||open)&&!!mission);
 useEffect(()=>()=>{void syncDaily(adventure).catch(()=>{});},[adventure.id,adventure.target_locale]);
 if(!mission)return null;
 const done=()=>{setOpen(false);setRecordingReady(false);onDone?.();};
 const render=<><StandardLessonTemplate kind="repeat" mode="transfer" speechContext="guided-application" key={phase+":"+variant} variant={variant} itemId={mission.chunks[0]} stepKey={phase+":"+variant} phrase={mission.phrase} prompt={<><ApplicationScene id={mission.sceneId}/><p>{mission.prompt[locale==="en-GB"?1:0]}</p></>} answer="" audio="idle" silent={silent} recordingReady={recordingReady} oralBetaTask={lessonOralBetaTask(phase,mission.chunks,variant,oralBetaAllowed)} onPlay={()=>{}} onStop={()=>{}} onText={()=>{}} onAnswer={()=>{}} onRecordingReady={setRecordingReady} onSubmit={value=>{if(value==="skip"||recordingReady&&!silent)done();}} onContinue={done}/>{owner&&<NativeLessonAid adventure={adventure} phaseId={phase} kind="oral_feedback" prompt={mission.prompt[locale==="en-GB"?1:0]}/>}</>;
 if(guided)return <section className="oral-application">{render}</section>;
 return <section className="oral-application"><details open={open} onToggle={e=>setOpen(e.currentTarget.open)}><summary>{l("Aplicar na vida real · falar","Use it in real life · speak")}</summary>{open&&render}</details></section>;
}
