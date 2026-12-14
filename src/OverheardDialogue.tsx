import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import type {TargetLocale} from "./lib/study/core";
import {overheardDialogues,overheardEvidence} from "./lib/worlds/island/overheard-dialogues";
import {createSpeechPlayer} from "./lib/speech";
import {RoundAudioButton} from "./RoundAudioButton";
import {ExerciseChoices} from "./ExerciseControls";
// Editorial prototype, never records mastery or calls a paid audio service.
export function OverheardDialogue({variant,known}:{variant:TargetLocale;known:ReadonlySet<string>}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,scenes=overheardDialogues(variant,known);
 const [scene,setScene]=useState(scenes[0]?.id),[supported,setSupported]=useState(true),[active,setActive]=useState(-1),[state,setState]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[answer,setAnswer]=useState<number|null>(null);
 const players=useRef([createSpeechPlayer(12000,false,undefined,0),createSpeechPlayer(12000,false,undefined,1)]),token=useRef(0);
 function stop(){token.current++;players.current.forEach(p=>p.stop());}
 function reset(){stop();setActive(-1);setState("idle");setAnswer(null);}
 useEffect(()=>()=>stop(),[]);
 useEffect(()=>{const hidden=()=>{if(document.hidden)reset();};document.addEventListener("visibilitychange",hidden);return()=>document.removeEventListener("visibilitychange",hidden);},[]);
 const data=scenes.find(s=>s.id===scene);
 if(!data)return <p>{l("Aprenda mais expressões antes de ouvir esta conversa.","Learn more phrases before listening to this conversation.")}</p>;
 function play(){if(state==="playing"){reset();return;}reset();const mine=token.current;setState("playing");const lines=data!.lines;
 const next=(i:number)=>{if(mine!==token.current)return;setActive(i);players.current[lines[i].speaker].play(lines[i].text,variant,s=>{if(mine!==token.current)return;if(s==="played"){if(i+1<lines.length)next(i+1);else{setState("played");setActive(-1);}}else if(s==="fallback"){setState("fallback");setActive(-1);}});};next(0);}
 return <section className="practice"><label>{l("Situação","Situation")}<select value={scene} onChange={e=>{reset();setScene(e.target.value);}}>{scenes.map(s=><option key={s.id} value={s.id}>{support(s.title,locale)}</option>)}</select></label>
 <div role="group" aria-label={l("Modo","Mode")}><button className="secondary" aria-pressed={supported} onClick={()=>{reset();setSupported(true);}}>{l("Com texto","With text")}</button><button className="secondary" aria-pressed={!supported} onClick={()=>{reset();setSupported(false);}}>{l("Só áudio","Audio only")}</button></div>
 <p className="hint">{l("Vozes do aparelho: duas vozes da variante quando disponíveis.","Device voices: two voices of the variety when available.")}</p>
 <div className="lesson-interlocutor"><span aria-current={active>=0&&data.lines[active].speaker===0?"true":undefined}>● {l("Pessoa A","Person A")}</span><span aria-current={active>=0&&data.lines[active].speaker===1?"true":undefined}>● {l("Pessoa B","Person B")}</span></div>
 <RoundAudioButton kind="play" active={state==="playing"} label={state==="playing"?l("Parar conversa","Stop conversation"):l("Ouvir conversa","Listen to conversation")} onClick={play}/>
 {(supported||answer!==null)&&<div lang={variant}>{data.lines.map((line,i)=><p key={i}><strong>{line.speaker===0?"A":"B"}</strong> · {line.text}{active===i&&" ◀"}</p>)}</div>}
 {state==="fallback"&&<p role="status">{l("Áudio indisponível. Tente novamente; não conta como escuta.","Audio unavailable. Try again; this does not count as listening.")}</p>}
 {state==="played"&&<><p>{support(data.question,locale)}</p><ExerciseChoices options={data.choices.map((o,i)=>({id:String(i),content:support(o,locale)}))} selected={answer===null?"":String(answer)} disabled={answer!==null} onSelect={id=>setAnswer(Number(id))}/>{answer!==null&&<p role="status">{answer===data.correct?l("Correto!","Correct!"):l("Compare com a conversa.","Compare with the conversation.")} · {overheardEvidence(true,supported)==="mixed"?l("Com apoio de leitura","With reading support"):l("Escuta independente","Independent listening")}</p>}</>}
 </section>;
}
