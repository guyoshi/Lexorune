import {ExerciseChoices,ExerciseAnswer} from "./ExerciseControls";
import {RoundAudioButton} from "./RoundAudioButton";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import {gradeCompactGreeting} from "./lib/worlds/island/greet-next";
import type {TargetLocale} from "./lib/study/core";
import {target} from "./lib/early-island";
import {LessonPrompt,LessonExpression} from "./LessonPrompt";
import {Tip} from "./Tip";
import {LessonFeedback} from "./LessonFeedback";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {microTask} from "./lib/exercise-micro-tasks";
import type {MicroTaskId,Direction,MicroTask} from "./lib/exercise-micro-tasks";
const arrows:Record<Direction,string>={straight:"↑",left:"←",right:"→"};
// Reusable, controlled teaching interaction: no account, receipt, grading authority or storage.
export function ExerciseMicroTask({id,variant,onDone,lessonId,task}:{id?:MicroTaskId;variant:TargetLocale;onDone:()=>void;lessonId?:string;task?:MicroTask}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,t=task??microTask(id!,variant,lessonId);
 const [audio,setAudio]=useState<AudioState>("idle"),[answer,setAnswer]=useState(""),[result,setResult]=useState<"correct"|"incorrect"|null>(null),[route,setRoute]=useState<Direction[]>([]),[readingAttempt,setReadingAttempt]=useState(false),[spelling,setSpelling]=useState<string|undefined>();
 const player=useRef(createCourseAudioPlayer());
 useEffect(()=>()=>player.current.stop(),[]);
 function play(){const phrases=t.audio??[];if(!phrases.length)return;setAudio("playing");const next=(i:number)=>player.current.play(phrases[i],variant,s=>{if(s==="played"&&i+1<phrases.length)next(i+1);else setAudio(s);});next(0);}
 function reset(){player.current.stop();setAudio("idle");setAnswer("");setRoute([]);setResult(null);setReadingAttempt(false);setSpelling(undefined);}
 const listening=t.kind==="listen"||t.kind==="route"&&!t.readRoute,ready=!listening||audio==="played"||audio==="fallback";
 const pos=route.reduce((p,d)=>({x:p.x+(d==="left"?-1:d==="right"?1:0),y:p.y-(d==="straight"?1:0)}),{x:2,y:2});
 function check(){if(!ready||result)return;const graded=t.activity?gradeCompactGreeting(t.activity,variant,answer):undefined;const correct=t.kind==="route"?route.length===t.route?.length&&route.every((d,i)=>d===t.route?.[i]):graded?.result==="correct";setSpelling(graded?.feedback_note==="spelling"?graded.corrected_form:undefined);setReadingAttempt(audio==="fallback");setResult(correct?"correct":"incorrect");}
 return <><LessonPrompt report={{phase:lessonId?.split(".").slice(0,2).join("."),lesson:lessonId,item:t.activity?.id??id,variant,phrase:t.model}}><p>{support(t.prompt,locale)} <Tip>{support(t.help,locale)}</Tip></p>{t.model&&<LessonExpression phrase={t.model} variant={variant}/>}
 {listening&&<><div className="audio-row" style={{justifyContent:"center"}}><RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir","Listen")} disabled={!!result&&!t.contextual} onClick={()=>{if(audio==="playing"){player.current.stop();setAudio("idle");}else play();}}/></div>{!ready&&!result&&<button className="text-button" onClick={()=>{player.current.stop();setAudio("fallback");}}>{l("Usar alternativa em texto","Use text alternative")}</button>}{audio==="fallback"&&<p role="status">{l("Alternativa em leitura, não escuta.","Reading alternative, not listening.")}</p>}</>}
 {(t.readRoute||audio==="fallback")&&<p lang={variant}>{t.audio?.join(" ")}</p>}
 </LessonPrompt>
 {ready&&t.kind==="route"&&<><div className="exercise-route-grid" role="img" aria-label={l("Posição no caminho","Position on route")+": "+pos.x+", "+pos.y}>{Array.from({length:25},(_,i)=><span key={i} aria-hidden="true" className={i===pos.y*5+pos.x?"exercise-route-marker":""}>{i===pos.y*5+pos.x?"🦊":"·"}</span>)}</div><div className="choices">{(["left","straight","right"] as const).map(d=><button key={d} className="secondary" aria-label={d==="left"?l("Esquerda","Left"):d==="right"?l("Direita","Right"):l("Em frente","Straight")} disabled={!!result||route.length===t.route?.length} onClick={()=>setRoute(r=>[...r,d])}>{arrows[d]}</button>)}</div><p aria-live="polite">{route.map(d=>arrows[d]).join(" ")} ({route.length}/{t.route?.length})</p><button className="text-button" disabled={!!result||!route.length} onClick={()=>setRoute([])}>{l("Refazer caminho","Reset route")}</button></>}
 {(ready||!!result)&&t.activity&&(t.kind==="listen"||t.kind==="choose")&&<ExerciseChoices options={t.activity.options.map(o=>({id:o.id,content:t.kind==="listen"&&!t.contextual?support(o.meaning,locale):target(o,variant),lang:t.kind==="listen"&&!t.contextual?locale:variant}))} selected={answer} disabled={!!result} onSelect={setAnswer}/>}
 {t.kind==="recall"&&<ExerciseAnswer multiline lang={variant} maxLength={240} label={l("Sua resposta","Your answer")} value={answer} disabled={!!result} onChange={setAnswer}/>}
 {result?<><LessonFeedback kind={spelling?"note":result==="incorrect"&&t.kind==="recall"?"unassessed":result} title={result==="incorrect"&&t.kind==="recall"?l("Não conseguimos confirmar. Compare com uma forma possível.","We could not confirm this. Compare with one possible form."):undefined} phrase={spelling??(t.activity?target(t.activity.chunk,variant):t.audio?.join(" "))} variant={variant}>{t.contextual&&<p lang={variant}>{t.audio?.map((sentence,i)=>{const phrase=target(t.activity!.chunk,variant),start=sentence.toLocaleLowerCase(variant).indexOf(phrase.toLocaleLowerCase(variant));return <span key={i}>{start<0?sentence:<>{sentence.slice(0,start)}<strong>{sentence.slice(start,start+phrase.length)}</strong>{sentence.slice(start+phrase.length)}</>}</span>;})}</p>}{spelling&&<p>{l("Confira a grafia no modelo.","Check the spelling in the model.")}</p>}{readingAttempt&&<p>{l("Esta tentativa contou apenas como leitura.","This attempt counted as reading only.")}</p>}{result==="incorrect"&&<p>{support(t.help,locale)}</p>}</LessonFeedback>{result==="incorrect"&&<button className="secondary" onClick={reset}>{l("Tentar novamente","Try again")}</button>}<button onClick={onDone}>{l("Continuar","Continue")}</button></>:<button disabled={!ready||(t.kind==="route"?route.length!==t.route?.length:!answer.trim())} onClick={check}>{l("Verificar","Check")}</button>}
 </>;
}
