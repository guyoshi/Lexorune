import {StudioExpandedExercises} from "./StudioExpandedExercises";
import {RetellExercise} from "./RetellExercise";
import {OverheardDialogue} from "./OverheardDialogue";
import {taughtDialogueIds} from "./lib/worlds/island/reference-dialogues";
import {RoundAudioButton} from "./RoundAudioButton";
import {effectiveExerciseReviews,creatorExerciseApproval,exerciseFamilies,exerciseFamilyId} from "./lib/exercise-library";
import {useEffect,useRef,useState} from "react";
import {useUi,UiPreviewScope} from "./lib/i18n";
import {exerciseTemplates,exerciseVariants,exerciseModalities,exerciseReviewStates,exerciseReviewKey,exerciseReviewStorageKey,parseExerciseReviews,filterExerciseTemplates} from "./lib/exercise-library";
import type {ExerciseTemplate,ExerciseModality,ExerciseReviewState} from "./lib/exercise-library";
import type {TargetLocale,SupportLocale} from "./lib/study/core";
import {support} from "./lib/study/core";
import {dialogueChunk} from "./lib/worlds/island/reference-dialogues";
import {target} from "./lib/early-island";
import {IslandReferenceCreation} from "./IslandReferenceCreation";
import {IslandReferenceDialogue} from "./IslandReferenceDialogue";
import {GreetingSpeechCheck} from "./GreetingSpeechCheck";
import {PronunciationPractice} from "./PronunciationPractice";
import {LessonPrompt,LessonExpression} from "./LessonPrompt";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {Tip} from "./Tip";
import {ExerciseMicroTask} from "./ExerciseMicroTask";
import type {MicroTaskId} from "./lib/exercise-micro-tasks";
import {invokeStudio} from "./lib/studio-access";
import {centralExerciseKey,parseCentralExerciseReviews} from "./lib/exercise-library";
import type {CentralExerciseReview} from "./lib/exercise-library";
import "./exercise-library.css";

