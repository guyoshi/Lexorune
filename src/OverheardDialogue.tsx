import {playFeedback} from "./lib/sfx";
import {LessonPrompt} from "./LessonPrompt";
import {LexoAudioFeedback} from "./LexoAudioFeedback";
import {overheardDialogueRole} from "./lib/dialogue-casting";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import type {TargetLocale} from "./lib/study/core";
import {overheardDialogues,overheardEvidence,overheardForLesson,overheardWithText} from "./lib/worlds/island/overheard-dialogues";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {RoundAudioButton} from "./RoundAudioButton";
import {ExerciseChoices} from "./ExerciseControls";
// Practice only; stored course audio first, device fallback; no paid calls from study.
export function OverheardDialogue({variant,known,lessonId,onDone,required=false}:{variant:TargetLocale;known:ReadonlySet<string>;lessonId?:string;onDone?:()=>void;required?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,scenes=lessonId?overheardForLesson(lessonId,variant,known):overheardDialogues(variant,known);
 const [scene,setScene]=useState(scenes[0]?.id),[supported,setSupported]=useState(lessonId?overheardWithText(lessonId,variant):true),[active,setActive]=useState(-1),[state,setState]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[answer,setAnswer]=useState<number|null>(null);
 const players=useRef([createCourseAudioPlayer({voiceIndex:0}),createCourseAudioPlayer({voiceIndex:1})]),token=useRef(0);
 function stop(){token.current++;players.current.forEach(p=>p.stop());}
 function reset(){stop();setActive(-1);setState("idle");setAnswer(null);}
 useEffect(()=>()=>stop(),[]);
 useEffect(()=>{const hidden=()=>{if(document.hidden)reset();};document.addEventListener("visibilitychange",hidden);return()=>document.removeEventListener("visibilitychange",hidden);},[]);
 const data=scenes.find(s=>s.id===scene);
 if(!data)return <>{onDone&&!required?<button onClick={onDone}>{l("Continuar","Continue")}</button>:<p>{l("Ainda falta recuperar o repertório desta conversa. Volte à aula e tente novamente.","This conversation needs more taught phrases. Return to the lesson and try again.")}</p>}</>;
 function play(){if(state==="playing"){reset();return;}reset();const mine=token.current;setState("playing");const lines=data!.lines;
 const next=(i:number)=>{if(mine!==token.current)return;setActive(i);players.current[lines[i].speaker].play(lines[i].text,variant,s=>{if(mine!==token.current)return;if(s==="played"){if(i+1<lines.length)next(i+1);else{setState("played");setActive(-1);}}else if(s==="fallback"){setState("fallback");setActive(-1);}},1,overheardDialogueRole(data!.id,lines[i].speaker));};next(0);}
 return <section className="practice">{!lessonId&&<><label>{l("Situação","Situation")}<select value={scene} onChange={e=>{reset();setScene(e.target.value);}}>{scenes.map(s=><option key={s.id} value={s.id}>{support(s.title,locale)}</option>)}</select></label>
 <div role="group" aria-label={l("Modo","Mode")}><button className="secondary" aria-pressed={supported} onClick={()=>{reset();setSupported(true);}}>{l("Com texto","With text")}</button><button className="secondary" aria-pressed={!supported} onClick={()=>{reset();setSupported(false);}}>{l("Só áudio","Audio only")}</button></div></>}
 {lessonId&&<LessonPrompt><p>{supported?l("Ouça as duas pessoas e acompanhe o texto.","Listen to both speakers and follow the text."):l("Ouça a conversa e responda à pergunta.","Listen to the conversation and answer the question.")}</p></LessonPrompt>}
 {!lessonId&&<p className="hint">{l("Áudios do curso; voz do aparelho quando não houver gravação.","Course recordings; device voice when a recording is missing.")}</p>}
 <div className="lesson-interlocutor"><span aria-current={active>=0&&data.lines[active].speaker===0?"true":undefined}>● {l("Pessoa A","Person A")}</span><span aria-current={active>=0&&data.lines[active].speaker===1?"true":undefined}>● {l("Pessoa B","Person B")}</span></div>
 <RoundAudioButton kind="play" active={state==="playing"} label={state==="playing"?l("Parar conversa","Stop conversation"):l("Ouvir conversa","Listen to conversation")} onClick={play}/>
 {(supported||answer!==null)&&<div lang={variant}>{data.lines.map((line,i)=><p key={i}><strong>{line.speaker===0?"A":"B"}</strong> · {line.text}{active===i&&" ◀"}</p>)}</div>}
 {state==="fallback"&&<p role="status">{l("Áudio indisponível. Tente novamente; não conta como escuta.","Audio unavailable. Try again; this does not count as listening.")}</p>}
 {state==="played"&&<><p>{support(data.question,locale)}</p><ExerciseChoices options={data.choices.map((o,i)=>({id:String(i),content:support(o,locale)}))} selected={answer===null?"":String(answer)} disabled={answer!==null} onSelect={id=>{if(answer!==null)return;const chosen=Number(id);setAnswer(chosen);playFeedback(chosen===data.correct?"correct":"incorrect","overheard:"+data.id,"recognition");}}/>{answer!==null&&<><LexoAudioFeedback kind={answer===data.correct?"correct":"note"} temporary={answer===data.correct}>{answer===data.correct?l("Correto!","Correct!"):l("Resposta correta: ","Correct answer: ")+support(data.choices[data.correct],locale)}</LexoAudioFeedback><small>{overheardEvidence(true,supported)==="mixed"?l("Com apoio de leitura","With reading support"):l("Escuta independente","Independent listening")}</small></>}</>}
 {onDone&&state==="fallback"&&answer===null&&<button className="secondary" onClick={()=>{stop();onDone();}}>{l("Continuar sem avaliar escuta","Continue without assessing listening")}</button>}
 {onDone&&answer!==null&&<button onClick={()=>{stop();onDone();}}>{l("Continuar","Continue")}</button>}
 </section>;
}
