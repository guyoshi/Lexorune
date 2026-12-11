// Production entry is deliberately disabled until a reviewed migration, HTTP,
// device and rollout gates are approved. Studio uses the same player with
// a local transport; no preview result is sent to learner storage.
import {useEffect,useMemo,useState} from "react";
import type {ReactNode} from "react";
import {GreetingRevisionFlow} from "./GreetingRevisionFlow";
import {greetingReleaseEnabled} from "./lib/worlds/island/greet-next";
import {createRevisionTransport,isCandidate} from "./lib/study/revision-player";
import type {TargetLocale} from "./lib/study/core";
import {supabase} from "./lib/supabase";
import type {Adventure} from "./lib/onboarding";
import type {LessonMinutes} from "./lib/review";
import {LessonReview} from "./LessonReview";
import {readDaily} from "./lib/daily-journey";
import {useActiveStudy} from "./lib/use-daily-journey";
import {useUi} from "./lib/i18n";

export function GreetingRevisionGate({adventure,minutes,onExit,onFinish,onFirstLesson,fallback,oralBetaAllowed=false}:{adventure:Adventure;minutes:LessonMinutes;onExit:()=>void;onFinish?:(passed:boolean)=>void;onFirstLesson?:()=>void;fallback:ReactNode;oralBetaAllowed?:boolean}){
 if(!greetingReleaseEnabled)return <>{fallback}</>;
 return <Pilot oralBetaAllowed={oralBetaAllowed} key={adventure.id+":"+adventure.target_locale} adventure={adventure} minutes={minutes} onExit={onExit} onFinish={onFinish} onFirstLesson={onFirstLesson} fallback={fallback}/>;
}
function Pilot({adventure,minutes,onExit,onFinish,onFirstLesson,fallback,oralBetaAllowed=false}:{adventure:Adventure;minutes:LessonMinutes;onExit:()=>void;onFinish?:(passed:boolean)=>void;onFirstLesson?:()=>void;fallback:ReactNode;oralBetaAllowed?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const transport=useMemo(()=>supabase?createRevisionTransport((name,args)=>supabase!.rpc(name,args),adventure.id,variant):null,[adventure.id,variant]);
 const [selected,setSelected]=useState<"loading"|"legacy"|"candidate"|"error">("loading"),[retry,setRetry]=useState(0),[reviewDone,setReviewDone]=useState(false),[active,setActive]=useState(false),[passed,setPassed]=useState(false);
 useEffect(()=>{let alive=true;setSelected("loading");if(!transport){setSelected("error");return;}void transport.status().then(s=>{if(alive)setSelected(s.enabled||s.runs.some(isCandidate)?"candidate":"legacy");}).catch(()=>{if(alive)setSelected("error");});return()=>{alive=false;};},[transport,retry]);
 useActiveStudy(adventure,selected==="candidate"&&active);
 if(selected==="legacy")return <>{fallback}</>;
 if(selected==="error"||!transport)return <section className="practice"><p role="alert">{l("Não conseguimos carregar a aula. Seu progresso está salvo.","We could not load the lesson. Your progress is saved.")}</p><button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Retry")}</button><button className="secondary" onClick={onExit}>{l("Voltar","Back")}</button></section>;
 if(selected==="loading")return <p role="status">{l("Preparando a aula…","Preparing the lesson…")}</p>;
 if(!reviewDone&&readDaily(adventure).review==="pending")return <LessonReview automatic adventure={adventure} minutes={minutes} onDone={()=>setReviewDone(true)} onExit={onExit}/>;
 return <GreetingRevisionFlow oralBetaAllowed={oralBetaAllowed} transport={transport} variant={variant} adventureId={adventure.id} onActive={setActive} onFirstLesson={onFirstLesson} onPass={()=>setPassed(true)} onExit={()=>onFinish?onFinish(passed):onExit()}/>;
}
