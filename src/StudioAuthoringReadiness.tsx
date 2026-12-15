import {Tip} from "./Tip";
import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
import {invokeStudio} from "./lib/studio-access";
import {parseCentralExerciseReviews,exerciseTemplates,effectiveExerciseReviews} from "./lib/exercise-library";
import type {CentralExerciseReview} from "./lib/exercise-library";
import {lessonManifestRegistry,reportRegisteredLesson} from "./lib/lesson-manifests";
import {authoringMessages} from "./lib/lesson-authoring";
export function StudioAuthoringReadiness(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [reviews,setReviews]=useState<Record<string,CentralExerciseReview>>(),[error,setError]=useState(false),[selected,setSelected]=useState("");
 useEffect(()=>{let active=true;void invokeStudio({action:"exercise_review_list"}).then(r=>{if(r.error||r.data?.admin!==true)throw Error();const v=parseCentralExerciseReviews(r.data.rows);if(active)setReviews(v);}).catch(()=>{if(active)setError(true);});return()=>{active=false;};},[]);
 const effective=effectiveExerciseReviews(reviews),approved=Object.values(effective).filter(r=>r.status==="approved").length;
 const reports=lessonManifestRegistry.map(x=>reportRegisteredLesson(x.id,reviews));
 return <section className="studio-card"><h3>{l("Prontidão editorial","Editorial readiness")}</h3><Tip kind="info">{l("Indicadores de conteúdo, não resultados de alunos. Uma aprovação de modelo não libera a aula.","Content indicators, not learner outcomes. Template approval does not release a lesson.")}</Tip><div className="studio-stats"><div className="studio-card"><small>{l("Modelos aprovados","Approved templates")}</small><strong>{approved}/{exerciseTemplates.length}</strong></div><div className="studio-card"><small>{l("Aulas com manifesto","Lessons with a manifest")}</small><strong>{reports.length}</strong></div><div className="studio-card"><small>{l("Prontas para revisão","Ready for review")}</small><strong>{reports.filter(r=>r.report.readyForReview).length}/{reports.length}</strong></div></div><small role="status">{reviews?l("Decisões do Studio consultadas.","Studio decisions loaded."):error?l("Servidor indisponível: apenas registro explícito do criador.","Server unavailable: explicit creator record only."):l("Consultando decisões do Studio…","Loading Studio decisions…")}</small>
 {(()=>{const pending=reports.filter(r=>r.report.errors.length||r.report.blockers.length),entry=pending.find(r=>r.manifest.lessonId===selected)??pending[0];return pending.length?<><label>{pending.length} {l("aulas com pendências","lessons with pending checks")}<select value={entry?.manifest.lessonId??""} onChange={e=>setSelected(e.target.value)}>{pending.map(({manifest,report})=><option value={manifest.lessonId} key={manifest.lessonId}>{manifest.lessonId} · {report.errors.length+report.blockers.length}</option>)}</select></label>{entry&&<div className="studio-card studio-compact">{Object.entries([...entry.report.errors,...entry.report.blockers].reduce<Record<string,number>>((acc,i)=>{acc[i.code]=(acc[i.code]??0)+1;return acc;},{})).map(([code,n])=><div className="studio-mini-row" key={code}><span>{authoringMessages[code as keyof typeof authoringMessages][locale==="en-GB"?1:0]}</span><strong>{n}</strong></div>)}</div>}</>:<p role="status">{l("Nenhuma pendência","Nothing pending")}</p>;})()}</section>;
}
