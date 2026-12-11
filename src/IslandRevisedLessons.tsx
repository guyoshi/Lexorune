import {useEffect,useMemo,useState} from "react";
import type {ReactNode} from "react";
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
export function revisedIslandLessons(phase:string){return phase==="island.greet"?[{id:phase,title:{pt:"Cumprimentos",en:"Greetings"}}]:islandReferenceLessons.filter(l=>l.phase===phase);}
export function IslandRevisedLessons({adventure,phase,legacy,onExit,onFirstLesson,minutes,oralBetaAllowed=false}:{adventure:Adventure;phase:string;legacy:ReactNode;onExit:()=>void;onFirstLesson?:()=>void;minutes:LessonMinutes;oralBetaAllowed?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const lessons=revisedIslandLessons(phase),scope=useMemo(()=>({adventure:adventure.id,locale:variant}),[adventure.id,variant]);
 const [selected,setSelected]=useState<string|null>(null),[old,setOld]=useState(false),[overview,setOverview]=useState<RevisedLessonSummary[]|null>(null),[failed,setFailed]=useState(false),[reload,setReload]=useState(0),[active,setActive]=useState(false),[reviewDone,setReviewDone]=useState(()=>readDaily(adventure).review!=="pending");
 const transport=useMemo(()=>selected?createRevisedIslandTransport(scope,selected):null,[scope,selected]);
 useActiveStudy(adventure,!!selected&&!old&&active&&reviewDone);
 useEffect(()=>{if(selected||old)return;let alive=true;setFailed(false);void revisedOverview(scope,phase).then(x=>{if(alive)setOverview(x);}).catch(()=>{if(alive)setFailed(true);});return()=>{alive=false;};},[scope,phase,selected,old,reload]);
 if(old)return <>{legacy}</>;
 if(selected&&transport){
  if(!reviewDone)return <LessonReview automatic adventure={adventure} minutes={minutes} onDone={()=>setReviewDone(true)} onExit={()=>{setSelected(null);setActive(false);}}/>;
  return <GreetingRevisionFlow key={selected} learnerPractice referenceId={selected==="island.greet"?undefined:selected} transport={transport} variant={variant} adventureId={adventure.id} oralBetaAllowed={oralBetaAllowed} onFirstLesson={onFirstLesson} onActive={setActive} onExit={()=>{setSelected(null);setActive(false);}}/>;
 }
 const title=earlyPhases.find(x=>x.id===phase)?.title;
 return <section className="practice revised-island-lessons"><PageHeader title={title?support(title,locale):l("Aulas","Lessons")} onBack={onExit}/><p className="hint">{l("Aprenda com as novas aulas. Seu progresso anterior continua salvo.","Learn with the new lessons. Your previous progress is preserved.")}</p>
 {lessons.map((lesson,i)=>{const p=overview?.find(x=>x.id===lesson.id);return <button key={lesson.id} className="secondary" onClick={()=>setSelected(lesson.id)}><RuneIcon name={p?.retained?"check":p?.started?"play":"book"}/> {i+1}. {support(lesson.title,locale)}{p?.retained?" ✓":p?.transfer?" · "+l("Revisão","Review"):p?.practiced?" · "+l("Continuar","Continue"):""}</button>;})}
 {failed&&<><p role="status">{l("Não conseguimos carregar o histórico. Você pode tentar abrir uma aula ou usar o percurso anterior.","Could not load history. Try opening a lesson or use the previous route.")}</p><button className="text-button" onClick={()=>setReload(x=>x+1)}>{l("Recarregar","Reload")}</button></>}
 <details><summary>{l("Progresso da fase","Stage progress")}</summary><p className="hint">{l("A prática reformulada tem histórico próprio. O desafio de acesso e a revisão oficial ainda usam o percurso anterior; as suas aprovações não foram alteradas.","Revised practice has its own history. The access challenge and official review still use the previous route; your approvals have not changed.")}</p><button className="secondary" onClick={()=>{setActive(false);setOld(true);}}>{l("Continuar percurso de aprovação","Continue approval route")}</button></details>
 </section>;
}
