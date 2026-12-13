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

export function StudioExerciseLibrary(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<TargetLocale>("en-GB"),[ui,setUi]=useState<SupportLocale>(locale),[modality,setModality]=useState<ExerciseModality|"all">("all"),[selected,setSelected]=useState<string>(exerciseTemplates[0].id),[run,setRun]=useState(0),[opened,setOpened]=useState(false),[storageError,setStorageError]=useState(false);
 const [reviews,setReviews]=useState(()=>{try{return parseExerciseReviews(localStorage.getItem(exerciseReviewStorageKey));}catch{return {};}});
 const templates=filterExerciseTemplates(modality),template=templates.find(t=>t.id===selected)??templates[0];
 const key=exerciseReviewKey(template,variant,ui),status=reviews[key]??"pending";
 const names:Record<ExerciseReviewState,string>={pending:l("Pendente","Pending"),approved:l("Aprovar (rascunho)","Approve (draft)"),revise:l("Pedir revisão","Request revision"),rejected:l("Rejeitar","Reject")};
 const modalities:Record<ExerciseModality,string>={listening:l("Escuta","Listening"),speaking:l("Fala","Speaking"),reading:l("Leitura","Reading"),writing:l("Escrita","Writing")};
 function reset(){setOpened(false);setRun(n=>n+1);}
 function save(value:ExerciseReviewState){const next={...reviews,[key]:value};try{localStorage.setItem(exerciseReviewStorageKey,JSON.stringify(next));setReviews(next);setStorageError(false);}catch{setStorageError(true);}}
 return <section className="studio-card"><h3>{l("Biblioteca de exercícios","Exercise library")}</h3><p className="hint">{l("Experimente modelos isolados. O repertório é simulado; nenhum teste altera o progresso do aluno. As decisões são rascunhos neste navegador, ainda sem aprovação curricular.","Try isolated templates. Prior learning is simulated; no test changes learner progress. Decisions are drafts in this browser, not curriculum approval.")}</p>
 <div className="studio-fields"><label>{l("Variante","Variety")}<select value={variant} onChange={e=>{setVariant(e.target.value as TargetLocale);reset();}}>{exerciseVariants.map(v=><option key={v}>{v}</option>)}</select></label><label>{l("Interface da prévia","Preview interface")}<select value={ui} onChange={e=>{setUi(e.target.value as SupportLocale);reset();}}><option value="pt-BR">Português</option><option value="en-GB">English</option></select></label><label>{l("Modalidade","Modality")}<select value={modality} onChange={e=>{setModality(e.target.value as ExerciseModality|"all");reset();}}><option value="all">{l("Todas","All")}</option>{exerciseModalities.map(m=><option key={m} value={m}>{modalities[m]}</option>)}</select></label></div>
 <label>{l("Modelo","Template")}<select value={template.id} onChange={e=>{setSelected(e.target.value);reset();}}>{templates.map(t=><option key={t.id} value={t.id}>{support(t.title,locale)} · v{t.version}</option>)}</select></label>
 <p>{support(template.purpose,locale)} <Tip>{support(template.rubric,locale)}</Tip></p>
 <small>{template.modalities.map(m=>modalities[m]).join(" · ")} · {l("Aula de referência","Reference lesson")}: {template.lessonId}</small>
 {opened?<><UiPreviewScope locale={ui}><div className="practice" lang={ui}><ExerciseDemo key={key+":"+run} template={template} variant={variant}/></div></UiPreviewScope><button className="secondary" onClick={()=>setRun(n=>n+1)}>{l("Reiniciar exemplo","Restart example")}</button><button className="text-button" onClick={reset}>{l("Fechar exemplo","Close example")}</button></>:<button onClick={()=>setOpened(true)}>{l("Experimentar","Try example")}</button>}
 <label>{l("Decisão editorial local","Local editorial decision")}<select value={status} onChange={e=>save(e.target.value as ExerciseReviewState)}>{exerciseReviewStates.map(s=><option key={s} value={s}>{names[s]}</option>)}</select></label>
 {storageError&&<p role="alert">{l("Não foi possível guardar a decisão neste navegador.","Could not save the decision in this browser.")}</p>}
 <details><summary>{l("Modelos ainda por integrar","Templates still to integrate")}</summary><p>{l("Escutar e identificar isoladamente, contraste funcional, lacuna de informação, ler e agir, transformação de chunks e recuperação cumulativa, recontar uma experiência. Não disponíveis como modelos independentes nesta entrega.","Standalone listen and identify, functional contrast, information gap, read and act, chunk transformation and cumulative recall, retell an experience. Not available as independent templates in this delivery.")}</p></details>
 </section>;
}
function ExerciseDemo({template,variant}:{template:ExerciseTemplate;variant:TargetLocale}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[done,setDone]=useState(false),[answer,setAnswer]=useState<string|null>(null),[audio,setAudio]=useState<AudioState>("idle");
 const player=useRef(createCourseAudioPlayer());
 useEffect(()=>()=>player.current.stop(),[]);
 if(done)return <p role="status">{l("Exemplo concluído. Nenhum progresso foi registrado.","Example finished. No progress was recorded.")}</p>;
 if(template.demo==="dialogue")return <IslandReferenceDialogue lessonId={template.lessonId} variant={variant} onDone={()=>setDone(true)}/>;
 if(template.demo==="composition")return <IslandReferenceCreation lessonId={template.lessonId} variant={variant} onDone={()=>setDone(true)}/>;
 const chunk=dialogueChunk(template.chunk,variant),phrase=target(chunk,variant);
 if(template.demo==="imitation")return <><LessonPrompt><p>{l("Ouça e repita.","Listen and repeat.")}</p></LessonPrompt><PronunciationPractice phrase={phrase} variant={variant} itemId={"studio-exercise:"+template.id+":"+variant}/><button className="secondary" onClick={()=>setDone(true)}>{l("Concluir prévia","Finish preview")}</button></>;
 if(template.demo==="recall")return <><LessonPrompt><p>{l("Você chega a uma padaria às 9h. Cumprimente a pessoa.","You arrive at a bakery at 9 am. Greet the person.")}</p></LessonPrompt><GreetingSpeechCheck compact variant={variant} aliases={[phrase,...(variant.startsWith("es")?chunk.aliasesEs:chunk.aliasesEn)]} onBefore={()=>player.current.stop()} onAnswer={setAnswer} disabled={answer!==null}/>{answer!==null&&<p role="status">{answer==="speech:unknown"?l("Sem confirmação.","Unconfirmed."):l("Expressão reconhecida.","Phrase recognised.")}</p>}<button className="secondary" onClick={()=>setDone(true)}>{l("Concluir prévia","Finish preview")}</button></>;
 return <><LessonPrompt><LessonExpression phrase={phrase} variant={variant} meaning={support(chunk.meaning,locale)} nativeExample={{phase:template.lessonId,chunk:chunk.id,variant,phrase}} previewNative audio={<button className="secondary" disabled={audio==="playing"} onClick={()=>player.current.play(phrase,variant,setAudio)}>{l("Ouvir","Listen")}</button>}/>{audio==="fallback"&&<p role="status">{l("Áudio indisponível.","Audio unavailable.")}</p>}</LessonPrompt><button onClick={()=>{player.current.stop();setDone(true);}}>{l("Continuar","Continue")}</button></>;
}
