import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import type {TargetLocale} from "./lib/study/core";
import type {ExpandedTask,ExpandedVerdict} from "./lib/expanded-exercises";
import {compareExpandedAnswer} from "./lib/expanded-exercises";
import {LessonPrompt} from "./LessonPrompt";
import {LessonFeedback} from "./LessonFeedback";
import {ExerciseAnswer,ExerciseChoices} from "./ExerciseControls";
import {RoundAudioButton} from "./RoundAudioButton";
import {GreetingSpeechCheck} from "./GreetingSpeechCheck";
import {ApplicationScene} from "./ApplicationScene";
import {Tip} from "./Tip";
import {ReportFlag} from "./ReportFlag";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import "./expanded-exercise.css";

// One visual component for every world and all I-099 candidates.
// Illustrations are semantic, original vector cues, not answer text.
function Scene({id}:{id:string}){
 const {locale}=useUi(),en=locale==="en-GB";
 if(!["dog","blue-pen","book-on-table"].includes(id))return <ApplicationScene id={id} compact/>;
 const label=id==="dog"?(en?"A dog":"Um cachorro"):id==="blue-pen"?(en?"A blue pen":"Uma caneta azul"):(en?"A book on a table":"Um livro sobre uma mesa");
 return <div className="reported-media"><svg className="expanded-scene" viewBox="0 0 320 144" role="img" aria-label={label}>
 <rect width="320" height="144" rx="18" fill="#d9e8dc"/>
 <ellipse cx="160" cy="125" rx="92" ry="9" fill="#678f86" opacity=".22"/>
 {id==="dog"&&<g stroke="#725747" strokeWidth="3" strokeLinejoin="round"><ellipse cx="168" cy="90" rx="49" ry="31" fill="#d5a26d"/><path d="M206 87q43-32 31-47" fill="none" strokeLinecap="round" strokeWidth="10"/><path d="M138 103v18h12l9-21m31 1v20h12l4-21" fill="#d5a26d"/><circle cx="125" cy="64" r="31" fill="#efc48e"/><path d="M104 39q-33-2-29 40 14 18 27-4m36-37q28 4 22 40-12 15-24-5" fill="#a87856"/><ellipse cx="116" cy="74" rx="19" ry="13" fill="#f3d9b8"/><circle cx="111" cy="65" r="3" fill="#544033"/><circle cx="137" cy="61" r="4" fill="#544033"/><ellipse cx="102" cy="72" rx="6" ry="4" fill="#544033"/><path d="M109 93h30" stroke="#477c90" strokeWidth="6"/></g>}
 {id==="blue-pen"&&<g transform="rotate(-25 160 72)" stroke="#34576a" strokeWidth="2"><rect x="74" y="58" width="160" height="25" rx="9" fill="#2f83bc"/><rect x="77" y="62" width="122" height="4" rx="2" fill="#9cdaf6"/><path d="M234 58l30 13-30 12Z" fill="#ced2d3"/><path d="M257 67l7 4-7 4Z" fill="#34576a"/><path d="M88 51h42v8" fill="none" strokeWidth="4"/></g>}
 {id==="book-on-table"&&<g stroke="#795b4b" strokeWidth="3" strokeLinejoin="round"><path d="M91 87h12v36H91zm126 0h12v36h-12z" fill="#a9835e"/><rect x="71" y="74" width="178" height="15" rx="4" fill="#d0a47c"/><path d="M127 38l66 5 15 24-76-5Z" fill="#4a8f9b"/><path d="M132 62l76 5-5 8-76-5Z" fill="#f4ecce"/><path d="M127 38v32l5-8" fill="#367382"/></g>}
 </svg><ReportFlag kind="image" asset={"expanded-scene:"+id} className="report-media-corner"/></div>;
}
export function ExpandedExercise({task,variant,onDone,lessonId}:{task:ExpandedTask;variant:TargetLocale;onDone:()=>void;lessonId?:string}){
 const [step,setStep]=useState(0);
 const current=task.steps?.[step]??task;
 return <ExpandedExerciseStep key={current.id} task={current} variant={variant} lessonId={lessonId} progress={task.steps?[step+1,task.steps.length]:undefined} onDone={()=>{if(task.steps&&step+1<task.steps.length)setStep(i=>i+1);else onDone();}}/>;
}
function ExpandedExerciseStep({task,variant,onDone,progress,lessonId}:{task:ExpandedTask;variant:TargetLocale;onDone:()=>void;progress?:[number,number];lessonId?:string}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [answer,setAnswer]=useState(""),[audio,setAudio]=useState<AudioState>("idle"),[result,setResult]=useState<ExpandedVerdict|null>(null),[readFallback,setReadFallback]=useState(false),[stimulusSeen,setStimulusSeen]=useState(!task.stimulus),[typedAlternative,setTypedAlternative]=useState(false);
 const player=useRef(createCourseAudioPlayer());
 const seq=useRef(0);
 useEffect(()=>()=>{seq.current++;player.current.stop();},[]);
 function stop(){seq.current++;player.current.stop();setAudio("idle");}
 function play(){
  if(!task.audio?.length)return;
  stop();const token=seq.current;setAudio("playing");setReadFallback(false);
  const next=(i:number)=>player.current.play(task.audio![i],variant,s=>{if(token!==seq.current)return;if(s==="played"&&i+1<task.audio!.length)next(i+1);else setAudio(s);});next(0);
 }
 function check(value:string){
  if(result)return;setAnswer(value);setResult(readFallback?"unassessed":compareExpandedAnswer(task,value,variant));stop();
 }
 const ready=!task.audio?.length||audio==="played"||readFallback;
 const isDictation=task.model==="smart-dictation";
 if(task.mode==="blocked")return <div className="expanded-exercise" data-expanded-model={task.model}><LessonPrompt><p>{support(task.prompt,locale)}</p><Tip kind="info" important>{l("A gravação simultânea não está liberada: falta comprovar microfone ativo, sincronização e isolamento do áudio em aparelhos reais. O cancelamento de eco sozinho não garante isso.","Simultaneous recording is disabled until active microphone capture, synchronisation and audio isolation are verified on real devices. Echo cancellation alone cannot guarantee this.")}</Tip></LessonPrompt><p role="status">{l("Validação técnica pendente.","Technical validation pending.")}</p><button className="secondary" onClick={onDone}>{l("Voltar","Back")}</button></div>;
 if(!stimulusSeen)return <div className="expanded-exercise" data-expanded-model={task.model}><LessonPrompt><p>{l("Leia a situação.","Read the situation.")}</p><p className="expanded-passage" lang={variant}>{task.stimulus}</p></LessonPrompt><button className="lesson-primary" onClick={()=>setStimulusSeen(true)}>{l("Recontar sem modelo","Retell without the model")}</button></div>;
 return <div className="expanded-exercise" data-expanded-model={task.model}>
 {progress&&<progress value={progress[0]} max={progress[1]} aria-label={l("Progresso","Progress")}/>}
 <LessonPrompt report={{phase:lessonId?.split(".").slice(0,2).join("."),lesson:lessonId,item:task.id,variant}}>{task.scene&&<Scene id={task.scene}/>}<p>{support(task.prompt,locale)}</p>{task.cue&&<p className="expanded-cue" lang={variant}>{task.cue}</p>}
 {task.passage&&<p className="expanded-passage" lang={variant}>{task.passage}</p>}
 {task.audio?.length?<div className="audio-row expanded-audio"><RoundAudioButton kind="play" label={audio==="playing"?l("Parar","Stop"):l("Ouvir","Listen")} active={audio==="playing"} disabled={!!result} onClick={audio==="playing"?stop:play}/><Tip kind={audio==="fallback"?"info":"help"} important={audio==="fallback"}>{audio==="fallback"?l("Áudio indisponível. Tente novamente.","Audio unavailable. Try again."):l("Ouça antes de responder. Você pode repetir.","Listen before answering. You can replay.")}</Tip></div>:null}
 {audio==="fallback"&&!result&&!isDictation&&task.model!=="phonetic-contrast"&&<button className="text-button" onClick={()=>setReadFallback(true)}>{l("Ler em vez de ouvir","Read instead of listening")}</button>}
 {readFallback&&<p className="expanded-passage" lang={variant}>{task.audio?.join(" ")}</p>}
 </LessonPrompt>
 {!result&&ready&&task.mode==="choice"&&<ExerciseChoices options={(task.options??[]).map(x=>({id:x,content:x,lang:variant}))} selected={answer} onSelect={setAnswer}/>}
 {!result&&ready&&task.mode==="text"&&<ExerciseAnswer value={answer} onChange={setAnswer} label={l("Sua resposta","Your answer")} lang={variant} multiline={!!task.open} rows={2} maxLength={300} onEnter={()=>check(answer)}/>}
 {!result&&ready&&task.mode==="oral"&&!typedAlternative&&<GreetingSpeechCheck variant={variant} aliases={task.expected} reportUnmatched compact onBefore={stop} onAnswer={value=>{if(value==="speech:unknown"){setResult("unassessed");return;}check(value.replace(/^speech:/,""));}}/>}
 {!result&&task.mode==="oral"&&!typedAlternative&&task.model==="oral-retelling"&&<button className="text-button" onClick={()=>{stop();setTypedAlternative(true);}}>{l("Praticar por escrito","Practise in writing")}</button>}
 {!result&&typedAlternative&&<><ExerciseAnswer value={answer} onChange={setAnswer} label={l("Seu relato","Your account")} lang={variant} multiline rows={3} maxLength={300}/><button className="lesson-primary" disabled={!answer.trim()} onClick={()=>check(answer)}>{l("Verificar","Check")}</button><small>{l("Prática escrita, não oral.","Written practice, not speaking.")}</small></>}
 {!result&&task.mode!=="oral"&&<button className="lesson-primary" disabled={!ready||!answer.trim()} onClick={()=>check(answer)}>{l("Verificar","Check")}</button>}
 {!result&&(task.mode==="oral"||audio==="fallback")&&<button className="text-button" onClick={()=>{stop();setResult("unassessed");}}>{l("Comparar sem avaliação","Compare without assessment")}</button>}
 {result&&<><LessonFeedback audio={!!task.audio?.length||task.mode==="oral"} variant={variant} kind={result==="correct"?"correct":result==="incorrect"?"incorrect":"unassessed"} title={result==="compare"?l("Compare sua resposta","Compare your answer"):result==="unassessed"?l("Sem avaliação","Not assessed"):undefined}>
 <div className="expanded-comparison">{answer&&<div><small>{l("Sua resposta","Your answer")}</small><p lang={variant}>{answer}</p></div>}<div><small>{task.open?l("Uma resposta possível","One possible answer"):l("Resposta esperada","Expected answer")}</small>{task.examples.map(x=><p key={x} lang={variant}>{x}</p>)}</div></div>
 {result==="compare"&&<small>{l("Outra resposta pode estar correta. O sistema não conseguiu confirmá-la.","Another answer may be correct. The system could not confirm it.")}</small>}
 {typedAlternative&&<small>{l("Prática escrita, não evidência oral.","Written practice, not oral evidence.")}</small>}
 {readFallback&&<small>{l("Alternativa em leitura, não escuta.","Reading alternative, not listening.")}</small>}
 </LessonFeedback><button className="lesson-primary" onClick={onDone}>{l("Continuar","Continue")}</button></>}
 </div>;
}
