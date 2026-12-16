import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import type {GuidedStep} from "./lib/phase-steps";
import type {CoreChunk,TargetLocale} from "./lib/early-island";
import {target,support} from "./lib/early-island";
import "./stage-flow.css";
export function PhaseChecklist({steps,current,finished,practiceOnly=false}:{steps:readonly GuidedStep[];current:GuidedStep;finished:readonly GuidedStep[];practiceOnly?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const labels:Record<GuidedStep,string>={lesson:l("Aula","Lesson"),oral:l("Na vida real","Real life"),create:l("Crie frases","Make phrases"),challenge:practiceOnly?l("Verificação","Check"):l("Desafio","Challenge"),retention:l("Revisão","Review"),map:l("Mapa","Map")};
 return <ol className="phase-checklist" aria-label={l("Etapas da fase","Stage steps")}>{steps.map(s=><li key={s} aria-current={current===s?"step":undefined} className={finished.includes(s)?"is-done":current===s?"is-current":"is-pending"}><span aria-hidden="true">{finished.includes(s)?<RuneIcon name="check"/>:<span className="step-dot"/>}</span><span>{labels[s]}</span></li>)}</ol>;
}
export function StageCelebration({title,objective,items,variant,spelling,independent=false,positive=true,children,companion,kicker}:{title:string;objective:string;items:readonly CoreChunk[];variant:TargetLocale;spelling:boolean;independent?:boolean;positive?:boolean;children?:React.ReactNode;companion?:React.ReactNode;kicker?:string}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 return <section className="stage-celebration"><div className={"stage-achievement "+(positive?"positive":"retry")} aria-hidden="true"><RuneIcon name={positive?"check":"reviewagain"}/></div><h2 id="heading">{title}</h2><p className="achievement-kicker">{kicker??(independent?l("Agora você já consegue, por escrito:","Now you can, in writing:"):items.length?l("Agora você já conhece:","You now know these expressions:"):l("Mais um passo para sua independência.","One more step towards independence."))}</p><strong className="achievement-objective">{objective}</strong>{items.length>0&&<div className="achievement-phrases">{items.slice(0,4).map(c=><details key={c.id} className="achievement-phrase"><summary><span lang={variant}>{target(c,variant)}</span><RuneIcon name="translate"/></summary><small>{support(c.meaning,locale)}</small></details>)}</div>}{spelling&&<details className="achievement-note"><summary>{l("Um detalhe de escrita","A spelling detail")}</summary><small>{l("Revise a grafia e os acentos.","Review spelling and accents.")}</small></details>}{companion}{children}</section>;
}