export function StudioExerciseLibrary(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<TargetLocale>("en-GB"),[ui,setUi]=useState<SupportLocale>(locale),[modality,setModality]=useState<ExerciseModality|"all">("all"),[selected,setSelected]=useState<string>(exerciseTemplates[0].id),[run,setRun]=useState(0),[opened,setOpened]=useState(false),[overheardOpen,setOverheardOpen]=useState(false),[expandedOpen,setExpandedOpen]=useState(false),[storageError,setStorageError]=useState(false);
 const [reviews,setReviews]=useState(()=>{try{return parseExerciseReviews(localStorage.getItem(exerciseReviewStorageKey));}catch{return {};}});
 const [central,setCentral]=useState<Record<string,CentralExerciseReview>>({}),[centralReady,setCentralReady]=useState(false),[centralError,setCentralError]=useState(false),[centralBusy,setCentralBusy]=useState(false),[centralRefresh,setCentralRefresh]=useState(0);
 useEffect(()=>{let alive=true;setCentralReady(false);setCentralError(false);void invokeStudio({action:"exercise_review_list"}).then(r=>{if(r.error||r.data?.admin!==true)throw Error();const rows=parseCentralExerciseReviews(r.data.rows);if(alive){setCentral(rows);setCentralReady(true);}}).catch(()=>{if(alive)setCentralError(true);});return()=>{alive=false;};},[centralRefresh]);
 const templates=filterExerciseTemplates(modality),template=templates.find(t=>t.id===selected)??templates[0];
 const family=exerciseFamilyId(template.id),families=exerciseFamilies.filter(f=>templates.some(t=>exerciseFamilyId(t.id)===f.id)),modes=templates.filter(t=>exerciseFamilyId(t.id)===family);
 const key=exerciseReviewKey(template,variant,ui),status=reviews[key]??"pending";
 const centralKey=centralExerciseKey(template.id,template.version),official=central[centralKey],effective=effectiveExerciseReviews(central),approved=effective[centralKey];
 const [decision,setDecision]=useState<ExerciseReviewState>("pending");
 useEffect(()=>{setDecision(approved?.status??"pending");},[centralKey,approved?.status]);
 async function saveCentralReview(id:string,version:number,status:ExerciseReviewState){if(!centralReady||centralBusy)return;setCentralBusy(true);setCentralError(false);try{const r=await invokeStudio({action:"exercise_review_save",template_id:id,template_version:version,status,reviewed_variant:variant,reviewed_interface:ui});if(r.error||r.data?.admin!==true)throw Error();const rows=parseCentralExerciseReviews([r.data.row]),saved=rows[centralExerciseKey(id,version)];if(!saved||saved.status!==status)throw Error();setCentral(old=>({...old,[centralExerciseKey(id,version)]:saved}));}catch{setCentralError(true);}finally{setCentralBusy(false);}}
 const names:Record<ExerciseReviewState,string>={pending:l("Pendente","Pending"),approved:l("Aprovar (rascunho)","Approve (draft)"),revise:l("Pedir revisão","Request revision"),rejected:l("Rejeitar","Reject")};
 const modalities:Record<ExerciseModality,string>={listening:l("Escuta","Listening"),speaking:l("Fala","Speaking"),reading:l("Leitura","Reading"),writing:l("Escrita","Writing")};
 function reset(){setOpened(false);setRun(n=>n+1);}
 function save(value:ExerciseReviewState){const next={...reviews,[key]:value};try{localStorage.setItem(exerciseReviewStorageKey,JSON.stringify(next));setReviews(next);setStorageError(false);}catch{setStorageError(true);}}
 return <section className="studio-card"><h3>{l("Biblioteca de exercícios","Exercise library")}</h3><Tip kind="info">{l("Experimente modelos isolados. O repertório é simulado; nenhum teste altera o progresso do aluno. A aprovação central vale para o modelo e sua versão, não para o domínio do aluno.","Try isolated templates. Prior learning is simulated; no test changes learner progress. Central approval applies to the template and its version, not learner mastery.")}</Tip>
 <div className="studio-fields"><label>{l("Variante","Variety")}<select aria-label={l("Variante","Variety")} value={variant} disabled={centralBusy} onChange={e=>{setVariant(e.target.value as TargetLocale);reset();}}>{exerciseVariants.map(v=><option key={v}>{v}</option>)}</select></label><label>{l("Interface da prévia","Preview interface")}<select aria-label={l("Interface da prévia","Preview interface")} value={ui} disabled={centralBusy} onChange={e=>{setUi(e.target.value as SupportLocale);reset();}}><option value="pt-BR">Português</option><option value="en-GB">English</option></select></label><label>{l("Modalidade","Modality")}<select aria-label={l("Modalidade","Modality")} value={modality} disabled={centralBusy} onChange={e=>{setModality(e.target.value as ExerciseModality|"all");reset();}}><option value="all">{l("Todas","All")}</option>{exerciseModalities.map(m=><option key={m} value={m}>{modalities[m]}</option>)}</select></label></div>
 <Tip kind="info">{l("10 famílias de exercícios · 15 modalidades aprovadas, sem perder as rubricas originais.","10 exercise families · 15 approved modes, preserving their original rubrics.")}</Tip><label>{l("Família","Family")}<select aria-label={l("Família","Family")} value={family} disabled={centralBusy} onChange={e=>{const first=templates.find(t=>exerciseFamilyId(t.id)===e.target.value);if(first)setSelected(first.id);reset();}}>{families.map(f=><option key={f.id} value={f.id}>{support(f.title,locale)}</option>)}</select></label><label>{l("Modalidade do modelo","Template mode")}<select aria-label={l("Modelo","Template")} value={template.id} disabled={centralBusy} onChange={e=>{setSelected(e.target.value);reset();}}>{modes.map(t=><option key={t.id} value={t.id}>{support(t.title,locale)} · v{t.version}</option>)}</select></label>
 <p>{support(template.purpose,locale)} <Tip>{support(template.rubric,locale)}</Tip></p>
 <small>{template.modalities.map(m=>modalities[m]).join(" · ")} · {l("Aula de referência","Reference lesson")}: {template.lessonId}</small>
 {opened?<><UiPreviewScope locale={ui}><div className="practice" lang={ui} data-exercise-template={template.id}><ExerciseDemo key={key+":"+run} template={template} variant={variant}/></div></UiPreviewScope><button className="secondary" onClick={()=>setRun(n=>n+1)}>{l("Reiniciar exemplo","Restart example")}</button><button className="text-button" onClick={reset}>{l("Fechar exemplo","Close example")}</button></>:<button onClick={()=>setOpened(true)}>{l("Experimentar","Try example")}</button>}
 <label>{l("Decisão editorial local","Local editorial decision")}<select aria-label={l("Decisão editorial local","Local editorial decision")} value={status} onChange={e=>save(e.target.value as ExerciseReviewState)}>{exerciseReviewStates.map(s=><option key={s} value={s}>{names[s]}</option>)}</select></label>
 {storageError&&<p role="alert">{l("Não foi possível guardar a decisão neste navegador.","Could not save the decision in this browser.")}</p>}
 <section className="studio-card"><h4>{l("Aprovação central do modelo","Central template approval")}</h4><p role="status">{exerciseTemplates.filter(t=>effective[centralExerciseKey(t.id,t.version)]?.status==="approved").length}/{exerciseTemplates.length} {l("modelos aprovados para reutilização","templates approved for reuse")}</p>{approved?.source==="creator-conversation"&&<p>{l("Aprovado pelo criador em","Approved by creator on")} {creatorExerciseApproval.date}. {l("Não equivale a teste individual de sotaque ou dispositivo.","Not an individual accent or device test.")}</p>}
 <Tip kind="info">{l("Uma decisão por modelo e versão, compartilhada entre dispositivos. A variante e interface da revisão ficam registradas. Rascunhos locais não são promovidos automaticamente; aprovar o modelo não publica aulas.","One decision per template and version, shared across devices. The reviewed variety and interface are recorded. Local drafts are not promoted automatically; approving a template does not publish lessons.")}</Tip>
 <p role="status">{official?l("Decisão registrada: ","Recorded decision: ")+({pending:l("Pendente","Pending"),approved:l("Aprovado","Approved"),revise:l("Em revisão","Needs revision"),rejected:l("Rejeitado","Rejected")}[official.status])+" · "+official.reviewed_variant+" / "+official.reviewed_interface:centralReady?approved?.source==="creator-conversation"?l("Aprovação registrada no repositório","Approval recorded in repository"):l("Sem decisão central","No central decision"):l("Decisão central indisponível ou em carregamento.","Central decision unavailable or loading.")}</p>
 <label>{l("Decisão central","Central decision")}<select aria-label={l("Decisão central","Central decision")} value={decision} disabled={!centralReady||centralBusy} onChange={e=>setDecision(e.target.value as ExerciseReviewState)}>{exerciseReviewStates.map(s=><option key={s} value={s}>{s==="approved"?l("Aprovar","Approve"):names[s]}</option>)}</select></label>
 <button disabled={!centralReady||centralBusy} onClick={()=>void saveCentralReview(template.id,template.version,decision)}>{l("Salvar decisão central","Save central decision")}</button>
 {centralError&&<><p role="alert">{l("Não foi possível confirmar a decisão no servidor.","Could not confirm the decision on the server.")}</p><button className="secondary" disabled={centralBusy} onClick={()=>setCentralRefresh(x=>x+1)}>{l("Recarregar decisões","Reload decisions")}</button></>}
 </section>
 <details onToggle={e=>setExpandedOpen(e.currentTarget.open)}><summary>{l("Novos exercícios · Mundos 1 e 2","New exercises · Worlds 1 and 2")}</summary>{expandedOpen&&<UiPreviewScope locale={ui}><StudioExpandedExercises key={variant+":"+ui} variant={variant} central={central} centralReady={centralReady&&!centralBusy} onReview={saveCentralReview}/></UiPreviewScope>}</details>
 <details onToggle={e=>setOverheardOpen(e.currentTarget.open)}><summary>{l("Novo protótipo: ouvir duas pessoas conversando","New prototype: listening to two people talking")}</summary><Tip kind="info">{l("Prévia editorial não aprovada: compare escuta com texto de apoio e escuta independente. O repertório é simulado.","Unapproved editorial preview: compare supported and independent listening. Prior learning is simulated.")}</Tip>{overheardOpen&&<UiPreviewScope locale={ui}><OverheardDialogue key={variant+":"+ui} variant={variant} known={taughtDialogueIds("island.need.3",variant)}/></UiPreviewScope>}</details>
 </section>;
}
function ExerciseDemo({template,variant}:{template:ExerciseTemplate;variant:TargetLocale}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[done,setDone]=useState(false),[answer,setAnswer]=useState<string|null>(null),[audio,setAudio]=useState<AudioState>("idle");
 const player=useRef(createCourseAudioPlayer());
 useEffect(()=>()=>player.current.stop(),[]);
 if(done)return <p role="status">{l("Exemplo concluído. Nenhum progresso foi registrado.","Example finished. No progress was recorded.")}</p>;
 if(template.demo==="dialogue")return <IslandReferenceDialogue lessonId={template.lessonId} variant={variant} onDone={()=>setDone(true)}/>;
 if(template.demo==="micro")return <ExerciseMicroTask id={template.id as MicroTaskId} variant={variant} onDone={()=>setDone(true)}/>;
 if(template.demo==="retell")return <RetellExercise variant={variant} onDone={()=>setDone(true)}/>;
 if(template.demo==="composition")return <IslandReferenceCreation lessonId={template.lessonId} variant={variant} onDone={()=>setDone(true)}/>;
 const chunk=dialogueChunk(template.chunk,variant),phrase=target(chunk,variant);
 if(template.demo==="imitation")return <><LessonPrompt><p>{l("Ouça e repita.","Listen and repeat.")}</p></LessonPrompt><PronunciationPractice phrase={phrase} variant={variant} itemId={"studio-exercise:"+template.id+":"+variant}/><button className="secondary" onClick={()=>setDone(true)}>{l("Concluir prévia","Finish preview")}</button></>;
 if(template.demo==="recall")return <><LessonPrompt><p>{l("Você chega a uma padaria às 9h. Cumprimente a pessoa.","You arrive at a bakery at 9 am. Greet the person.")}</p></LessonPrompt><GreetingSpeechCheck compact variant={variant} aliases={[phrase,...(variant.startsWith("es")?chunk.aliasesEs:chunk.aliasesEn)]} onBefore={()=>player.current.stop()} onAnswer={setAnswer} disabled={answer!==null}/>{answer!==null&&<p role="status">{answer==="speech:unknown"?l("Sem confirmação.","Unconfirmed."):l("Expressão reconhecida.","Phrase recognised.")}</p>}<button className="secondary" onClick={()=>setDone(true)}>{l("Concluir prévia","Finish preview")}</button></>;
 return <><LessonPrompt><LessonExpression phrase={phrase} variant={variant} meaning={support(chunk.meaning,locale)} nativeExample={{phase:template.lessonId,chunk:chunk.id,variant,phrase}} previewNative audio={<RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir","Listen")} onClick={()=>{if(audio==="playing"){player.current.stop();setAudio("idle");}else player.current.play(phrase,variant,setAudio);}}/>}/>{audio==="fallback"&&<p role="status">{l("Áudio indisponível.","Audio unavailable.")}</p>}</LessonPrompt><button onClick={()=>{player.current.stop();setDone(true);}}>{l("Continuar","Continue")}</button></>;
}

