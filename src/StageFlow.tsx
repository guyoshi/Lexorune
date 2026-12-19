import {useLayoutEffect,useRef,useState} from "react";
import type {RefObject} from "react";
import {BackButton} from "./PageHeader";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import {lessonSteps,lessonStepState} from "./lib/phase-steps";
import type {GuidedStep,LessonStep} from "./lib/phase-steps";
import type {CoreChunk,TargetLocale} from "./lib/early-island";
import {target,support} from "./lib/early-island";
import "./stage-flow.css";
export function PhaseChecklist({steps=lessonSteps,current,finished,onBack,backDisabled,transitionMemory}:{steps?:readonly GuidedStep[];current:GuidedStep|null;finished:readonly GuidedStep[];onBack?:()=>void;backDisabled?:boolean;transitionMemory?:RefObject<GuidedStep|null|undefined>}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const labels:Record<LessonStep,string>={lesson:l("Aula","Lesson"),oral:l("Na vida real","Real life"),create:l("Crie frases","Make phrases")};
 const positions=lessonStepState(steps,current,finished);
 const localMemory=useRef<GuidedStep|null|undefined>(undefined),memory=transitionMemory??localMemory;
 const [transition,setTransition]=useState<{from:LessonStep;to:LessonStep}|null>(null),finishedKey=finished.join(":");
 useLayoutEffect(()=>{const old=memory.current;memory.current=current;const a=lessonSteps.indexOf(old as LessonStep),b=lessonSteps.indexOf(current as LessonStep);if(a<0||b<=a||!finishedKey.split(":").includes(old!)){setTransition(null);return;}setTransition({from:old as LessonStep,to:current as LessonStep});const timer=setTimeout(()=>setTransition(null),900);return()=>clearTimeout(timer);},[current,finishedKey,memory]);
 if(!positions.length&&!onBack)return null;
 return <div className="lesson-step-header" data-back={!!onBack}>{onBack&&<BackButton onBack={onBack} disabled={backDisabled}/>} {positions.length>0&&<ol className="phase-checklist lesson-step-progress" aria-label={l("Etapas da aula","Lesson steps")} aria-live="polite">
 {positions.map(({step,state})=><li key={step} data-step={step} aria-current={state==="current"?"step":undefined} aria-label={labels[step]+" · "+(state==="current"?l("etapa atual","current step"):state==="done"?l("concluída","complete"):l("pendente","pending"))} className={"is-"+state}>
 {state==="current"?<span className="lesson-step-name" key="label">{labels[step]}</span>:<span aria-hidden="true" className="lesson-step-mark" key={state}>{state==="done"?<RuneIcon name="check"/>:<span className="step-dot"/>}</span>}
 </li>)}
 </ol>}{transition&&<div className="lesson-stage-transition" aria-hidden="true"><span><RuneIcon name="check"/>{labels[transition.from]}</span><strong>{labels[transition.to]}</strong></div>}</div>;
}
export function PhaseLessonCount({completed,total}:{completed:number|null;total:number}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 return <div className="phase-lesson-count"><strong>{l(total===1?"1 aula":total+" aulas",total===1?"1 lesson":total+" lessons")}</strong><span role="status">{completed===null?l("Carregando…","Loading…"):l(completed+"/"+total+" concluídas",completed+"/"+total+" complete")}</span><progress value={completed??0} max={Math.max(1,total)} aria-label={l("Aulas concluídas nesta fase","Lessons completed in this stage")}/></div>;
}
export function PhaseChallengeCard({locked,passed=false,resume=false,onChallenge,onContinue,loading=false,label}:{locked:boolean;passed?:boolean;resume?:boolean;onChallenge:()=>void;onContinue?:()=>void;loading?:boolean;label?:string}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const title=label??l("Desafio oficial da fase","Official stage challenge");
 return <section className="phase-challenge-card" data-state={passed?"passed":locked?"locked":"ready"}>
 <button type="button" className={locked||passed?"secondary phase-challenge-action":"phase-challenge-action"} disabled={locked||passed} onClick={onChallenge}>
 <RuneIcon name={passed?"check":locked?"lock":resume?"play":"flag"}/><span>{resume&&!passed?l("Retomar desafio oficial","Resume official challenge"):title}</span>
 </button>
 {passed?<><p className="phase-challenge-note">{l("Fase aprovada!","Stage passed!")}</p>{onContinue&&<button type="button" onClick={onContinue}>{l("Continuar aventura","Continue adventure")}</button>}</>:<p className="phase-challenge-note">{loading?l("Conferindo seu progresso…","Checking your progress…"):locked?l("Conclua todas as aulas para desbloquear.","Complete all lessons to unlock."):l("Desafio liberado.","Challenge unlocked.")}</p>}
 </section>;
}
export function StageCelebration({title,objective,items,variant,spelling,independent=false,positive=true,children,companion,kicker}:{title:string;objective:string;items:readonly CoreChunk[];variant:TargetLocale;spelling:boolean;independent?:boolean;positive?:boolean;children?:React.ReactNode;companion?:React.ReactNode;kicker?:string}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 return <section className="stage-celebration"><div className={"stage-achievement "+(positive?"positive":"retry")} aria-hidden="true"><RuneIcon name={positive?"check":"reviewagain"}/></div><h2 id="heading">{title}</h2><p className="achievement-kicker">{kicker??(independent?l("Agora você já consegue, por escrito:","Now you can, in writing:"):items.length?l("Agora você já conhece:","You now know these expressions:"):l("Mais um passo para sua independência.","One more step towards independence."))}</p><strong className="achievement-objective">{objective}</strong>{items.length>0&&<div className="achievement-phrases">{items.slice(0,4).map(c=><details key={c.id} className="achievement-phrase"><summary><span lang={variant}>{target(c,variant)}</span><RuneIcon name="translate"/></summary><small>{support(c.meaning,locale)}</small></details>)}</div>}{spelling&&<details className="achievement-note"><summary>{l("Um detalhe de escrita","A spelling detail")}</summary><small>{l("Revise a grafia e os acentos.","Review spelling and accents.")}</small></details>}{companion}{children}</section>;
}
