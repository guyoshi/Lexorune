import {RoundAudioButton} from "./RoundAudioButton";
import {phraseWaveform} from "./lib/audio-waveform";
import {useEffect,useMemo,useRef,useState} from "react";
import type {TargetLocale} from "./lib/study/core";
import {normaliseStudyAnswer,support} from "./lib/study/core";
import {villageGuardianReference} from "./lib/worlds/village/guardian";
import {ExerciseAnswer} from "./ExerciseControls";
import {guardianReference,readingReference} from "./lib/worlds/island/reference-checkpoints";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {ApplicationScene} from "./ApplicationScene";
import {GuardianResults} from "./GuardianResults";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {IslandGuardianCinematic} from "./IslandGuardianCinematic";
import {SpeechRecallCheck} from "./SpeechRecallCheck";
import {GuardianIntentSpeech} from "./GuardianIntentSpeech";
import {gradeGuardianIntent} from "../supabase/functions/_shared/guardian-intent";
import {useUi} from "./lib/i18n";
import {target} from "./lib/early-island";
type Result={phase:string;modality:string;correct:boolean|null;audioTurn?:boolean};
export function IslandCheckpointPreview({variant,world="island"}:{variant:TargetLocale;world?:"island"|"village"}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [mode,setMode]=useState<"reading"|"guardian"|null>(null),[form,setForm]=useState(0),[index,setIndex]=useState(0),[value,setValue]=useState(""),[results,setResults]=useState<Result[]>([]),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle");
 const [modelProgress,setModelProgress]=useState<number|null>(null),[modelPeaks,setModelPeaks]=useState<number[]|null>(null);
 const player=useRef(createCourseAudioPlayer()),locked=useRef(false);
 const [showResults,setShowResults]=useState(false),[cinematic,setCinematic]=useState<"arrival"|"rescue"|null>(null);
 const tasks=useMemo(()=>world==="village"?villageGuardianReference(form,variant):mode==="guardian"?guardianReference(form,variant):readingReference(form,variant),[mode,form,variant,world]);
 const task=tasks[index],es=variant.startsWith("es");
 useEffect(()=>()=>player.current.stop(),[]);
 useEffect(()=>{player.current.stop();setMode(null);setCinematic(null);setIndex(0);setResults([]);setValue("");setAudio("idle");locked.current=false;},[variant,world]);
 useEffect(()=>{locked.current=false;},[index,mode,form]);
 const start=(m:"reading"|"guardian")=>{player.current.stop();setMode(m);setIndex(0);setValue("");setResults([]);setAudio("idle");locked.current=false;};
 const advance=(correct:boolean|null,modality=task.modality)=>{if(locked.current)return;locked.current=true;player.current.stop();setResults(r=>[...r,{phase:task.phase,modality,correct,audioTurn:!!task.interaction&&audio==="played"&&modality==="speaking"&&correct!==null}]);setValue("");setAudio("idle");setIndex(i=>i+1);};
 useEffect(()=>{setModelPeaks(null);setModelProgress(null);},[index,mode,form,variant,world]);
 const aliases=task?(es?task.chunk.aliasesEs:task.chunk.aliasesEn):[];
 const listenPhrases=task?.audioSequence?.map(c=>es?c.es:c.en)??(task?[target(task.chunk,variant)]:[]);
 function playListening(){setAudio("playing");const next=(i:number)=>player.current.play(listenPhrases[i],variant,state=>{if(state==="played"&&i+1<listenPhrases.length)next(i+1);else setAudio(state);});if(listenPhrases.length)next(0);}
 const stimulus=task?.interaction?(es?task.interaction.audio.es:task.interaction.audio.en):null;
 const model=stimulus?{levels:modelPeaks??phraseWaveform(stimulus),progress:modelProgress,active:audio==="playing",label:audio==="playing"?l("Parar áudio","Stop audio"):audio==="played"?l("Ouvir novamente","Listen again"):l("Ouvir interlocutor","Listen to speaker"),onPlay:()=>{if(audio==="playing"){player.current.stop();setAudio("idle");}else player.current.play(stimulus,variant,setAudio,1,undefined,{onProgress:setModelProgress,onWaveform:setModelPeaks});}}:undefined;
 const count=results.filter(r=>r.correct===true).length,graded=results.filter(r=>r.correct!==null).length;
 const complete=results.length===tasks.length&&results.every((r,i)=>r.correct===true&&r.modality===tasks[i].modality&&(r.modality!=="speaking"||!tasks[i].interaction||r.audioTurn===true));
 if(cinematic)return <IslandGuardianCinematic world={world} key={world+":"+variant+":"+cinematic} variant={variant} kind={cinematic} onDone={()=>{const was=cinematic;setCinematic(null);if(was==="arrival")start("guardian");}}/>;
 return <div className="studio-card">{!mode&&<><h4>{world==="village"?l("Guardião da Vila","Village Guardian"):l("Leitura e guardião do porto","Reading and harbour guardian")}</h4><Tip kind="info">{l("Prévia independente. Não desbloqueia fases nem grava evidência na conta.","Independent preview. Does not unlock phases or save account evidence.")}</Tip></>}
 {!mode?<><label>{l("Versão","Form")}<select value={form} onChange={e=>setForm(Number(e.target.value))}><option value={0}>A</option><option value={1}>B</option><option value={2}>C</option><option value={3}>D</option></select></label>{world==="island"&&<button onClick={()=>start("reading")}>{l("Praticar leitura","Practise reading")}</button>}<button className="secondary" onClick={()=>setCinematic("arrival")}>{l("Testar guardião","Test guardian")}</button><button type="button" className="secondary" onClick={()=>setCinematic("rescue")}>{l("Simular resgate e próximo mundo","Simulate rescue and next world")}</button></>:task?<div>
 <progress value={index} max={tasks.length} aria-label={l("Progresso da prova","Assessment progress")}/><ApplicationScene compact id={mode==="guardian"&&["map","help","walk"].includes(task.scene)?"street":task.scene}/>
 {task.passage&&<blockquote lang={variant} style={{whiteSpace:"pre-line"}}>{es?task.passage.es:task.passage.en}</blockquote>}
 <p>{task.interaction?support(task.interaction.cue,locale):task.question?(es?task.question.es:task.question.en):support(task.prompt,locale)} <Tip>{task.modality==="speaking"?l("Ouça e responda no idioma. Você pode ouvir novamente.","Listen and reply in the language. You can listen again."):task.modality==="listening"?l("Ouça antes de escolher. Você pode repetir o áudio.","Listen before choosing. You can replay the audio."):l("Responda com o que compreendeu. Não há modelo de resposta.","Answer with what you understood. There is no model answer.")}</Tip></p>
 {task.modality==="listening"?<><RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):audio==="played"?l("Ouvir novamente","Listen again"):l("Ouvir","Listen")} onClick={()=>{if(audio==="playing"){player.current.stop();setAudio("idle");}else playListening();}}/>{audio!=="played"&&audio!=="fallback"&&<button className="text-button" onClick={()=>{player.current.stop();setAudio("fallback");}}>{l("Não posso ouvir agora","I can’t listen now")}</button>}{audio==="fallback"?<p>{l("Sem áudio: conta apenas como leitura.","No audio: counts as reading only.")} <strong lang={variant}>{listenPhrases.join(" ")}</strong></p>:null}{(audio==="played"||audio==="fallback")&&task.options?.map(o=><button className="secondary" key={o.id} aria-label={task.visualChoices?.[o.id]??support(o.meaning,locale)} onClick={()=>advance(o.id===task.chunk.id,audio==="fallback"?"reading":"listening")}>{task.visualChoices?.[o.id]??support(o.meaning,locale)}</button>)}</>:task.modality==="speaking"?<><div><SpeechRecallCheck compact model={model} recordEnabled={!task.interaction||audio==="played"||audio==="fallback"} wrongCounts={world==="island"&&mode==="guardian"} reportUnmatched={world==="village"} key={task.id} variant={variant} aliases={aliases} onBefore={()=>player.current.stop()} onAnswer={a=>advance(world==="village"?(a==="speech:unknown"||!aliases.some(x=>normaliseStudyAnswer(x)===normaliseStudyAnswer(a.replace(/^speech:/,"")))?null:true):a==="speech:unknown"?false:true,task.interaction&&audio!=="played"?"reading":"speaking")} evaluate={world==="island"&&mode==="guardian"?(text)=>gradeGuardianIntent(form,index,variant,text)==="correct":undefined}/></div>{task.interaction&&audio==="fallback"&&<p role="status">{l("Sem áudio: interação oral não comprovada.","No audio: spoken interaction not established.")} <strong lang={variant}>{es?task.interaction.audio.es:task.interaction.audio.en}</strong></p>}{world==="island"&&mode==="guardian"&&task.interaction&&audio==="played"&&<GuardianIntentSpeech key={"hybrid:"+task.id} variant={variant} form={form} ordinal={index} onBefore={()=>player.current.stop()} onResult={r=>{if(r!=="uncertain")advance(r==="correct");}}/>}<button className="text-button" onClick={()=>advance(null)}>{l("Continuar sem avaliar fala","Continue without speech assessment")}</button></>:<form onSubmit={e=>{e.preventDefault();advance(aliases.some(a=>normaliseStudyAnswer(a)===normaliseStudyAnswer(value)));}}><ExerciseAnswer label={l("Sua resposta","Your answer")} lang={variant} value={value} onChange={setValue}/><button disabled={!value.trim()}>{l("Responder","Answer")}</button></form>}
 <button className="text-button" onClick={()=>{player.current.stop();setMode(null);}}>{l("Sair da prévia","Leave preview")}</button></div>:<><p>{complete?l("Simulação concluída!","Simulation completed!"):l("Ainda não foi desta vez. Dá para tentar de novo.","Not this time. You can try again.")}</p><p className="score">{count}/{tasks.length}</p>{!showResults&&<button className="secondary" onClick={()=>setShowResults(true)}>{l("Ver resultados","See results")}</button>}{showResults&&<GuardianResults results={results.map((r,i)=>({ordinal:i,result:r.correct===true?"correct":r.correct===false?"incorrect":"ungraded",modality:r.modality,phase:r.phase}))} l={l} onBack={()=>setShowResults(false)}/>}<button onClick={()=>setMode(null)}>{l("Voltar","Back")}</button></>}
 </div>;
}
