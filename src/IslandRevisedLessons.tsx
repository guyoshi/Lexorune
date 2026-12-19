import {LexoLoading} from "./LexoTransition";
import {planPhaseLessons} from "./lib/adaptive-lesson-plan";
import {loadLessonHistory} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {useExchangePreferences} from "./ExchangePreferences";
import {useEffect,useMemo,useState} from "react";
import {PhaseChallengeCard,PhaseLessonCount} from "./StageFlow";
import {OfficialPhaseChallenge,phaseBetaCall} from "./OfficialPhaseChallenge";
import type {Adventure} from "./lib/onboarding";
import type {TargetLocale} from "./lib/study/core";
import {support} from "./lib/study/core";
import {ApplicationScene} from "./ApplicationScene";
import {islandReferenceLessons} from "./lib/worlds/island/reference-lessons";
import {earlyPhases} from "./lib/early-island";
import {createRevisedIslandTransport,revisedOverviewWithSchedule} from "./lib/study/revised-island-transport";
import type {RevisedLessonSummary,RevisedSchedule} from "./lib/study/revised-island-transport";
import {ReferenceLessonFlow} from "./ReferenceLessonFlow";
import {useUi} from "./lib/i18n";
import {useActiveStudy} from "./lib/use-daily-journey";
import {guidedCompletionAt} from "./lib/phase-steps";
import {SituationalContextCue} from "./SituationalContextCue";
import type {LessonMinutes} from "./lib/review";
import {PageHeader} from "./PageHeader";
import {RuneIcon} from "./RuneIcon";
import {supabase} from "./lib/supabase";
import {officialStageAction} from "./lib/study/official-stage-action";
import type {OfficialStageProgress} from "./lib/study/official-stage-action";
export function revisedIslandLessons(phase:string){return phase==="island.greet"?[{id:phase,title:{pt:"Cumprimentos",en:"Greetings"}}]:islandReferenceLessons.filter(l=>l.phase===phase);}
export function IslandRevisedLessons({adventure,phase,onExit,onAdvance,oralBetaAllowed=false,expandedPilot=false}:{adventure:Adventure;phase:string;onExit:()=>void;onAdvance?:()=>void;onFirstLesson?:()=>void;minutes:LessonMinutes;oralBetaAllowed?:boolean;expandedPilot?:boolean}){
 const context=useExchangePreferences(adventure),personal=context.ready&&!context.error&&!context.memoryError&&context.prefs.personalisation_consent;
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const lessons=revisedIslandLessons(phase),scope=useMemo(()=>({adventure:adventure.id,locale:variant}),[adventure.id,variant]);
 const [selected,setSelected]=useState<string|null>(null),[officialOpen,setOfficialOpen]=useState(false),[overview,setOverview]=useState<RevisedLessonSummary[]|null>(null),[failed,setFailed]=useState(false),[reload,setReload]=useState(0),[active,setActive]=useState(false);
 const [schedule,setSchedule]=useState<RevisedSchedule|null>(null);
 const [history,setHistory]=useState<ReviewHistory|null>(null);
 const [official,setOfficial]=useState<OfficialStageProgress|null>(null);
 const [retryAfter,setRetryAfter]=useState(false),[retryNow,setRetryNow]=useState(false);
 const transport=useMemo(()=>selected?createRevisedIslandTransport(scope,selected):null,[scope,selected]);
 useActiveStudy(adventure,!!selected&&!officialOpen&&active);
 useEffect(()=>{if(selected||officialOpen)return;let alive=true;setFailed(false);setOverview(null);setOfficial(null);setHistory(null);setSchedule(null);
  if(lessons.length>1)void loadLessonHistory(adventure).then(h=>{if(alive&&!h.revisedHistoryUnavailable)setHistory(h);}).catch(()=>{});
  void revisedOverviewWithSchedule(scope,phase).then(x=>{if(alive){setOverview(x.lessons);setSchedule(x.schedule);}}).catch(()=>{if(alive)setFailed(true);});
  void (async()=>{try{if(!supabase)throw Error("offline");
   const [approval,runs]=await Promise.all([
    supabase.from("locale_phase_approvals").select("transfer_at,retained_at").eq("adventure_id",scope.adventure).eq("target_locale",scope.locale).eq("route_version","0.1.0").eq("phase_id",phase).maybeSingle(),
    phaseBetaCall(scope.adventure,phase,{action:"status"}).catch(()=>null)
   ]);if(approval.error)throw Error("history");
   if(alive)setOfficial({approval:approval.data,legacyPracticed:false,openTransfer:runs?.state==="task"&&runs.mode==="transfer",openRetention:runs?.state==="task"&&runs.mode==="retention"});
  }catch{if(alive)setFailed(true);}})();
  return()=>{alive=false;};
 },[scope,phase,selected,officialOpen,reload]);
 if(officialOpen)return <OfficialPhaseChallenge adventure={adventure} phase={phase} onExit={()=>{setOfficialOpen(false);setRetryNow(false);setActive(false);}} onAdvance={onAdvance??onExit} autoRetry={retryNow} onReinforce={id=>{setOfficialOpen(false);if(lessons.some(x=>x.id===id)){setRetryAfter(true);setSelected(id);}else setActive(false);}}/>;
 if(selected&&transport){
  return <ReferenceLessonFlow key={selected} expandedPilot={expandedPilot} learnerPractice autoStartPractice goalContext={{goal:adventure.goal,detail:adventure.goal_detail,interest:personal?context.prefs.interest:null,interestDetail:personal?context.prefs.interest_detail:null}}  referenceId={selected==="island.greet"?undefined:selected} transport={transport} variant={variant} adventureId={adventure.id} oralBetaAllowed={oralBetaAllowed} onActive={setActive} onExit={()=>{setSelected(null);if(retryAfter){setRetryAfter(false);setRetryNow(true);setOfficialOpen(true);}else setActive(false);}}/>;
 }
 const fullyDone=(id:string)=>!!overview?.find(p=>p.id===id)?.practiceCompletions?.some(p=>guidedCompletionAt(scope.adventure,variant,id,p));
 const ready=!!overview&&lessons.length>0&&lessons.every(x=>fullyDone(x.id));
 const action=officialStageAction(ready,official);
 // Finish an interrupted guided sequence first; no additional evidence is granted.
 const guidedPending=lessons.find(x=>overview?.find(p=>p.id===x.id)?.practiced&&!fullyDone(x.id))?.id;
 const localPlan=overview&&history?planPhaseLessons(phase,variant,lessons.map(x=>x.id),overview,history.known,history.events,{goal:adventure.goal,detail:adventure.goal_detail,interest:personal?context.prefs.interest:null,interestDetail:personal?context.prefs.interest_detail:null},Date.now()):[];
 const recommended=guidedPending??(schedule?localPlan.find(p=>schedule.eligible.includes(p.id))?.id??schedule.recommended??undefined:localPlan[0]?.id);
 // Older servers and incomplete history preserve the authored order, not a new gate.
 const ordered= recommended?[...lessons].sort((a,b)=>Number(b.id===recommended)-Number(a.id===recommended)):lessons;
 const nextLessonId=ordered.find(x=>!fullyDone(x.id))?.id;
 const phaseInfo=earlyPhases.find(x=>x.id===phase);
 const completedCount=overview?lessons.filter(x=>fullyDone(x.id)).length:null;
 const approved=action==="passed"||action==="review";
 const openChallenge=()=>{if(action!=="challenge"&&action!=="resume")return;setActive(false);setRetryNow(false);setOfficialOpen(true);};
 return <section className="practice revised-island-lessons">
 <PageHeader title={phaseInfo?support(phaseInfo.title,locale):l("Aulas","Lessons")} onBack={onExit}/>
 {phaseInfo&&<p className="phase-objective">{support(phaseInfo.objective,locale)}</p>}
 <PhaseLessonCount total={lessons.length} completed={completedCount}/>
 {!overview&&!failed&&<LexoLoading/>}
 {overview&&lessons.map((lesson,index)=>{
 const p=overview.find(x=>x.id===lesson.id),done=fullyDone(lesson.id),ref=islandReferenceLessons.find(x=>x.id===lesson.id);
 const objective=ref?support(ref.objective,locale):l("Cumprimente e despeça-se em diferentes momentos do dia.","Greet and say goodbye at different times of day.");
 const locked=!done&&lesson.id!==nextLessonId;
 return <article className={"lesson-entry-card"+(done?" lesson-entry-done":locked?" lesson-entry-locked":"")} key={lesson.id}>
 <span className="lesson-entry-number">{l("Aula "+(index+1),"Lesson "+(index+1))}</span>
 <h3>{support(lesson.title,locale)}</h3>
 <p>{objective}</p>
 {!locked&&!done&&<>{ref?<ApplicationScene id={ref.scenes[0]} compact/>:<SituationalContextCue cue={{scene:"cafe",hour:"08:00",action:"arrive"}}/>}<button className="lesson-entry-action" onClick={()=>setSelected(lesson.id)}><RuneIcon name={p?.started||p?.practiced?"play":"book"}/> {p?.started||p?.practiced?l("Continuar aula","Resume lesson"):l("Iniciar aula","Start lesson")}</button></>}
 {locked&&<p className="lesson-entry-complete"><RuneIcon name="lock"/> {l("Conclua a aula disponível","Finish the available lesson")}</p>}
 {done&&<p className="lesson-entry-complete"><RuneIcon name="check"/> {l("Aula concluída","Lesson complete")}</p>}
 </article>;})}
 {failed&&<><p role="status">{l("Não conseguimos carregar o histórico.","Could not load history.")}</p><button className="text-button" onClick={()=>setReload(x=>x+1)}>{l("Recarregar","Reload")}</button></>}
 <PhaseChallengeCard label={l("Desafio oficial da fase","Official stage challenge")} locked={!action} passed={approved} resume={action==="resume"} loading={!failed&&(!official||!overview)} onChallenge={openChallenge} onContinue={approved?onAdvance??onExit:undefined}/>
 {action==="review"&&<button className="secondary" onClick={()=>{setActive(false);setRetryNow(false);setOfficialOpen(true);}}>{l("Revisão oficial da fase","Official stage review")}</button>}
 </section>;
}
