import {useBackLayer} from "./lib/use-back-history";
import {useLearnerName} from "./LearnerVoice";
import {addressLearner} from "./lib/learner-voice";
import {useEffect,useRef} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {RuneCompanion} from "./RuneCompanion";
import {playSfxOnce} from "./lib/sfx";
import {activeDailySeconds,dailyKey} from "./lib/daily-journey";
import type {DailyState,JourneyScope} from "./lib/daily-journey";
export function DailyGoal({adventure,state,onContinue,onStop}:{adventure:JourneyScope;state:DailyState;onContinue:()=>void;onStop:()=>void}){
 const learner=useLearnerName();
 const ref=useRef<HTMLDialogElement>(null),{locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();playSfxOnce("dailyGoal",dailyKey(adventure));return()=>{if(el?.open)el.close();};},[adventure.id,adventure.target_locale]);
 useBackLayer(1,()=>{onStop();return true;},100);
 return <dialog ref={ref} className="daily-goal-dialog" aria-labelledby="daily-goal-title" onCancel={e=>{e.preventDefault();onStop();}}><div className="daily-goal-medal"><RuneIcon name="check"/></div><h2 id="daily-goal-title">{addressLearner(state.quickDone?l("Missão rápida concluída!","Quick mission complete!"):l("Tempo de estudo atingido!","Study time reached!"),learner)}</h2><RuneCompanion><p>{state.quickDone?l("Missão rápida concluída!","Quick mission complete!"):l("Você alcançou sua meta de estudo.","You've reached your study goal.")}</p><small>{Math.floor(activeDailySeconds(state)/60)} {l("min ativos registrados neste dispositivo","active min recorded on this device")}</small></RuneCompanion><button autoFocus onClick={onContinue}>{l("Continuar aventura","Continue adventure")}</button><button className="text-button" onClick={onStop}>{l("Encerrar por hoje","Finish for today")}</button></dialog>;
}
