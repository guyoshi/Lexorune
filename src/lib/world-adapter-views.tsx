// Component bindings for the world adapter registry: the stage scene each
// world declares and the structural routes (official Guardian, revised
// lessons) expressed through adapter data, so the study controller itself
// never branches on a world name.
import type {ReactNode} from "react";
import type {WorldAdapter} from "./world-adapters";
import type {Adventure} from "./onboarding";
import type {LessonMinutes} from "./review";
import {VillageStageScene} from "../VillageStageScene";
import {OfficialGuardian} from "../OfficialGuardian";
import {isGreetingOfficialLocale} from "./worlds/island/greet-next";
import {useUi} from "./i18n";
import {PageHeader} from "../PageHeader";
import {IslandRevisedLessons,revisedIslandLessons} from "../IslandRevisedLessons";

const stageScenes:Record<string,typeof VillageStageScene>={village:VillageStageScene};
export function WorldStageScene({adapter,phaseId,compact=false}:{adapter:WorldAdapter;phaseId:string;compact?:boolean}){
 const Scene=stageScenes[adapter.id];if(!Scene)return null;
 return <Scene phaseId={phaseId} compact={compact}/>;
}

export type WorldRouteProps={owner?:boolean;oralBetaAllowed?:boolean;adventure:Adventure;phaseId:string;minutes?:LessonMinutes;onExit:()=>void;onAdvance?:()=>void;onFinish?:(approvedNow:boolean)=>void;onReviewPhase?:(id:string)=>void;onFirstLesson?:()=>void};
// Renders the adapter's structural route for this phase, or the fallback
// (the generic phase study controller) when no route applies.
export function WorldRoute({adapter,props,fallback}:{adapter:WorldAdapter;props:WorldRouteProps;fallback:ReactNode}){
 const guardian=adapter.officialGuardian;
 if(guardian&&props.phaseId===guardian.phaseId&&guardian.locales.includes(props.adventure.target_locale))
  return <OfficialGuardian {...(guardian.world?{world:guardian.world as "forest"|"village"}:{})} adventure={props.adventure} onExit={props.onExit} onRescue={props.onAdvance??props.onExit} onReviewPhase={props.onReviewPhase}/>;
 // ES-MX is frozen: the official Cumprimentos route does not serve it, and
 // the retired legacy route is not a fallback. Data/progress are preserved.
 if(props.phaseId==="island.greet"&&!isGreetingOfficialLocale(props.adventure.target_locale as never))
  return <GreetingFrozenLocale onExit={props.onExit}/>;
 return adapter.revisedLessonsLocales&&adapter.revisedLessonsLocales.includes(props.adventure.target_locale)&&revisedIslandLessons(props.phaseId).length>0
  ?<IslandRevisedLessons expandedPilot={props.owner===true} adventure={props.adventure} phase={props.phaseId} onAdvance={props.onAdvance} onExit={props.onExit} onFirstLesson={props.onFirstLesson} minutes={props.minutes??props.adventure.daily_minutes} oralBetaAllowed={props.oralBetaAllowed}/>
  :fallback;
}

function GreetingFrozenLocale({onExit}:{onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 return <section className="practice"><PageHeader title={l("Cumprimentos","Greetings")} onBack={onExit}/><p role="status">{l("Esta variante está em preparação e ainda não está disponível para estudar. O seu progresso está guardado.","This variety is still in preparation and is not available to study yet. Your progress is saved.")}</p><button onClick={onExit}>{l("Voltar","Back")}</button></section>;
}
