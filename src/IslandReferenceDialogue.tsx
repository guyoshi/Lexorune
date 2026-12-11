import {useEffect,useRef,useState} from "react";
import {ApplicationScene} from "./ApplicationScene";
import {GreetingSpeechCheck} from "./GreetingSpeechCheck";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {dialogueChunk,dialogueTurns,dialogueTurn} from "./lib/worlds/island/reference-dialogues";
import {referenceScene} from "./lib/worlds/island/reference-lessons";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import type {TargetLocale} from "./lib/study/core";
import {target} from "./lib/early-island";
type Observation={kind:"speaking"|"listening"|"reading";result:"correct"|"incorrect"|"unassessed"};
export function IslandReferenceDialogue({lessonId,variant,onDone}:{lessonId:string;variant:TargetLocale;onDone:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,turns=dialogueTurns(lessonId);
 const [index,setIndex]=useState(0),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[results,setResults]=useState<Observation[]>([]),[previousAnswer,setPreviousAnswer]=useState<string|undefined>();
 const player=useRef(createCourseAudioPlayer()),locked=useRef(false);
 useEffect(()=>()=>player.current.stop(),[]);
 useEffect(()=>{locked.current=false;},[index]);
 const turn=dialogueTurn(lessonId,index,variant,previousAnswer),scene=lessonId==="island.greet"?"information":referenceScene(lessonId,"transfer");
 const phrases=turn?.audio.map(id=>target(dialogueChunk(id,variant),variant))??[];
 const aliases=turn?.kind==="speak"?turn.answers.flatMap(id=>{const c=dialogueChunk(id,variant);return [...(variant.startsWith("es")?c.aliasesEs:c.aliasesEn),target(c,variant)];}):[];
 function play(){setAudio("playing");const next=(i:number)=>player.current.play(phrases[i],variant,state=>{if(state==="played"&&i+1<phrases.length)next(i+1);else setAudio(state);});if(phrases.length)next(0);}
 function advance(result:Observation["result"],kind:Observation["kind"],answer?:string){if(locked.current)return;locked.current=true;player.current.stop();if(index===0&&result==="correct"&&kind==="speaking"&&answer)setPreviousAnswer(answer);setResults(old=>[...old,{kind,result}]);setAudio("idle");setIndex(i=>i+1);}
 if(!turn)return <><p role="status">{l("Interações verificadas","Verified interactions")}: {results.filter(r=>r.result==="correct"&&r.kind!=="reading").length}/{turns.length}</p><p>{l("Sem avaliação oral","Without oral assessment")}: {results.filter(r=>r.result==="unassessed"||r.kind==="reading").length}</p><p className="hint">{l("Reconhecimento de fala não é uma nota de pronúncia.","Speech recognition is not a pronunciation score.")}</p><button onClick={onDone}>{l("Continuar","Continue")}</button></>;
 return <><ApplicationScene id={scene}/><p className="hint">{index+1}/{turns.length}</p><p>{support(turn.cue,locale)}</p><button onClick={play} disabled={audio==="playing"}>{audio==="played"?l("Ouvir novamente","Listen again"):l("Ouvir interlocutor","Listen to speaker")}</button>
 {audio==="fallback"&&<p role="status">{l("Áudio indisponível. Esta tentativa não confirma compreensão oral.","Audio unavailable. This attempt does not establish listening comprehension.")} <span lang={variant}>{phrases.join(" ")}</span></p>}
 {(audio==="played"||audio==="fallback")&&(turn.kind==="listen"?<div className="choices">{turn.choices.map((choice,i)=><button className="secondary" key={i} onClick={()=>advance(i===turn.correct?"correct":"incorrect",audio==="played"?"listening":"reading")}>{choice}</button>)}</div>:<GreetingSpeechCheck key={index} variant={variant} aliases={aliases} onBefore={()=>player.current.stop()} onAnswer={a=>advance(a==="speech:unknown"?"incorrect":"correct",audio==="played"?"speaking":"reading",a==="speech:unknown"?undefined:a.slice("speech:".length))}/>)}
 <button className="text-button" onClick={()=>advance("unassessed",turn.kind==="listen"?"listening":"speaking")}>{l("Continuar sem avaliar esta interação","Continue without assessing this interaction")}</button>
 <button className="text-button speech-skip-link" onClick={()=>{player.current.stop();onDone();}}>{l("Não posso gravar agora","I can't record right now")}</button></>;
}
