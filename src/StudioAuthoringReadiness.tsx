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
 const [reviews,setReviews]=useState<Record<string,CentralExerciseReview>>(),[error,setError]=useState(false);
 useEffect(()=>{let active=true;void invokeStudio({action:"exercise_review_list"}).then(r=>{if(r.error||r.data?.admin!==true)throw Error();const v=parseCentralExerciseReviews(r.data.rows);if(active)setReviews(v);}).catch(()=>{if(active)setError(true);});return()=>{active=false;};},[]);
 const effective=effectiveExerciseReviews(reviews),approved=Object.values(effective).filter(r=>r.status==="approved").length;
 const reports=lessonManifestRegistry.map(x=>reportRegisteredLesson(x.id,reviews));
 return <section className="studio-card"><h3>{l("Prontidão editorial","Editorial readiness")}</h3><Tip kind="info">{l("Indicadores de conteúdo, não resultados de alunos. Uma aprovação de modelo não libera a aula.","Content indicators, not learner outcomes. Template approval does not release a lesson.")}</Tip><div className="studio-stats"><div className="studio-card"><small>{l("Modelos aprovados","Approved templates")}</small><strong>{approved}/{exerciseTemplates.length}</strong></div><div className="studio-card"><small>{l("Aulas com manifesto","Lessons with a manifest")}</small><strong>{reports.length}</strong></div><div className="studio-card"><small>{l("Prontas para revisão","Ready for review")}</small><strong>{reports.filter(r=>r.report.readyForReview).length}/{reports.length}</strong></div></div><small role="status">{reviews?l("Decisões do Studio consultadas.","Studio decisions loaded."):error?l("Servidor indisponível: apenas registro explícito do criador.","Server unavailable: explicit creator record only."):l("Consultando decisões do Studio…","Loading Studio decisions…")}</small>
 {(()=>{const pending=reports.filter(r=>r.report.errors.length||r.report.blockers.length);return <details><summary>{pending.length?pending.length+" "+l("aulas com pendências","lessons with pending checks"):l("Nenhuma pendência","Nothing pending")}</summary>{pending.map(({manifest,report})=><details key={manifest.lessonId}><summary>{manifest.lessonId} · {report.errors.length+report.blockers.length}</summary>{Object.entries(report.blockers.reduce<Record<string,number>>((acc,i)=>{acc[i.code]=(acc[i.code]??0)+1;return acc;},{})).map(([code,n])=><p key={code}>{authoringMessages[code as keyof typeof authoringMessages][locale==="en-GB"?1:0]} ({n})</p>)}</details>)}</details>;})()}
 <details><summary>{l("Métricas de aprendizagem ainda não disponíveis","Learning metrics not yet available")}</summary><p>{l("Coortes classificadas, baseline e testes reais de memória aos 7/30 dias exigem dados adicionais. Indicadores operacionais aparecem em painel separado.","Classified cohorts, baseline and real memory tests at days 7/30 require more data. Operational indicators appear in a separate panel.")}</p></details></section>;
}
