import {useSilent} from "./SilentMode";
import {ExerciseChoices} from "./ExerciseControls";
import {deferSpeech} from "./lib/silent-mode";
import type {SilentScope} from "./lib/silent-mode";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {RoundAudioButton} from "./RoundAudioButton";
import {PronunciationPractice} from "./PronunciationPractice";
import {ApplicationScene} from "./ApplicationScene";
import type {TargetLocale} from "./lib/study/core";
import type {NaturalExpression} from "./lib/natural-expressions";
// Normal-lesson practice; existing server run/receipt revision remains unchanged.
export function LessonNaturalExpression({entry,variant,onDone,silentScope}:{entry:NaturalExpression;variant:TargetLocale;onDone:()=>void;silentScope?:SilentScope}){
 const silent=useSilent(silentScope),[deferError,setDeferError]=useState(false);
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt;
 const [stage,setStage]=useState<"learn"|"meaning"|"speak">("learn"),[audio,setAudio]=useState("idle"),[retry,setRetry]=useState(false);
 const player=useRef(createCourseAudioPlayer());useEffect(()=>()=>player.current.stop(),[]);
 function stop(){player.current.stop();setAudio("idle");}
 function listen(){if(audio==="playing"){stop();return;}player.current.play(entry.phrase,variant,setAudio);}
 const scene=entry.phase==="island.name"?"meetup":"information";
 return <div data-natural-expression={entry.id}><h2>{l("Expressão do dia","Everyday expression")}</h2><ApplicationScene id={scene} compact/><p>{entry[stage==="learn"?"context":"transfer"][n]}</p>
 {stage==="learn"?<><div className="extra-phrase" lang={variant}>{entry.phrase}</div><RoundAudioButton kind="play" active={audio==="playing"} label={l("Ouvir expressão","Listen to phrase")} onClick={listen}/><p>{entry.meaning[n]}</p>{retry&&<p role="status">{l("Compare o significado com a situação.","Compare the meaning with the situation.")}</p>}<button onClick={()=>{stop();setStage("meaning");}}>{l("Experimentar","Try it")}</button></>:stage==="meaning"?<><RoundAudioButton kind="play" active={audio==="playing"} label={l("Ouvir expressão","Listen to phrase")} onClick={listen}/><p>{l("O que a expressão comunica?","What does the phrase communicate?")}</p>{audio==="fallback"&&<p lang={variant}>{entry.phrase}</p>}<ExerciseChoices ordered options={(entry.id.endsWith("permission")?[false,true]:[true,false]).map(correct=>({id:String(correct),content:(correct?entry.meaning:entry.other)[n]}))} selected="" onSelect={id=>{stop();if(id==="true")setStage("speak");else{setRetry(true);setStage("learn");}}}/></>:<><p>{entry.review[n]}</p>{!silent&&<PronunciationPractice phrase={entry.phrase} variant={variant} itemId={entry.id} onBefore={stop}/>}<button onClick={()=>{if(silent&&silentScope&&!deferSpeech(silentScope,[entry.id])){setDeferError(true);return;}onDone();}}>{l("Continuar","Continue")}</button></>}
 {deferError&&<p role="alert">{l("Não conseguimos salvar a fala pendente.","Could not save deferred speaking.")}</p>}<button className="text-button" onClick={()=>{stop();if(silent&&silentScope&&stage==="speak"&&!deferSpeech(silentScope,[entry.id])){setDeferError(true);return;}onDone();}}>{l("Continuar sem registrar esta prática","Continue without recording this practice")}</button></div>;
}
