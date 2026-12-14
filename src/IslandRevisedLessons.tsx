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
import {supabase} from "./lib/supabase";
import {officialStageAction} from "./lib/study/official-stage-action";
import type {OfficialStageProgress} from "./lib/study/official-stage-action";
export function revisedIslandLessons(phase:string){return phase==="island.greet"?[{id:phase,title:{pt:"Cumprimentos",en:"Greetings"}}]:islandReferenceLessons.filter(l=>l.phase===phase);}
export function IslandRevisedLessons({adventure,phase,renderLegacy,onExit,onFirstLesson,minutes,oralBetaAllowed=false}:{adventure:Adventure;phase:string;renderLegacy:(revisedTeachingCompleted:boolean,officialEntry?:boolean)=>ReactNode;onExit:()=>void;onFirstLesson?:()=>void;minutes:LessonMinutes;oralBetaAllowed?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const lessons=revisedIslandLessons(phase),scope=useMemo(()=>({adventure:adventure.id,locale:variant}),[adventure.id,variant]);
 const [selected,setSelected]=useState<string|null>(null),[old,setOld]=useState<"legacy"|"revised"|"official"|null>(null),[overview,setOverview]=useState<RevisedLessonSummary[]|null>(null),[failed,setFailed]=useState(false),[reload,setReload]=useState(0),[active,setActive]=useState(false),[reviewDone,setReviewDone]=useState(()=>readDaily(adventure).review!=="pending");
 const [official,setOfficial]=useState<OfficialStageProgress|null>(null);
 const transport=useMemo(()=>selected?createRevisedIslandTransport(scope,selected):null,[scope,selected]);
 useActiveStudy(adventure,!!selected&&!old&&active&&reviewDone);
 useEffect(()=>{if(selected||old)return;let alive=true;setFailed(false);setOverview(null);setOfficial(null);
  void revisedOverview(scope,phase).then(x=>{if(alive)setOverview(x);}).catch(()=>{if(alive)setFailed(true);});
  void (async()=>{try{if(!supabase)throw Error("offline");
   const [approval,runs]=await Promise.all([
    supabase.from("locale_phase_approvals").select("transfer_at,retained_at").eq("adventure_id",scope.adventure).eq("target_locale",scope.locale).eq("route_version","0.1.0").eq("phase_id",phase).maybeSingle(),
    supabase.from("island_study_runs").select("mode,completed_at").eq("adventure_id",scope.adventure).eq("target_locale",scope.locale).eq("route_version","0.1.0").eq("phase_id",phase)
   ]);if(approval.error||runs.error)throw Error("history");
   if(alive)setOfficial({approval:approval.data,legacyPracticed:runs.data.some(x=>x.mode==="practice"&&x.completed_at!==null),openTransfer:runs.data.some(x=>x.mode==="transfer"&&x.completed_at===null),openRetention:runs.data.some(x=>x.mode==="retention"&&x.completed_at===null)});
  }catch{if(alive)setFailed(true);}})();
  return()=>{alive=false;};
 },[scope,phase,selected,old,reload]);
 if(old)return <>{renderLegacy(old==="revised",old!=="legacy")}</>;
 if(selected&&transport){
  if(!reviewDone)return <LessonReview automatic adventure={adventure} minutes={minutes} onDone={()=>setReviewDone(true)} onExit={()=>{setSelected(null);setActive(false);}}/>;
  return <GreetingRevisionFlow key={selected} learnerPractice referenceId={selected==="island.greet"?undefined:selected} transport={transport} variant={variant} adventureId={adventure.id} oralBetaAllowed={oralBetaAllowed} onFirstLesson={onFirstLesson} onActive={setActive} onExit={()=>{setSelected(null);setActive(false);}}/>;
 }
 const ready=!!overview&&lessons.length>0&&lessons.every(x=>overview.some(p=>p.id===x.id&&p.practiced));
 const action=officialStageAction(ready,official);
 const title=earlyPhases.find(x=>x.id===phase)?.title;
 return <section className="practice revised-island-lessons"><PageHeader title={title?support(title,locale):l("Aulas","Lessons")} onBack={onExit}/><p className="hint">{l("Aprenda com as novas aulas. Seu progresso anterior continua salvo.","Learn with the new lessons. Your previous progress is preserved.")}</p>
 {lessons.map((lesson,i)=>{const p=overview?.find(x=>x.id===lesson.id);return <button key={lesson.id} className="secondary" onClick={()=>setSelected(lesson.id)}><RuneIcon name={p?.retained?"check":p?.started?"play":"book"}/> {i+1}. {support(lesson.title,locale)}{p?.retained?" ✓":p?.transfer?" · "+l("Revisão","Review"):p?.practiced?" · "+l("Continuar","Continue"):""}</button>;})}
 {failed&&<><p role="status">{l("Não conseguimos carregar o histórico. Você pode tentar abrir uma aula ou usar o percurso anterior.","Could not load history. Try opening a lesson or use the previous route.")}</p><button className="text-button" onClick={()=>setReload(x=>x+1)}>{l("Recarregar","Reload")}</button></>}
 {action&&<button onClick={()=>{setActive(false);setOld(ready?"revised":"official");}}>{action==="resume"?l("Retomar desafio oficial","Resume official challenge"):action==="review"?l("Revisão oficial da fase","Official stage review"):action==="passed"?l("Fase aprovada · continuar","Stage passed · continue"):l("Desafio oficial da fase","Official stage challenge")}</button>}
 <details><summary>{l("Progresso da fase","Stage progress")}</summary><p className="hint">{l("Conclua as novas aulas para fazer o desafio de acesso sem repetir o ensino anterior. A revisão oficial e as aprovações existentes continuam válidas.","Complete the new lessons to take the access challenge without repeating the previous teaching. The official review and existing approvals remain valid.")}</p>{!action&&!ready&&<button className="secondary" onClick={()=>{setActive(false);setOld("legacy");}}>{l("Retomar percurso anterior","Resume previous route")}</button>}</details>
 </section>;
}
