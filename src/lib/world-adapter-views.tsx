// Component bindings for the world adapter registry: the stage scene each
// world declares and the structural routes (official Guardian, greeting gate,
// revised lessons) expressed through adapter data, so the study controller
// itself never branches on a world name.
import type {ReactNode} from "react";
import type {WorldAdapter} from "./world-adapters";
import type {Adventure} from "./onboarding";
import type {LessonMinutes} from "./review";
import {VillageStageScene} from "../VillageStageScene";
import {OfficialGuardian} from "../OfficialGuardian";
import {GreetingRevisionGate} from "../GreetingRevisionGate";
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
 const legacy=adapter.greetingGatePhase&&props.phaseId===adapter.greetingGatePhase
  ?<GreetingRevisionGate oralBetaAllowed={props.oralBetaAllowed} adventure={props.adventure} minutes={props.minutes??props.adventure.daily_minutes} onExit={props.onExit} onFinish={props.onFinish} onFirstLesson={props.onFirstLesson} fallback={fallback}/>
  :fallback;
 return adapter.revisedLessonsLocales&&adapter.revisedLessonsLocales.includes(props.adventure.target_locale)&&revisedIslandLessons(props.phaseId).length>0
  ?<IslandRevisedLessons expandedPilot={props.owner===true} adventure={props.adventure} phase={props.phaseId} onAdvance={props.onAdvance} onExit={props.onExit} onFirstLesson={props.onFirstLesson} minutes={props.minutes??props.adventure.daily_minutes} oralBetaAllowed={props.oralBetaAllowed}/>
  :legacy;
}
