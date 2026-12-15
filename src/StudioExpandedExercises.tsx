import {useState} from "react";
import type {TargetLocale} from "./lib/study/core";
import {support} from "./lib/study/core";
import {useUi} from "./lib/i18n";
import {expandedModels,expandedDemo,expandedLessons,expandedTasks} from "./lib/expanded-exercises";
import type {ExpandedModelId} from "./lib/expanded-exercises";
import {ExpandedExercise} from "./ExpandedExercise";
import {Tip} from "./Tip";
import {centralExerciseKey} from "./lib/exercise-library";
import type {CentralExerciseReview,ExerciseReviewState} from "./lib/exercise-library";
import {expandedModelRevision} from "./lib/expanded-models";

// Preview surface uses the same component and authored task descriptors as
// the lesson plans; it never creates learner receipts or approves versions.
export function StudioExpandedExercises({variant,central={},centralReady=false,onReview}:{variant:TargetLocale;central?:Record<string,CentralExerciseReview>;centralReady?:boolean;onReview?:(id:string,version:number,status:ExerciseReviewState)=>Promise<void>}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [scope,setScope]=useState<"models"|"1"|"2">("models"),[model,setModel]=useState<ExpandedModelId>("smart-dictation"),[lessonId,setLessonId]=useState(""),[index,setIndex]=useState(0),[run,setRun]=useState(0),[finished,setFinished]=useState(false);
 const lessons=expandedLessons(variant).filter(x=>String(x.world)===scope),lesson=lessons.find(x=>x.id===lessonId)??lessons[0];
 const demo=expandedDemo(model,variant);
 const tasks=scope==="models"?(demo?[demo]:[]):lesson?expandedTasks(lesson.id,variant):[];
 const task=tasks[index]??tasks[0];
 function reset(){setIndex(0);setFinished(false);setRun(n=>n+1);}
 if(variant==="es-MX")return <p role="status">{l("Variante congelada; sem novos exercícios.","Frozen variety; no new exercises.")}</p>;
 return <div className="expanded-library-preview">
 <Tip kind="info">{l("Modelos novos autorizados em direção pelo Gui; prévias para revisão. Repertório simulado. Nenhum recibo, aprovação de versão ou progresso é criado.","New model directions authorised by Gui; previews for review. Simulated prior learning. No receipt, version approval or progress is created.")}</Tip>
 <div className="studio-fields"><label>{l("Explorar","Explore")}<select value={scope} onChange={e=>{setScope(e.target.value as typeof scope);setLessonId("");reset();}}><option value="models">{l("Novos modelos","New models")}</option><option value="1">{l("Mundo 1 · Ilha","World 1 · Island")}</option><option value="2">{l("Mundo 2 · Vila","World 2 · Village")}</option></select></label>
 {scope==="models"?<label>{l("Modelo","Model")}<select value={model} onChange={e=>{setModel(e.target.value as ExpandedModelId);reset();}}>{expandedModels.map(x=><option key={x.id} value={x.id}>{support(x.title,locale)}</option>)}</select></label>:<label>{l("Aula / fase","Lesson / stage")}<select value={lesson?.id??""} onChange={e=>{setLessonId(e.target.value);reset();}}>{lessons.map(x=><option key={x.id} value={x.id}>{support(x.title,locale)}</option>)}</select></label>}</div>
 {scope==="models"&&<div className="studio-fields"><small>v{expandedModelRevision} · {central[centralExerciseKey(model,expandedModelRevision)]?.status??l("Pendente","Pending")}</small>{model==="shadowing"?<Tip>{l("Aprovação bloqueada até validar gravação e reprodução em dispositivos reais.","Approval blocked until recording and playback are validated on real devices.")}</Tip>:<button className="secondary" disabled={!centralReady||!onReview} onClick={()=>void onReview?.(model,expandedModelRevision,"approved")}>{l("Aprovar esta versão","Approve this version")}</button>}<button className="secondary" disabled={!centralReady||!onReview} onClick={()=>void onReview?.(model,expandedModelRevision,"revise")}>{l("Solicitar revisão","Request revision")}</button></div>}
 {scope!=="models"&&<small>{lessons.length} {l("aulas/fases inventariadas","lessons/stages inventoried")} · {tasks.length} {l("modelos candidatos nesta aula","candidate tasks in this lesson")}</small>}
 {task&&!finished?<><ExpandedExercise key={task.id+":"+variant+":"+run} task={task} variant={variant} onDone={()=>{if(index+1<tasks.length)setIndex(i=>i+1);else setFinished(true);}}/><button className="secondary" onClick={reset}>{l("Reiniciar exemplo","Restart example")}</button></>:finished?<><p role="status">{l("Prévia concluída. Nenhum progresso foi registrado.","Preview complete. No learner progress was recorded.")}</p><button className="secondary" onClick={reset}>{l("Reiniciar","Restart")}</button></>:<p role="status">{l("Nenhum candidato elegível neste repertório.","No eligible candidate in this repertoire.")}</p>}
 </div>;
}
