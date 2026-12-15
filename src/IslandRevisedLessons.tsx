import {planPhaseLessons} from "./lib/adaptive-lesson-plan";
import {loadLessonHistory} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {useExchangePreferences} from "./ExchangePreferences";
import {useEffect,useMemo,useState} from "react";
import {OfficialPhaseChallenge,phaseBetaCall} from "./OfficialPhaseChallenge";
import type {Adventure} from "./lib/onboarding";
import type {TargetLocale} from "./lib/study/core";
import {support} from "./lib/study/core";
import {islandReferenceLessons} from "./lib/worlds/island/reference-lessons";
import {earlyPhases} from "./lib/early-island";
import {createRevisedIslandTransport,revisedOverview} from "./lib/study/revised-island-transport";
import type {RevisedLessonSummary} from "./lib/study/revised-island-transport";
import {GreetingRevisionFlow} from "./GreetingRevisionFlow";
import {useUi} from "./lib/i18n";
import {useActiveStudy} from "./lib/use-daily-journey";
import {readDaily} from "./lib/daily-journey";
import {LessonReview} from "./LessonReview";
import type {LessonMinutes} from "./lib/review";
import {PageHeader} from "./PageHeader";
import {RuneIcon} from "./RuneIcon";
import {supabase} from "./lib/supabase";
import {officialStageAction} from "./lib/study/official-stage-action";
import type {OfficialStageProgress} from "./lib/study/official-stage-action";
export function revisedIslandLessons(phase:string){return phase==="island.greet"?[{id:phase,title:{pt:"Cumprimentos",en:"Greetings"}}]:islandReferenceLessons.filter(l=>l.phase===phase);}
export function IslandRevisedLessons({adventure,phase,onExit,onAdvance,onFirstLesson,minutes,oralBetaAllowed=false}:{adventure:Adventure;phase:string;onExit:()=>void;onAdvance?:()=>void;onFirstLesson?:()=>void;minutes:LessonMinutes;oralBetaAllowed?:boolean}){
 const context=useExchangePreferences(adventure),personal=context.ready&&!context.error&&!context.memoryError&&context.prefs.personalisation_consent;
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const lessons=revisedIslandLessons(phase),scope=useMemo(()=>({adventure:adventure.id,locale:variant}),[adventure.id,variant]);
 const [selected,setSelected]=useState<string|null>(null),[officialOpen,setOfficialOpen]=useState(false),[overview,setOverview]=useState<RevisedLessonSummary[]|null>(null),[failed,setFailed]=useState(false),[reload,setReload]=useState(0),[active,setActive]=useState(false),[reviewDone,setReviewDone]=useState(()=>readDaily(adventure).review!=="pending");
 const [history,setHistory]=useState<ReviewHistory|null>(null);
 const [official,setOfficial]=useState<OfficialStageProgress|null>(null);
 const transport=useMemo(()=>selected?createRevisedIslandTransport(scope,selected):null,[scope,selected]);
 useActiveStudy(adventure,!!selected&&!officialOpen&&active&&reviewDone);
 useEffect(()=>{if(selected||officialOpen)return;let alive=true;setFailed(false);setOverview(null);setOfficial(null);setHistory(null);
  if(lessons.length>1)void loadLessonHistory(adventure).then(h=>{if(alive&&!h.revisedHistoryUnavailable)setHistory(h);}).catch(()=>{});
  void revisedOverview(scope,phase).then(x=>{if(alive)setOverview(x);}).catch(()=>{if(alive)setFailed(true);});
  void (async()=>{try{if(!supabase)throw Error("offline");
   const [approval,runs]=await Promise.all([
    supabase.from("locale_phase_approvals").select("transfer_at,retained_at").eq("adventure_id",scope.adventure).eq("target_locale",scope.locale).eq("route_version","0.1.0").eq("phase_id",phase).maybeSingle(),
    phaseBetaCall(scope.adventure,phase,{action:"status"}).catch(()=>null)
   ]);if(approval.error)throw Error("history");
   if(alive)setOfficial({approval:approval.data,legacyPracticed:false,openTransfer:runs?.state==="task"&&runs.mode==="transfer",openRetention:runs?.state==="task"&&runs.mode==="retention"});
  }catch{if(alive)setFailed(true);}})();
  return()=>{alive=false;};
 },[scope,phase,selected,officialOpen,reload]);
 if(officialOpen)return <OfficialPhaseChallenge adventure={adventure} phase={phase} onExit={()=>{setOfficialOpen(false);setActive(false);}} onAdvance={onAdvance??onExit}/>;
 if(selected&&transport){
  if(!reviewDone)return <LessonReview automatic adventure={adventure} minutes={minutes} onDone={()=>setReviewDone(true)} onExit={()=>{setSelected(null);setActive(false);}}/>;
  return <GreetingRevisionFlow key={selected} learnerPractice goalContext={{goal:adventure.goal,detail:adventure.goal_detail,interest:personal?context.prefs.interest:null,interestDetail:personal?context.prefs.interest_detail:null}}  referenceId={selected==="island.greet"?undefined:selected} transport={transport} variant={variant} adventureId={adventure.id} oralBetaAllowed={oralBetaAllowed} onFirstLesson={onFirstLesson} onActive={setActive} onExit={()=>{setSelected(null);setActive(false);}}/>;
 }
 const ready=!!overview&&lessons.length>0&&lessons.every(x=>overview.some(p=>p.id===x.id&&p.practiced));
 const action=officialStageAction(ready,official);
 const recommended=overview&&history?planPhaseLessons(phase,variant,lessons.map(x=>x.id),overview,history.known,history.events,{goal:adventure.goal,detail:adventure.goal_detail,interest:personal?context.prefs.interest:null,interestDetail:personal?context.prefs.interest_detail:null},Date.now())[0]?.id:undefined;
 const ordered= recommended?[...lessons].sort((a,b)=>Number(b.id===recommended)-Number(a.id===recommended)):lessons;
 const title=earlyPhases.find(x=>x.id===phase)?.title;
 return <section className="practice revised-island-lessons"><PageHeader title={title?support(title,locale):l("Aulas","Lessons")} onBack={onExit}/><p className="hint">{l("Aprenda com as novas aulas. Seu progresso anterior continua salvo.","Learn with the new lessons. Your previous progress is preserved.")}</p>
 {ordered.map(lesson=>{const p=overview?.find(x=>x.id===lesson.id);return <button key={lesson.id} className={lesson.id===recommended?"":"secondary"} onClick={()=>setSelected(lesson.id)}><RuneIcon name={p?.retained?"check":p?.started?"play":"book"}/> {lessons.findIndex(x=>x.id===lesson.id)+1}. {support(lesson.title,locale)}{lesson.id===recommended?" · "+l("Sugerida","Suggested"):""}{p?.retained?" ✓":p?.transfer?" · "+l("Revisão","Review"):p?.practiced?" · "+l("Continuar","Continue"):""}</button>;})}
 {failed&&<><p role="status">{l("Não conseguimos carregar o histórico. Recarregue ou abra uma aula.","Could not load history. Reload or open a lesson.")}</p><button className="text-button" onClick={()=>setReload(x=>x+1)}>{l("Recarregar","Reload")}</button></>}
 {action&&<button onClick={()=>{setActive(false);if(action==="passed"){(onAdvance??onExit)();return;}setOfficialOpen(true);}}>{action==="resume"?l("Retomar desafio oficial","Resume official challenge"):action==="review"?l("Revisão oficial da fase","Official stage review"):action==="passed"?l("Fase aprovada · continuar","Stage passed · continue"):l("Desafio oficial da fase","Official stage challenge")}</button>}
 <details><summary>{l("Progresso da fase","Stage progress")}</summary><p className="hint">{l("Conclua as aulas e faça um único desafio multimodal. A revisão de 24 horas e o progresso anterior continuam válidos.","Complete the lessons and take one multimodal challenge. The 24-hour review and previous progress remain valid.")}</p></details>
 </section>;
}
