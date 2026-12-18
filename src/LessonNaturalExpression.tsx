import {useSilent} from "./SilentMode";
import {StandardLessonTemplate} from "./StandardLessonTemplate";
import type {AudioState} from "./lib/speech";
import {deferSpeech} from "./lib/silent-mode";
import type {SilentScope} from "./lib/silent-mode";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {ApplicationScene} from "./ApplicationScene";
import type {TargetLocale} from "./lib/study/core";
import type {NaturalExpression} from "./lib/natural-expressions";
// Normal-lesson practice; existing server run/receipt revision remains unchanged.
export function LessonNaturalExpression({entry,variant,onDone,silentScope}:{entry:NaturalExpression;variant:TargetLocale;onDone:()=>void;silentScope?:SilentScope}){
 const silent=useSilent(silentScope),[deferError,setDeferError]=useState(false);
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt;
 const [stage,setStage]=useState<"learn"|"meaning"|"speak">("learn"),[audio,setAudio]=useState<AudioState>("idle"),[retry,setRetry]=useState(false),[answer,setAnswer]=useState(""),[recordingReady,setRecordingReady]=useState(false);
 const player=useRef(createCourseAudioPlayer());useEffect(()=>()=>player.current.stop(),[]);
 function stop(){player.current.stop();setAudio("idle");}
 function listen(){if(audio==="playing"){stop();return;}player.current.play(entry.phrase,variant,setAudio);}
 const scene=entry.phase==="island.name"?"meetup":"information";
 function conclude(){stop();if(silent&&silentScope&&stage==="speak"&&!deferSpeech(silentScope,[entry.id])){setDeferError(true);return;}onDone();}
 function submit(value:string){if(stage==="learn"){stop();setAnswer("");setStage("meaning");}else if(stage==="meaning"){stop();setAnswer("");if(value==="true")setStage("speak");else{setRetry(true);setStage("learn");}}else if(value==="skip"||recordingReady&&!silent)conclude();}
 return <div data-natural-expression={entry.id}><h2>{l("Expressão do dia","Everyday expression")}</h2><StandardLessonTemplate kind={stage==="learn"?"discover":stage==="meaning"?"listen":"repeat"} mode="practice" variant={variant} itemId={entry.id} stepKey={entry.id+":"+stage} phrase={entry.phrase} meaning={entry.meaning[n]} prompt={<><ApplicationScene id={scene} compact/><p>{entry[stage==="learn"?"context":"transfer"][n]}</p>{stage==="learn"&&retry&&<p role="status">{l("Compare o significado com a situação.","Compare the meaning with the situation.")}</p>}{stage==="meaning"&&<p>{l("O que a expressão comunica?","What does the phrase communicate?")}</p>}{stage==="speak"&&<p>{entry.review[n]}</p>}</>} answer={answer} audio={audio} silent={silent} recordingReady={recordingReady} options={(entry.id.endsWith("permission")?[false,true]:[true,false]).map(correct=>({id:String(correct),content:(correct?entry.meaning:entry.other)[n]}))} onPlay={listen} onStop={stop} onText={()=>{stop();setAudio("fallback");}} onAnswer={setAnswer} onRecordingReady={setRecordingReady} onSubmit={submit} onContinue={conclude}/>
 {deferError&&<p role="alert">{l("Não conseguimos salvar a fala pendente.","Could not save deferred speaking.")}</p>}<button className="text-button" onClick={conclude}>{l("Continuar sem registrar esta prática","Continue without recording this practice")}</button></div>;
}
