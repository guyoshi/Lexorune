import {Tip} from "./Tip";
import {useEffect,useMemo,useState} from "react";
import {useUi} from "./lib/i18n";
import {invokeStudio} from "./lib/studio-access";
import {parseCentralExerciseReviews} from "./lib/exercise-library";
import type {CentralExerciseReview} from "./lib/exercise-library";
import {lessonManifestRegistry,reportRegisteredLesson} from "./lib/lesson-manifests";
import {authoringMessages} from "./lib/lesson-authoring";
import type {AuthoringIssue} from "./lib/lesson-authoring";
export function StudioLessonAuthoring(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [lesson,setLesson]=useState(lessonManifestRegistry[0].id),[variant,setVariant]=useState("all"),[reviews,setReviews]=useState<Record<string,CentralExerciseReview>|undefined>(),[error,setError]=useState(false),[reload,setReload]=useState(0);
 useEffect(()=>{let alive=true;setReviews(undefined);setError(false);void invokeStudio({action:"exercise_review_list"}).then(r=>{if(r.error||r.data?.admin!==true)throw Error();const v=parseCentralExerciseReviews(r.data.rows);if(alive)setReviews(v);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;};},[reload]);
 const {manifest,report}=useMemo(()=>reportRegisteredLesson(lesson,reviews),[lesson,reviews]);
 const filtered=(issues:AuthoringIssue[])=>issues.filter(i=>variant==="all"||!i.path.startsWith("variants.")||i.path.startsWith("variants."+variant+"."));
 const groups=(issues:AuthoringIssue[])=>Object.entries(filtered(issues).reduce<Record<string,AuthoringIssue[]>>((a,i)=>{(a[i.code]??=[]).push(i);return a;},{}));
 const download=()=>{const blob=new Blob([JSON.stringify({manifest,report,approvalSource:reviews?"creator-record-and-authenticated-studio":"creator-record-only"},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=manifest.lessonId+"-authoring-v"+manifest.manifestVersion+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 return <section className="studio-card"><h3>{l("Contrato de autoria","Authoring contract")}</h3><Tip kind="info">{l("Validação estrutural e pendências da aula. Não aprova o aluno nem publica conteúdo.","Structural validation and unresolved lesson checks. Does not approve learners or publish content.")}</Tip>
 <div className="studio-fields"><label>{l("Aula","Lesson")}<select aria-label={l("Aula de autoria","Authored lesson")} value={lesson} onChange={e=>{setLesson(e.target.value);setVariant("all");}}>{lessonManifestRegistry.map(x=><option key={x.id} value={x.id}>{x.id==="island.greet"?l("1 · Cumprimentos","1 · Greetings"):x.id}</option>)}</select></label><label>{l("Variante","Variety")}<select aria-label={l("Variante de autoria","Authoring variety")} value={variant} onChange={e=>setVariant(e.target.value)}><option value="all">{l("Todas","All")}</option>{manifest.targetLocales.map(x=><option key={x}>{x}</option>)}</select></label></div>
 <p>{manifest.objective[locale]} · {manifest.revision} · v{manifest.manifestVersion}</p>
 <div className="studio-stats"><div className="studio-card"><small>{l("Estrutura","Structure")}</small><strong>{report.errors.length===0?l("Válida","Valid"):l("Com erros","Errors")}</strong><p>{report.errors.length} {l("erros","errors")}</p></div><div className="studio-card"><small>{l("Elegibilidade para revisão","Review readiness")}</small><strong>{report.readyForReview?l("Pronta para revisão","Ready for review"):l("Pendente","Pending")}</strong><p>{report.blockers.length} {l("verificações pendentes","unresolved checks")}</p></div></div>
 <p role="status">{reviews?l("Aprovações consultadas no servidor.","Approvals loaded from the server."):error?l("Servidor indisponível; usando apenas aprovação explícita registrada no repositório.","Approval server unavailable; using explicit repository approval only."):l("Consultando aprovações centrais…","Loading central approvals…")}</p>{error&&<button className="secondary" onClick={()=>setReload(n=>n+1)}>{l("Tentar novamente","Retry")}</button>}
 {manifest.variants.filter(v=>variant==="all"||v.language.locale===variant).map(v=><p key={v.language.locale}><strong>{v.language.locale}</strong> · {v.units.length} {l("expressões","phrases")} · {v.steps.length} {l("etapas","steps")} · {v.media.length} {l("pares expressão/sentido","phrase/sense pairs")}</p>)}
 {[...groups(report.errors),...groups(report.blockers)].map(([code,items],i)=><details key={code+":"+i}><summary>{items[0].severity==="error"?"✗":"○"} {l(authoringMessages[items[0].code][0],authoringMessages[items[0].code][1])} ({items.length})</summary><ul>{items.map((x,j)=><li key={j}><code style={{overflowWrap:"anywhere"}}>{x.path}</code></li>)}</ul></details>)}
 <button className="secondary" onClick={download}>{l("Exportar manifesto e relatório","Export manifest and report")}</button></section>;
}
