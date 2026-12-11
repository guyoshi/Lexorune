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
export function IslandRevisedLessons({adventure,phase,renderLegacy,onExit,onFirstLesson,minutes,oralBetaAllowed=false}:{adventure:Adventure;phase:string;renderLegacy:(revisedTeachingCompleted:boolean)=>ReactNode;onExit:()=>void;onFirstLesson?:()=>void;minutes:LessonMinutes;oralBetaAllowed?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const lessons=revisedIslandLessons(phase),scope=useMemo(()=>({adventure:adventure.id,locale:variant}),[adventure.id,variant]);
 const [selected,setSelected]=useState<string|null>(null),[old,setOld]=useState<"legacy"|"revised"|null>(null),[overview,setOverview]=useState<RevisedLessonSummary[]|null>(null),[failed,setFailed]=useState(false),[reload,setReload]=useState(0),[active,setActive]=useState(false),[reviewDone,setReviewDone]=useState(()=>readDaily(adventure).review!=="pending");
 const transport=useMemo(()=>selected?createRevisedIslandTransport(scope,selected):null,[scope,selected]);
 useActiveStudy(adventure,!!selected&&!old&&active&&reviewDone);
 useEffect(()=>{if(selected||old)return;let alive=true;setFailed(false);void revisedOverview(scope,phase).then(x=>{if(alive)setOverview(x);}).catch(()=>{if(alive)setFailed(true);});return()=>{alive=false;};},[scope,phase,selected,old,reload]);
 if(old)return <>{renderLegacy(old==="revised")}</>;
 if(selected&&transport){
  if(!reviewDone)return <LessonReview automatic adventure={adventure} minutes={minutes} onDone={()=>setReviewDone(true)} onExit={()=>{setSelected(null);setActive(false);}}/>;
  return <GreetingRevisionFlow key={selected} learnerPractice referenceId={selected==="island.greet"?undefined:selected} transport={transport} variant={variant} adventureId={adventure.id} oralBetaAllowed={oralBetaAllowed} onFirstLesson={onFirstLesson} onActive={setActive} onExit={()=>{setSelected(null);setActive(false);}}/>;
 }
 const ready=!!overview&&lessons.length>0&&lessons.every(x=>overview.some(p=>p.id===x.id&&p.practiced));
 const title=earlyPhases.find(x=>x.id===phase)?.title;
 return <section className="practice revised-island-lessons"><PageHeader title={title?support(title,locale):l("Aulas","Lessons")} onBack={onExit}/><p className="hint">{l("Aprenda com as novas aulas. Seu progresso anterior continua salvo.","Learn with the new lessons. Your previous progress is preserved.")}</p>
 {lessons.map((lesson,i)=>{const p=overview?.find(x=>x.id===lesson.id);return <button key={lesson.id} className="secondary" onClick={()=>setSelected(lesson.id)}><RuneIcon name={p?.retained?"check":p?.started?"play":"book"}/> {i+1}. {support(lesson.title,locale)}{p?.retained?" ✓":p?.transfer?" · "+l("Revisão","Review"):p?.practiced?" · "+l("Continuar","Continue"):""}</button>;})}
 {failed&&<><p role="status">{l("Não conseguimos carregar o histórico. Você pode tentar abrir uma aula ou usar o percurso anterior.","Could not load history. Try opening a lesson or use the previous route.")}</p><button className="text-button" onClick={()=>setReload(x=>x+1)}>{l("Recarregar","Reload")}</button></>}
 {ready&&<button onClick={()=>{setActive(false);setOld("revised");}}>{l("Desafio da fase","Stage challenge")}</button>}
 <details><summary>{l("Progresso da fase","Stage progress")}</summary><p className="hint">{l("Conclua as novas aulas para fazer o desafio de acesso sem repetir o ensino anterior. A revisão oficial e as aprovações existentes continuam válidas.","Complete the new lessons to take the access challenge without repeating the previous teaching. The official review and existing approvals remain valid.")}</p><button className="secondary" onClick={()=>{setActive(false);setOld(ready?"revised":"legacy");}}>{ready?l("Desafio e revisão da fase","Stage challenge and review"):l("Retomar percurso anterior","Resume previous route")}</button></details>
 </section>;
}
