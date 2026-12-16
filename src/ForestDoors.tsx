import {useEffect,useRef,useState} from "react";
import type {GameEngineProps} from "./lib/collections/game-engines";
import {clueText2,colours,days,doorSign,forestDoorRun,hours,matches2} from "./lib/collections/forest-doors";
import type {Clue2,Door2} from "./lib/collections/forest-doors";
import {useUi} from "./lib/i18n";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {playFeedback,playSfx,prepareGameSounds} from "./lib/sfx";
import {RuneIcon} from "./RuneIcon";
import {perfLite} from "./lib/performance";
import {markHowToSeenAccount as markHowToSeen} from "./lib/collections/game-howto-account";
import "./sound-hunt.css";
import "./enchanted-doors.css";
import "./forest-doors.css";

type Stage="ready"|"countdown"|"play"|"end"|"results";
function Portal({door}:{door:Door2}){
 return <span className={"ed-portal ed-c"+door[2]} aria-hidden="true"><span className="ed-leaf"><i/></span></span>;
}
export default function ForestDoors(props:GameEngineProps){
 const {active,item,onExit}=props,cb=useRef(props);cb.current=props;
 const {locale}=useUi(),ui=locale==="en-GB"?0:2,target=item.locale==="es-ES"?1:0;
 const l=(pt:string,en:string)=>ui===0?en:pt;
 const [stage,setStage]=useState<Stage>("ready"),[count,setCount]=useState(3);
 const [run,setRun]=useState(()=>forestDoorRun()),[room,setRoom]=useState(0),[index,setIndex]=useState(0);
 const [lives,setLives]=useState(3),[clean,setClean]=useState(0),[helped,setHelped]=useState(0);
 const [seen,setSeen]=useState<number[]>([]),[text,setText]=useState(false),[translation,setTranslation]=useState(false);
 const [misses,setMisses]=useState<number[]>([]),[reaction,setReaction]=useState<"win"|"miss"|null>(null);
 const [audio,setAudio]=useState<AudioState>("idle"),player=useRef<ReturnType<typeof createCourseAudioPlayer>|null>(null);
 const serial=useRef(""),lock=useRef(false);
 const {clues,doors,answer}=run[room],line=clueText2(clues[index]);
 const finished=room+(reaction==="win"?1:0),stars=lives===0?0:clean>=4?3:clean>=2?2:1;
 function stop(){player.current?.stop();setAudio("idle");}
 function hear(c:Clue2,i?:number){
  if(!active)return;
  player.current??=createCourseAudioPlayer();
  player.current.play(clueText2(c)[target],item.locale,state=>{
   setAudio(state);
   if(i!==undefined&&state==="played")setSeen(s=>s.includes(i)?s:[...s,i]);
  });
 }
 function clearRoom(){stop();lock.current=false;setIndex(0);setSeen([]);setReaction(null);setMisses([]);setText(false);setTranslation(false);}
 function begin(){
  markHowToSeen("forest-doors");prepareGameSounds();clearRoom();setLives(3);setRoom(0);setRun(forestDoorRun());setClean(0);setHelped(0);
  serial.current=crypto.randomUUID();setCount(3);setStage("countdown");
 }
 function abort(){cb.current.onAbort?.();clearRoom();setStage("ready");}
 useEffect(()=>{
  const hide=()=>{if(document.hidden)abort();};
  document.addEventListener("visibilitychange",hide);
  return ()=>{player.current?.stop();document.removeEventListener("visibilitychange",hide);};
 },[]);
 useEffect(()=>{if(!active)abort();},[active]);
 useEffect(()=>{
  if(!active)return;
  if(stage==="countdown"){
   if(count)playSfx("cdTick");
   const t=setTimeout(()=>{if(count===1)cb.current.onStart();if(count)setCount(count-1);else setStage("play");},count?850:550);
   return ()=>clearTimeout(t);
  }
  if(stage==="end"){
   const t=setTimeout(()=>{cb.current.onResults();cb.current.onFinish(lives>0);setStage("results");},1100);
   return ()=>clearTimeout(t);
  }
 },[active,stage,count]);
 useEffect(()=>{
  if(!active||stage!=="play"||reaction==="win")return;
  const t=setTimeout(()=>hear(clues[index],index),reaction?450:250);
  return ()=>clearTimeout(t);
 },[stage,room,index,active,reaction]);
 function reveal(translate=false){stop();setText(true);setTranslation(translate);if(!seen.includes(index))setSeen([...seen,index]);}
 function selectClue(i:number){stop();setIndex(i);setTranslation(false);if(text&&!seen.includes(i))setSeen([...seen,i]);if(i===index)hear(clues[i],i);}
 function choose(i:number){
  if(lock.current||!active||misses.includes(i)||seen.length!==clues.length)return;
  lock.current=true;stop();
  const wrong=clues.findIndex(c=>!matches2(doors[i],c));
  playFeedback(wrong<0?"correct":"incorrect",serial.current+"-"+room+"-"+misses.length);
  if(wrong<0){if(text)setHelped(h=>h+1);else if(!misses.length)setClean(n=>n+1);setReaction("win");}
  else{setLives(n=>n-1);setMisses([...misses,i]);setIndex(wrong);setReaction("miss");setText(true);setTranslation(false);}
 }
 function advance(){
  stop();
  if(!lives||finished===run.length){cb.current.onEnd();setStage("end");return;}
  if(reaction==="win"){clearRoom();setRoom(room+1);}
  else{lock.current=false;setReaction(null);}
 }
 const title=item.locale==="es-ES"?"Puertas encantadas 2":l("Portas Encantadas 2","Enchanted Doors 2");
 const clueButtons=<div className="ed-tools">
 <span className="ed-tools-label">{l("Pistas","Clues")}</span>
 {clues.map((_,i)=><button key={i} aria-pressed={i===index} onClick={()=>selectClue(i)} aria-label={l("Pista ","Clue ")+(i+1)}>{i+1}{seen.includes(i)?" ✓":""}</button>)}
 <span className="ed-tools-sep" aria-hidden="true"/>
 <button aria-label={l("Ouvir pista","Replay clue")} aria-pressed={audio==="playing"} onClick={()=>hear(clues[index],index)}><RuneIcon name="sound"/><small>{l("Ouvir","Hear")}</small></button>
 <button onClick={()=>{if(text){setText(false);setTranslation(false);}else reveal();}} aria-pressed={text} aria-label={l("Mostrar texto","Show text")}>Aa<small>{l("Texto","Text")}</small></button>
 {target!==ui&&<button aria-pressed={text&&translation} aria-label={l("Traduzir","Translate")} onClick={()=>{if(text&&translation)setTranslation(false);else reveal(true);}}><RuneIcon name="translate"/><small>{l("Tradução","Translation")}</small></button>}
 </div>;
 return <section className="ed-game fd-game" aria-label={title}>
 {stage==="ready"?<div className="ed-intro">
 <div className="ed-row">{([[0,0,0],[1,1,1],[2,2,2]] as Door2[]).map(d=><Portal key={d[2]} door={d}/>)}</div>
 <h2>{title}</h2><p>{l("Cada porta mostra o dia, a hora e a cor. Ouça as pistas e escolha a porta do tesouro. Cinco salas, três corações.","Each door shows a day, a time and a colour. Hear the clues and pick the treasure door. Five rooms, three hearts.")}</p>
 <button onClick={begin}>{l("Jogar","Play")}</button>{props.onHowTo&&<button className="secondary" onClick={props.onHowTo}>{l("Como jogar","How to play")}</button>}</div>
 :stage==="countdown"||stage==="end"?<div className="hunt-count" role="status">{stage==="end"?l("Fim!","Finished!"):count||"GO!"}</div>
 :stage==="results"?<div className="hunt-result">
 {!!lives&&<div className="hunt-confetti" aria-hidden="true">{Array.from({length:perfLite()?0:24},(_,i)=><i key={i} style={{left:(i*37%100)+"%",animationDelay:(i%7)*.09+"s",background:["#e2af4c","#8269c1","#55b6a2","#e97c79"][i%4]}}/>)}</div>}
 <div className="hunt-stars" aria-label={stars+"/3"}>{[0,1,2].map(i=><span key={i} className={i<stars?"on":""}>★</span>)}</div>
 <h3>{lives?l("Tesouro encontrado!","Treasure found!"):l("Vamos tentar de novo?","Try again?")}</h3>
 <strong className="hunt-result-score">{finished}/5</strong>
 <div className="hunt-result-stats"><p>{clean} {l("acertos de primeira sem texto","first-try answers without text")}</p><p>{helped} {l("com apoio escrito","with text support")}</p></div>
 <button onClick={begin}>{l("Jogar novamente","Play again")}</button>
 {onExit&&<button className="secondary" onClick={onExit}>{l("Voltar ao salão","Back to game hall")}</button>}</div>
 :<div className="ed-play">
 <div className="ed-hud">{l("Sala","Room")} {room+1}/5 <span aria-label={String(lives)}>{"❤️".repeat(lives)}{"♡".repeat(3-lives)}</span></div>
 <div className="ed-row">{doors.map((d,i)=><button key={i} className={"ed-choice"+(misses.includes(i)?" missed":"")+(i===answer&&(reaction==="win"||!lives)?" treasure":"")} disabled={!!reaction||seen.length<clues.length||misses.includes(i)} aria-label={[i+1,colours[d[2]][ui],doorSign(d,ui as 0|2)].join(", ")} onClick={()=>choose(i)}>
 <Portal door={d}/><span className="ed-index fd-sign" lang={item.locale}>{doorSign(d,target)}</span></button>)}</div>
 {reaction==="miss"&&<img className="ed-chase" src="/collections/games/lexo-chase.webp" alt={l("Lexo fugindo da galinha","Lexo fleeing the hen")}/>}
 {reaction==="win"?<h3 role="status">{finished===5?l("O grande tesouro!","The grand treasure!"):l("Porta aberta!","Door unlocked!")}</h3>:<>
 {!reaction&&clueButtons}
 <div className="ed-clue" role="status">
 {text?<><strong lang={item.locale}>{line[target]}</strong>{(translation||reaction==="miss")&&ui!==target&&<small>{line[ui]}</small>}</>:audio==="fallback"?l("Sem áudio. Use Aa para ler.","Audio unavailable. Use Aa to read."):audio==="playing"?l("Ouvindo…","Listening…"):seen.length===clues.length?l("Escolha a porta","Choose a door"):l("Ouça cada pista","Listen to each clue")}
 </div></>}
 {reaction?<button onClick={advance}>{!lives||finished===5?l("Ver resultado","See results"):reaction==="miss"?l("Tentar novamente","Try again"):l("Próxima sala","Next room")}</button>
 :seen.length<clues.length&&seen.includes(index)&&<button onClick={()=>selectClue(clues.findIndex((_,i)=>!seen.includes(i)))}>{l("Próxima pista","Next clue")}</button>}
 </div>}
 </section>;
}
