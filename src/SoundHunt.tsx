import {referenceUnit,regionalUnit} from "./lib/worlds/island/reference-units";
import {useEffect,useMemo,useRef,useState} from "react";
import type {GameEngineProps} from "./lib/collections/game-engines";
import {huntRoundForPool,huntRound,huntRound2,huntPhrase,shuffled,isHunt2,parseHunt,huntLabel2} from "./lib/collections/sound-hunt";
import type {HuntObject} from "./lib/collections/sound-hunt";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {playFeedback,playSfx,prepareGameSounds} from "./lib/sfx";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {perfLite} from "./lib/performance";
import "./sound-hunt.css";
type Stage="ready"|"countdown"|"play"|"end"|"results";
const labels={water:["Água","Water"],map:["Mapa","Map"],ticket:["Passagem","Ticket"]} as const;
const palette:Record<string,string>={red:"#d9503f",blue:"#3f7fd0",green:"#4f9d5a",black:"#3a3540",brown:"#8a5a3a"};
const base:Record<string,string>={book:"#8269c1",pen:"#e2af4c",key:"#d9a93f",bag:"#c9a46c",phone:"#4b4658",wallet:"#9a6b4a",coat:"#4d9a9a",notebook:"#f1e2b8"};
function Shape({obj,fill}:{obj:string;fill:string}){
 const line="#3b2c3d",w={stroke:line,strokeWidth:3,strokeLinejoin:"round" as const,strokeLinecap:"round" as const};
 switch(obj){
  case "book":return <><rect x="26" y="14" width="68" height="70" rx="5" fill={fill} {...w}/><rect x="34" y="14" width="6" height="70" fill="#0002"/><rect x="46" y="28" width="38" height="12" rx="3" fill="#fff8" /><path d="M46 52h38M46 62h28" stroke="#fff9" strokeWidth="4" strokeLinecap="round"/></>;
  case "pen":return <g transform="rotate(-32 60 50)"><rect x="52" y="6" width="16" height="64" rx="6" fill={fill} {...w}/><path d="M52 70h16l-8 20z" fill="#f3e0c0" {...w}/><path d="M60 82v8" stroke={line} strokeWidth="3"/><rect x="52" y="6" width="16" height="12" rx="5" fill="#0003"/></g>;
  case "key":return <><circle cx="38" cy="38" r="20" fill={fill} {...w}/><circle cx="38" cy="38" r="8" fill="#fff7de" {...w}/><path d="M56 44L100 76" stroke={line} strokeWidth="16" strokeLinecap="round"/><path d="M56 44L100 76" stroke={fill} strokeWidth="9" strokeLinecap="round"/><path d="M84 64l4-9M94 71l4-9" stroke={line} strokeWidth="5" strokeLinecap="round"/></>;
  case "bag":return <><path d="M42 30Q42 8 60 8T78 30" fill="none" stroke={line} strokeWidth="7" strokeLinecap="round"/><path d="M30 28h60l8 56H22z" fill={fill} {...w}/><path d="M36 44h48" stroke="#0003" strokeWidth="3"/><rect x="48" y="50" width="24" height="16" rx="4" fill="#fff6" {...w}/></>;
  case "phone":return <><rect x="38" y="6" width="44" height="80" rx="9" fill={fill} {...w}/><rect x="43" y="16" width="34" height="56" rx="3" fill="#bfe3f2"/><circle cx="60" cy="79" r="3.5" fill="#fff9"/><path d="M48 24l12 12" stroke="#fff9" strokeWidth="3" strokeLinecap="round"/></>;
  case "wallet":return <><rect x="18" y="22" width="84" height="58" rx="9" fill={fill} {...w}/><path d="M18 40h84" stroke="#0003" strokeWidth="3"/><rect x="74" y="46" width="28" height="20" rx="6" fill="#fff8" {...w}/><circle cx="88" cy="56" r="3.5" fill={line}/></>;
  case "coat":return <><path d="M38 12l22 10 22-10 20 14-8 56H70V44H50v38H26l-8-56z" fill={fill} {...w}/><path d="M60 22v60" stroke="#0003" strokeWidth="3"/><circle cx="55" cy="40" r="2.6" fill={line}/><circle cx="55" cy="56" r="2.6" fill={line}/><circle cx="55" cy="72" r="2.6" fill={line}/></>;
  default:return <><rect x="28" y="12" width="66" height="74" rx="6" fill={fill} {...w}/><path d="M28 28h66M28 44h66M28 60h66" stroke="#0003" strokeWidth="2"/><g fill="#fff" {...w} strokeWidth={2.4}>{[22,38,54,70].map(y=><circle key={y} cx="28" cy={y} r="4.5"/>)}</g></>;
 }
}
function ObjectArt2({id,found=false}:{id:string;found?:boolean}){
 const {obj,color,size}=parseHunt(id),fill=color?palette[color]:base[obj],k=size==="small"?.62:size==="big"?1.05:.86;
 return <svg viewBox="0 0 120 100" aria-hidden="true" className={found?"hunt-found":undefined}><ellipse cx="60" cy="90" rx={38*k} ry="6" fill="#604d38" opacity=".18"/><g transform={`translate(60 90) scale(${k}) translate(-60 -90)`}><Shape obj={obj} fill={fill}/></g></svg>;
}
function ObjectArt({id,found=false}:{id:string;found?:boolean}){
 if(isHunt2(id))return <ObjectArt2 id={id} found={found}/>;
 return <svg viewBox="0 0 120 100" aria-hidden="true" className={found?"hunt-found":undefined}>
 <ellipse cx="60" cy="87" rx="40" ry="7" fill="#604d38" opacity=".16"/>
 {id==="water"?<><path d="M37 18H83L77 82Q60 87 43 82Z" fill="#e1f4f8" stroke="#527c91" strokeWidth="3"/><path d="M41 43Q60 50 79 43L74 79Q60 84 46 79Z" fill="#65b4db"/><ellipse cx="60" cy="43" rx="19" ry="4" fill="#a2d9ed"/><path d="M45 25L49 66" stroke="white" strokeWidth="4" strokeLinecap="round"/></>:id==="map"?<><path d="M15 28L42 18L78 29L105 19V73L78 83L42 72L15 82Z" fill="#eed6a1" stroke="#836440" strokeWidth="3" strokeLinejoin="round"/><path d="M42 18V72M78 29V83" stroke="#af956c" strokeWidth="2"/><path d="M20 50L34 35L48 55L63 41L77 60L98 44" fill="none" stroke="#6b906b" strokeWidth="5"/><path d="M25 67Q46 42 65 65T95 37" stroke="#b8604d" strokeWidth="3" strokeDasharray="4 5" fill="none"/><circle cx="95" cy="37" r="5" fill="#b8604d"/></>:<><path d="M15 31L105 24L108 38Q96 43 110 52L112 69L22 77L20 62Q31 54 18 47Z" fill="#efb76f" stroke="#9c653f" strokeWidth="3" strokeLinejoin="round"/><path d="M80 27L86 71" stroke="#9c653f" strokeWidth="2" strokeDasharray="4 5"/><rect x="34" y="40" width="31" height="20" rx="4" fill="#ac7850"/><rect x="39" y="44" width="21" height="8" rx="2" fill="#fbe1b1"/><circle cx="41" cy="62" r="4" fill="#75513c"/><circle cx="58" cy="62" r="4" fill="#75513c"/></>}
 </svg>;
}
const slots=[[17,60],[50,66],[83,58],[30,84],[70,86]] as const;
const spark=Array.from({length:8},(_,i)=>i);
function Scene(){
 return <svg className="hunt-scene-bg" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="hs-sky" x2="0" y2="1"><stop stopColor="#2f4a63"/><stop offset=".55" stopColor="#7a5c8c"/><stop offset="1" stopColor="#e0a77a"/></linearGradient><linearGradient id="hs-floor" x2="0" y2="1"><stop stopColor="#8a6644"/><stop offset="1" stopColor="#5f4530"/></linearGradient></defs>
 <rect width="360" height="300" fill="url(#hs-sky)"/>
 <g fill="#fff6d2" opacity=".85"><circle cx="40" cy="30" r="1.6"/><circle cx="110" cy="52" r="1.2"/><circle cx="250" cy="24" r="1.6"/><circle cx="318" cy="60" r="1.2"/><circle cx="190" cy="40" r="1.2"/></g>
 <circle cx="290" cy="46" r="20" fill="#fbeab8"/><circle cx="298" cy="41" r="18" fill="#7a5c8c" opacity=".35"/>
 <path d="M0 140Q60 100 120 130T240 118T360 132V190H0Z" fill="#40506f"/>
 <rect x="20" y="96" width="70" height="70" fill="#8f6f57"/><path d="M14 98L55 66L96 98Z" fill="#b5654f"/><rect x="42" y="124" width="22" height="42" fill="#4b3a33"/><rect x="26" y="108" width="12" height="14" fill="#ffd978"/>
 <rect x="258" y="104" width="80" height="62" fill="#9a7a5f"/><path d="M252 106L298 74L344 106Z" fill="#6c8a8f"/><rect x="274" y="122" width="14" height="16" fill="#ffd978"/><rect x="304" y="122" width="14" height="16" fill="#ffd978"/>
 <rect y="166" width="360" height="134" fill="url(#hs-floor)"/>
 <g stroke="#4a3425" strokeWidth="2" opacity=".5"><path d="M0 196H360M0 232H360M0 270H360"/><path d="M60 166V300M150 166V300M240 166V300M330 166V300" opacity=".5"/></g>
 <g className="hunt-lantern"><path d="M180 0V30" stroke="#33283d" strokeWidth="2"/><rect x="170" y="30" width="20" height="26" rx="6" fill="#ffd978"/><circle cx="180" cy="43" r="26" fill="#ffd978" opacity=".22"/></g>
 <g><ellipse cx="22" cy="248" rx="22" ry="8" fill="#0003"/><rect x="2" y="214" width="40" height="34" rx="5" fill="#7a5237"/><path d="M2 226H42M2 238H42" stroke="#4d3323" strokeWidth="2"/></g>
 <g><ellipse cx="338" cy="256" rx="24" ry="8" fill="#0003"/><path d="M318 218H358L354 254H322Z" fill="#6f8e63"/><circle cx="330" cy="212" r="9" fill="#82ad71"/><circle cx="346" cy="210" r="10" fill="#6c9a5f"/></g>
 </svg>;
}
export default function SoundHunt({item,vocabularyPool,active,onStart,onEnd,onResults,onFinish,onAbort,onExit,onHowTo}:GameEngineProps){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const makeRound=()=>item.id.startsWith("sound-hunt-2-")?huntRound2(Math.random,vocabularyPool):vocabularyPool?huntRoundForPool(vocabularyPool):huntRound();
 const [stage,setStage]=useState<Stage>("ready"),[count,setCount]=useState(3),[round,setRound]=useState(makeRound),[index,setIndex]=useState(0),[audio,setAudio]=useState<AudioState>("idle"),[textHelp,setTextHelp]=useState(false),[selected,setSelected]=useState<string|null>(null),[found,setFound]=useState(0),[firstTry,setFirstTry]=useState(0),[assisted,setAssisted]=useState(0),[combo,setCombo]=useState(0),[best,setBest]=useState(0),[chip,setChip]=useState<{id:string;ok:boolean}|null>(null);
 const player=useRef<ReturnType<typeof createCourseAudioPlayer>|null>(null),lock=useRef(false),wrong=useRef(false),attempt=useRef(0),roundId=useRef(""),callbacks=useRef({onStart,onEnd,onResults,onFinish,onAbort}),auto=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 callbacks.current={onStart,onEnd,onResults,onFinish,onAbort};
 const current=round[index],phrase=!item.id.startsWith("sound-hunt-2-")&&isHunt2(current.answer)?(()=>{const chunk=regionalUnit(referenceUnit(current.answer.split(":")[0]),item.locale);return item.locale.startsWith("es")?chunk.es:chunk.en;})():huntPhrase(current.answer,item.locale);
 const spots=useMemo(()=>shuffled([0,1,2,3,4]).slice(0,current.options.length),[round,index]);
 function stop(){clearTimeout(auto.current);player.current?.stop();}
 function abort(){callbacks.current.onAbort?.();stop();lock.current=false;setStage("ready");setAudio("idle");}
 useEffect(()=>{const hidden=()=>{if(document.hidden)abort();};document.addEventListener("visibilitychange",hidden);return()=>{stop();document.removeEventListener("visibilitychange",hidden);};},[]);
 useEffect(()=>{if(!active)abort();},[active]);
 useEffect(()=>{if(!active||stage!=="countdown")return;const timer=setTimeout(()=>{if(count>0){if(count===1)callbacks.current.onStart();setCount(n=>n-1);}else setStage("play");},count===0?550:850);return()=>clearTimeout(timer);},[count,stage,active]);
 useEffect(()=>{if(active&&stage==="countdown"&&count>0)playSfx("cdTick");},[count,stage]);
 useEffect(()=>{if(!active||stage!=="end")return;const timer=setTimeout(()=>{callbacks.current.onResults();callbacks.current.onFinish();setStage("results");},1100);return()=>clearTimeout(timer);},[stage,active]);
 useEffect(()=>{if(!active||stage!=="play")return;const t=setTimeout(listen,index===0?500:350);return()=>clearTimeout(t);},[stage,index,active]);
 function begin(){if(!active)return;prepareGameSounds();stop();setRound(makeRound());setIndex(0);setFound(0);setFirstTry(0);setAssisted(0);setCombo(0);setBest(0);setChip(null);setSelected(null);setAudio("idle");setTextHelp(false);lock.current=false;wrong.current=false;attempt.current=0;roundId.current=crypto.randomUUID();setCount(3);setStage("countdown");}
 function listen(){if(!active||stage!=="play"||lock.current)return;player.current??=createCourseAudioPlayer();player.current.play(phrase,item.locale,setAudio);}
 function choose(id:string){
  if(!active||stage!=="play"||lock.current||audio!=="played"&&!textHelp)return;
  stop();setSelected(id);playSfx("huntTap");const correct=id===current.answer;playFeedback(correct?"correct":"incorrect",roundId.current+":"+index+":"+(attempt.current++));
  setChip({id,ok:correct});
  if(!correct){wrong.current=true;setCombo(0);lock.current=true;setChip({id:current.answer,ok:false});player.current??=createCourseAudioPlayer();auto.current=setTimeout(()=>player.current?.play(phrase,item.locale,()=>{}),450);setTimeout(()=>{if(lock.current)next();},2600);return;}
  lock.current=true;setFound(n=>n+1);const clean=!textHelp&&!wrong.current;auto.current=setTimeout(()=>playSfx(combo>=1&&clean?"huntCombo":"huntFound"),180);if(textHelp)setAssisted(n=>n+1);else if(!wrong.current)setFirstTry(n=>n+1);
  if(clean){setCombo(c=>{const n=c+1;setBest(b=>Math.max(b,n));return n;});}else setCombo(0);
  setTimeout(()=>{if(lock.current)next();},1700);
 }
 function next(){if(!lock.current)return;stop();if(index+1===round.length){lock.current=false;callbacks.current.onEnd();setStage("end");return;}lock.current=false;wrong.current=false;attempt.current=0;setSelected(null);setChip(null);setTextHelp(false);setAudio("idle");setIndex(n=>n+1);}
 const stars=found===round.length?(firstTry>=round.length-1?3:firstTry>=Math.ceil(round.length/2)?2:1):found>0?1:0;
 return <section className="sound-hunt" aria-label={l("Caça ao Som","Sound Hunt")}><h2 className="sr-only">{l("Caça ao Som","Sound Hunt")}</h2>
 {stage==="ready"?<div className="hunt-intro"><Scene/><div className="hunt-intro-card"><div className="hunt-display">{item.id.startsWith("sound-hunt-2-")?<><ObjectArt id="bag:red:"/><ObjectArt id="key:blue:"/><ObjectArt id="book:green:"/></>:<><ObjectArt id="water"/><ObjectArt id="map"/><ObjectArt id="ticket"/></>}</div><h3>{l("Caça ao Som","Sound Hunt")}</h3><p>{item.id.startsWith("sound-hunt-2-")?l("Ouça a frase e toque no objeto certo: preste atenção na cor e no tamanho.","Hear the phrase and tap the right object: listen for the colour and size."):l("Ouça a palavra e toque no objeto certo no cais.","Hear the word and tap the right object on the dock.")}</p><button onClick={begin}>{l("Jogar","Play")}</button>{onHowTo&&<button className="secondary" onClick={onHowTo}>{l("Como jogar","How to play")}</button>}</div></div>:stage==="countdown"?<div className="hunt-count" role="status">{count||"GO!"}</div>:stage==="end"?<div className="hunt-count hunt-end" role="status">{l("Fim!","Finished!")}</div>:stage==="results"?<div className="hunt-result"><div className="hunt-confetti" aria-hidden="true">{Array.from({length:perfLite()?0:24},(_,i)=><i key={i} style={{left:(i*37%100)+"%",animationDelay:(i%7)*.09+"s",background:["#e2af4c","#8269c1","#55b6a2","#e97c79"][i%4]}}/>)}</div><div className="hunt-stars" aria-label={stars+"/3"}>{[0,1,2].map(i=><span key={i} className={i<stars?"on":""} style={{animationDelay:i*.18+"s"}}>★</span>)}</div><h3>{l("Tesouros encontrados!","Treasures found!")}</h3><strong className="hunt-result-score">{found}/{round.length}</strong><div className="hunt-result-stats"><p><RuneIcon name="sound"/><span>{firstTry} {l("acertos de primeira sem texto","first-try answers without text")}</span></p><p><RuneIcon name="book"/><span>{assisted} {l("com apoio escrito","with text support")}</span></p></div>{best>1&&<p className="hunt-best">{l("Melhor sequência","Best streak")}: ×{best}</p>}<button onClick={begin}>{l("Jogar novamente","Play again")}</button>{onExit&&<button className="secondary" onClick={onExit}>{l("Voltar ao salão","Back to game hall")}</button>}</div>:<div className="hunt-stage">
 <div className="hunt-hud"><div className="hunt-gems" role="progressbar" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={found} aria-label={l("Objetos encontrados","Objects found")}>{round.map((_,i)=><i key={i} className={i<found?"on":i===index?"now":""}/>)}</div>{combo>1&&<strong className="hunt-combo" key={combo}>×{combo}</strong>}</div>
 <div className="hunt-scene"><Scene/>
 {current.options.map((id,k)=>{const [x,y]=slots[spots[k]];return <button key={id} type="button" data-sfx="none" data-haptic="none" disabled={lock.current||audio!=="played"&&!textHelp} className={"hunt-object"+(selected===id?(id===current.answer?" found":" missed"):lock.current&&selected&&selected!==current.answer&&id===current.answer?" found":"")} style={{left:x+"%",top:y+"%",zIndex:Math.round(y)}} aria-label={isHunt2(id)?l(...huntLabel2(id)):l(labels[id as keyof typeof labels][0],labels[id as keyof typeof labels][1])} onClick={()=>choose(id)}><ObjectArt id={id} found={lock.current&&selected===id}/>{lock.current&&selected===id&&spark.map(i=><b key={i} className="hunt-spark" style={{"--a":i*45+"deg"} as React.CSSProperties}/>)}</button>;})}
 </div>
 <div className="hunt-bottom">
 <button className={"hunt-listen"+(audio==="playing"?" playing":"")} type="button" disabled={audio==="playing"||lock.current} onClick={listen} aria-label={l("Ouvir pista","Listen to clue")}><RuneIcon name="sound"/><span>{l(audio==="playing"?"Ouvindo…":"Ouvir",audio==="playing"?"Listening…":"Listen")}</span><i/><i/><i/></button>
 {chip?<p className={"hunt-chip "+(chip.ok?"ok":"no")} role="status" lang={item.locale}>{chip.id===current.answer?phrase:huntPhrase(chip.id,item.locale)}<small>{chip.ok?l("Encontrou!","Found it!"):l("Era este! Próxima rodada…","It was this one! Next round…")}</small></p>:textHelp?<p className="hunt-chip" lang={item.locale}>{phrase}</p>:<>{audio==="fallback"&&<p role="status" className="hunt-chip no">{l("Áudio indisponível. Tente de novo ou use texto.","Audio unavailable. Retry or use text.")}</p>}<button className="text-button" onClick={()=>{stop();setAudio("idle");setTextHelp(true);}}>{l("Usar texto","Use text")}</button></>}
 </div></div>}
 </section>;
}
