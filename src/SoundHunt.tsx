import {useEffect,useRef,useState} from "react";
import type {GameEngineProps} from "./lib/collections/game-engines";
import {huntRound,huntPhrase} from "./lib/collections/sound-hunt";
import type {HuntObject} from "./lib/collections/sound-hunt";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {playFeedback,prepareGameSounds} from "./lib/sfx";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import "./sound-hunt.css";
type Stage="ready"|"countdown"|"play"|"end"|"results";
const labels={water:["Água","Water"],map:["Mapa","Map"],ticket:["Passagem","Ticket"]} as const;
function ObjectArt({id,found=false}:{id:HuntObject;found?:boolean}){
 return <svg viewBox="0 0 120 100" aria-hidden="true" className={found?"hunt-found":undefined}>
 <ellipse cx="60" cy="87" rx="40" ry="7" fill="#604d38" opacity=".16"/>
 {id==="water"?<><path d="M37 18H83L77 82Q60 87 43 82Z" fill="#e1f4f8" stroke="#527c91" strokeWidth="3"/><path d="M41 43Q60 50 79 43L74 79Q60 84 46 79Z" fill="#65b4db"/><ellipse cx="60" cy="43" rx="19" ry="4" fill="#a2d9ed"/><path d="M45 25L49 66" stroke="white" strokeWidth="4" strokeLinecap="round"/></>:id==="map"?<><path d="M15 28L42 18L78 29L105 19V73L78 83L42 72L15 82Z" fill="#eed6a1" stroke="#836440" strokeWidth="3" strokeLinejoin="round"/><path d="M42 18V72M78 29V83" stroke="#af956c" strokeWidth="2"/><path d="M20 50L34 35L48 55L63 41L77 60L98 44" fill="none" stroke="#6b906b" strokeWidth="5"/><path d="M25 67Q46 42 65 65T95 37" stroke="#b8604d" strokeWidth="3" strokeDasharray="4 5" fill="none"/><circle cx="95" cy="37" r="5" fill="#b8604d"/></>:<><path d="M15 31L105 24L108 38Q96 43 110 52L112 69L22 77L20 62Q31 54 18 47Z" fill="#efb76f" stroke="#9c653f" strokeWidth="3" strokeLinejoin="round"/><path d="M80 27L86 71" stroke="#9c653f" strokeWidth="2" strokeDasharray="4 5"/><rect x="34" y="40" width="31" height="20" rx="4" fill="#ac7850"/><rect x="39" y="44" width="21" height="8" rx="2" fill="#fbe1b1"/><circle cx="41" cy="62" r="4" fill="#75513c"/><circle cx="58" cy="62" r="4" fill="#75513c"/></>}
 </svg>;
}
export default function SoundHunt({item,active,onStart,onEnd,onResults,onFinish,onAbort,onExit}:GameEngineProps){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [stage,setStage]=useState<Stage>("ready"),[count,setCount]=useState(3),[round,setRound]=useState(huntRound),[index,setIndex]=useState(0),[audio,setAudio]=useState<AudioState>("idle"),[textHelp,setTextHelp]=useState(false),[selected,setSelected]=useState<HuntObject|null>(null),[found,setFound]=useState(0),[firstTry,setFirstTry]=useState(0),[assisted,setAssisted]=useState(0);
 const player=useRef<ReturnType<typeof createCourseAudioPlayer>|null>(null),lock=useRef(false),wrong=useRef(false),attempt=useRef(0),roundId=useRef(""),callbacks=useRef({onStart,onEnd,onResults,onFinish,onAbort});
 callbacks.current={onStart,onEnd,onResults,onFinish,onAbort};
 const current=round[index],phrase=huntPhrase(current.answer,item.locale);
 function stop(){player.current?.stop();}
 function abort(){callbacks.current.onAbort?.();stop();lock.current=false;setStage("ready");setAudio("idle");}
 useEffect(()=>{const hidden=()=>{if(document.hidden)abort();};document.addEventListener("visibilitychange",hidden);return()=>{stop();document.removeEventListener("visibilitychange",hidden);};},[]);
 useEffect(()=>{if(!active)abort();},[active]);
 useEffect(()=>{if(!active||stage!=="countdown")return;const timer=setTimeout(()=>{if(count>0){if(count===1)callbacks.current.onStart();setCount(n=>n-1);}else setStage("play");},count===0?550:850);return()=>clearTimeout(timer);},[count,stage,active]);
 useEffect(()=>{if(!active||stage!=="end")return;const timer=setTimeout(()=>{callbacks.current.onResults();callbacks.current.onFinish();setStage("results");},1100);return()=>clearTimeout(timer);},[stage,active]);
 function begin(){if(!active)return;prepareGameSounds();stop();setRound(huntRound());setIndex(0);setFound(0);setFirstTry(0);setAssisted(0);setSelected(null);setAudio("idle");setTextHelp(false);lock.current=false;wrong.current=false;attempt.current=0;roundId.current=crypto.randomUUID();setCount(3);setStage("countdown");}
 function listen(){if(!active||stage!=="play"||lock.current)return;player.current??=createCourseAudioPlayer();player.current.play(phrase,item.locale,setAudio);}
 function choose(id:HuntObject){
  if(!active||stage!=="play"||lock.current||audio!=="played"&&!textHelp)return;
  stop();setSelected(id);const correct=id===current.answer;playFeedback(correct?"correct":"incorrect",roundId.current+":"+index+":"+(attempt.current++));
  if(!correct){wrong.current=true;return;}lock.current=true;setFound(n=>n+1);if(textHelp)setAssisted(n=>n+1);else if(!wrong.current)setFirstTry(n=>n+1);
 }
 function next(){if(!lock.current)return;stop();if(index+1===round.length){lock.current=false;callbacks.current.onEnd();setStage("end");return;}lock.current=false;wrong.current=false;attempt.current=0;setSelected(null);setTextHelp(false);setAudio("idle");setIndex(n=>n+1);}
 return <section className="sound-hunt" aria-label={l("Caça ao Som","Sound Hunt")}><h2>{l("Caça ao Som","Sound Hunt")}</h2>
 {stage==="ready"?<><div className="hunt-display"><ObjectArt id="map"/><RuneIcon name="sound"/></div><p>{l("Ouça e encontre o objeto. Sem pressa!","Listen and find the object. No rush!")}</p><button onClick={begin}>{l("Jogar","Play")}</button></>:stage==="countdown"?<div className="hunt-count" role="status">{count||"GO!"}</div>:stage==="end"?<div className="hunt-count hunt-end" role="status">{l("Fim!","Finished!")}</div>:stage==="results"?<div className="hunt-result"><div className="hunt-confetti" aria-hidden="true">{Array.from({length:24},(_,i)=><i key={i} style={{left:(i*37%100)+"%",animationDelay:(i%7)*.09+"s",background:["#e2af4c","#8269c1","#55b6a2","#e97c79"][i%4]}}/>)}</div><div className="hunt-result-medal"><ObjectArt id="map"/><RuneIcon name="check"/></div><h3>{l("Tesouros encontrados!","Treasures found!")}</h3><strong className="hunt-result-score">{found}/{round.length}</strong><div className="hunt-result-stats"><p><RuneIcon name="sound"/><span>{firstTry} {l("acertos de primeira sem texto","first-try answers without text")}</span></p><p><RuneIcon name="book"/><span>{assisted} {l("com apoio escrito","with text support")}</span></p></div><button onClick={begin}>{l("Jogar novamente","Play again")}</button>{onExit&&<button className="secondary" onClick={onExit}>{l("Voltar ao salão","Back to game hall")}</button>}</div>:<>
 <div className="hunt-progress"><progress value={found} max={round.length} aria-label={l("Objetos encontrados","Objects found")}/><strong>{found}/{round.length}</strong></div>
 <button className="hunt-listen secondary" type="button" disabled={audio==="playing"||lock.current} onClick={listen} aria-label={l("Ouvir pista","Listen to clue")}><RuneIcon name="sound"/>{l(audio==="playing"?"Ouvindo…":"Ouvir",audio==="playing"?"Listening…":"Listen")}</button>
 {audio==="fallback"&&<p role="status">{l("Áudio indisponível. Tente de novo ou use texto.","Audio unavailable. Retry or use text.")}</p>}
 {!textHelp&&!lock.current&&<button className="text-button" onClick={()=>{stop();setAudio("idle");setTextHelp(true);}}>{l("Usar texto","Use text")}</button>}
 {textHelp&&<p lang={item.locale}>{phrase}</p>}
 <div className="hunt-objects">{current.options.map(id=><button key={id} type="button" data-sfx="none" data-haptic="none" disabled={lock.current||audio!=="played"&&!textHelp} className={"secondary hunt-object"+(selected===id?(id===current.answer?" found":" missed"):"")} aria-label={l(labels[id][0],labels[id][1])} onClick={()=>choose(id)}><ObjectArt id={id} found={lock.current&&selected===id}/>{selected===id&&<RuneIcon name={id===current.answer?"check":"repeat"}/>}</button>)}</div>
 {selected&&<p role="status">{selected===current.answer?l("Encontrou!","Found it!"):l("Tente outro objeto.","Try another object.")}</p>}
 {lock.current&&<button onClick={next}>{l("Continuar","Continue")}</button>}
 </>}
 </section>;
}
