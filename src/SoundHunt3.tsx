import {useEffect,useMemo,useRef,useState} from "react";
import type {GameEngineProps} from "./lib/collections/game-engines";
import {huntEmoji3,huntLabel3,huntPhrase3,huntRound3,needsMeaningCard,pairsFor} from "./lib/collections/sound-hunt-3";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {playFeedback,playSfx,prepareGameSounds} from "./lib/sfx";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {perfLite} from "./lib/performance";
import {markHowToSeenAccount as markHowToSeen} from "./lib/collections/game-howto-account";
import "./sound-hunt.css";
import "./sound-hunt-3.css";
type Stage="ready"|"cards"|"countdown"|"play"|"end"|"results";
export default function SoundHunt3({item,active,onStart,onEnd,onResults,onFinish,onAbort,onExit,onHowTo}:GameEngineProps){
 const {locale}=useUi(),ui=locale==="en-GB"?0:1,l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const lang=item.locale.startsWith("es")?"es":"en";
 const cards=useMemo(()=>pairsFor(lang).filter(needsMeaningCard),[lang]);
 const [stage,setStage]=useState<Stage>("ready"),[count,setCount]=useState(3),[round,setRound]=useState(()=>huntRound3(Math.random,lang)),[index,setIndex]=useState(0);
 const [audio,setAudio]=useState<AudioState>("idle"),[textHelp,setTextHelp]=useState(false),[selected,setSelected]=useState<string|null>(null);
 const [found,setFound]=useState(0),[firstTry,setFirstTry]=useState(0),[assisted,setAssisted]=useState(0),[combo,setCombo]=useState(0),[best,setBest]=useState(0),[chip,setChip]=useState<{ok:boolean;text:string}|null>(null),[cardAt,setCardAt]=useState(0);
 const player=useRef<ReturnType<typeof createCourseAudioPlayer>|null>(null),lock=useRef(false),wrong=useRef(false),attempt=useRef(0),roundId=useRef(""),auto=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const cbs=useRef({onStart,onEnd,onResults,onFinish,onAbort});cbs.current={onStart,onEnd,onResults,onFinish,onAbort};
 const current=round[index],phrase=huntPhrase3(current.answer);
 const say=(text:string)=>{if(!active)return;player.current??=createCourseAudioPlayer();player.current.play(text,item.locale,setAudio);};
 function stop(){clearTimeout(auto.current);player.current?.stop();}
 function abort(){cbs.current.onAbort?.();stop();lock.current=false;setStage("ready");setAudio("idle");}
 useEffect(()=>{const hide=()=>{if(document.hidden)abort();};document.addEventListener("visibilitychange",hide);return()=>{stop();document.removeEventListener("visibilitychange",hide);};},[]);
 useEffect(()=>{if(!active)abort();},[active]);
 useEffect(()=>{if(!active||stage!=="countdown")return;const t=setTimeout(()=>{if(count>0){if(count===1)cbs.current.onStart();setCount(n=>n-1);}else setStage("play");},count===0?550:850);return()=>clearTimeout(t);},[count,stage,active]);
 useEffect(()=>{if(active&&stage==="countdown"&&count>0)playSfx("cdTick");},[count,stage]);
 useEffect(()=>{if(!active||stage!=="end")return;const t=setTimeout(()=>{cbs.current.onResults();cbs.current.onFinish();setStage("results");},1100);return()=>clearTimeout(t);},[stage,active]);
 useEffect(()=>{if(!active||stage!=="play")return;const t=setTimeout(()=>say(phrase),index===0?500:350);return()=>clearTimeout(t);},[stage,index,active]);
 function start(){
  prepareGameSounds();stop();setRound(huntRound3(Math.random,lang));setIndex(0);setFound(0);setFirstTry(0);setAssisted(0);setCombo(0);setBest(0);setChip(null);setSelected(null);setAudio("idle");setTextHelp(false);
  lock.current=false;wrong.current=false;attempt.current=0;roundId.current=crypto.randomUUID();setCount(3);setStage("countdown");
 }
 function begin(){if(!active)return;markHowToSeen("sound-hunt-3");if(cards.length&&stage==="ready"){setCardAt(0);setStage("cards");return;}start();}
 function choose(id:string){
  if(!active||stage!=="play"||lock.current||audio!=="played"&&!textHelp)return;
  stop();setSelected(id);playSfx("huntTap");const ok=id===current.answer;playFeedback(ok?"correct":"incorrect",roundId.current+":"+index+":"+(attempt.current++));
  if(!ok){wrong.current=true;setCombo(0);lock.current=true;setChip({ok:false,text:phrase});auto.current=setTimeout(()=>say(phrase),450);setTimeout(()=>{if(lock.current)next();},2600);return;}
  lock.current=true;setChip({ok:true,text:phrase});setFound(n=>n+1);const clean=!textHelp&&!wrong.current;
  auto.current=setTimeout(()=>playSfx(combo>=1&&clean?"huntCombo":"huntFound"),180);
  if(textHelp)setAssisted(n=>n+1);else if(!wrong.current)setFirstTry(n=>n+1);
  if(clean)setCombo(c=>{const n=c+1;setBest(b=>Math.max(b,n));return n;});else setCombo(0);
  setTimeout(()=>{if(lock.current)next();},1700);
 }
 function next(){
  if(!lock.current)return;stop();
  if(index+1===round.length){lock.current=false;cbs.current.onEnd();setStage("end");return;}
  lock.current=false;wrong.current=false;attempt.current=0;setSelected(null);setChip(null);setTextHelp(false);setAudio("idle");setIndex(n=>n+1);
 }
 const stars=found===round.length?(firstTry>=round.length-1?3:firstTry>=Math.ceil(round.length/2)?2:1):found>0?1:0;
 const title=item.locale.startsWith("es")?"Caza de sonidos 3":l("Caça ao Som 3","Sound Hunt 3");
 return <section className="sound-hunt sh3" aria-label={title}><h2 className="sr-only">{title}</h2>
 {stage==="ready"?<div className="hunt-intro"><div className="hunt-intro-card"><div className="hunt-display sh3-demo" aria-hidden="true"><span>💼</span><span>🚶</span><span>☀️</span></div><h3>{title}</h3><p>{l("Palavras que soam parecidas. Ouça com atenção e toque na figura certa. Depois, ouça frases e escolha a ordem certa.","Words that sound alike. Listen closely and tap the right picture. Then hear phrases and pick the right order.")}</p><button onClick={begin}>{l("Jogar","Play")}</button>{onHowTo&&<button className="secondary" onClick={onHowTo}>{l("Como jogar","How to play")}</button>}</div></div>
 :stage==="cards"?<div className="hunt-intro"><div className="hunt-intro-card sh3-card"><h3>{l("Palavras novas","New words")} {cardAt+1}/{cards.length}</h3>
  <div className="sh3-pair">{[0,1].map(i=>{const p=cards[cardAt];return <button key={i} className="sh3-opt" onClick={()=>say(p.phrase[i])} lang={item.locale}><span aria-hidden="true">{p.emoji[i]}</span><strong>{p.words[i]}</strong><small>{p.meaning[i][ui]}</small><RuneIcon name="sound"/></button>;})}</div>
  <button onClick={()=>{stop();if(cardAt+1<cards.length)setCardAt(cardAt+1);else start();}}>{cardAt+1<cards.length?l("Continuar","Continue"):l("Jogar","Play")}</button></div></div>
 :stage==="countdown"?<div className="hunt-count" role="status">{count||"GO!"}</div>
 :stage==="end"?<div className="hunt-count hunt-end" role="status">{l("Fim!","Finished!")}</div>
 :stage==="results"?<div className="hunt-result"><div className="hunt-confetti" aria-hidden="true">{Array.from({length:perfLite()?0:24},(_,i)=><i key={i} style={{left:(i*37%100)+"%",animationDelay:(i%7)*.09+"s",background:["#e2af4c","#8269c1","#55b6a2","#e97c79"][i%4]}}/>)}</div><div className="hunt-stars" aria-label={stars+"/3"}>{[0,1,2].map(i=><span key={i} className={i<stars?"on":""} style={{animationDelay:i*.18+"s"}}>★</span>)}</div><h3>{l("Tesouros encontrados!","Treasures found!")}</h3><strong className="hunt-result-score">{found}/{round.length}</strong><div className="hunt-result-stats"><p><RuneIcon name="sound"/><span>{firstTry} {l("acertos de primeira sem texto","first-try answers without text")}</span></p><p><RuneIcon name="book"/><span>{assisted} {l("com apoio escrito","with text support")}</span></p></div>{best>1&&<p className="hunt-best">{l("Melhor sequência","Best streak")}: ×{best}</p>}<button onClick={start}>{l("Jogar novamente","Play again")}</button>{onExit&&<button className="secondary" onClick={onExit}>{l("Voltar ao salão","Back to game hall")}</button>}</div>
 :<div className="hunt-stage"><div className="hunt-hud"><div className="hunt-gems" role="progressbar" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={found} aria-label={l("Objetos encontrados","Objects found")}>{round.map((_,i)=><i key={i} className={i<found?"on":i===index?"now":""}/>)}</div>{combo>1&&<strong className="hunt-combo" key={combo}>×{combo}</strong>}</div>
 <div className={"sh3-grid"+(current.options.length>2?" four":"")}>{current.options.map(id=>{const label=huntLabel3(id);return <button key={id} type="button" data-sfx="none" data-haptic="none" disabled={lock.current||audio!=="played"&&!textHelp} className={"sh3-opt"+(selected===id?(id===current.answer?" found":" missed"):lock.current&&selected&&id===current.answer?" found":"")} aria-label={label.meaning[ui]} onClick={()=>choose(id)}><span aria-hidden="true">{huntEmoji3(id)}</span>{textHelp&&<strong lang={item.locale}>{id.startsWith("w:")?label.word:huntPhrase3(id)}</strong>}</button>;})}</div>
 <div className="hunt-bottom"><button className={"hunt-listen"+(audio==="playing"?" playing":"")} type="button" disabled={audio==="playing"||lock.current} onClick={()=>say(phrase)} aria-label={l("Ouvir pista","Listen to clue")}><RuneIcon name="sound"/><span>{l(audio==="playing"?"Ouvindo…":"Ouvir",audio==="playing"?"Listening…":"Listen")}</span><i/><i/><i/></button>
 {chip?<p className={"hunt-chip "+(chip.ok?"ok":"no")} role="status" lang={item.locale}>{chip.text}<small>{chip.ok?l("Encontrou!","Found it!"):l("Era este! Próxima rodada…","It was this one! Next round…")}</small></p>:textHelp?<p className="hunt-chip" lang={item.locale}>{phrase}</p>:<>{audio==="fallback"&&<p role="status" className="hunt-chip no">{l("Áudio indisponível. Tente de novo ou use texto.","Audio unavailable. Retry or use text.")}</p>}<button className="text-button" onClick={()=>{stop();setAudio("idle");setTextHelp(true);}}>{l("Usar texto","Use text")}</button></>}</div></div>}
 </section>;
}
