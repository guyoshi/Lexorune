import {useEffect,useRef,useState} from "react";
import type {GameEngineProps} from "./lib/collections/game-engines";
import {animals,colours,places,doorsReady,doorRun,lessons,matches,clueText} from "./lib/collections/enchanted-doors";
import type {Clue,Door} from "./lib/collections/enchanted-doors";
import {useUi} from "./lib/i18n";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {playFeedback,playSfx,prepareGameSounds} from "./lib/sfx";
import {RuneIcon} from "./RuneIcon";
import {perfLite} from "./lib/performance";
import {markHowToSeenAccount as markHowToSeen} from "./lib/collections/game-howto-account";
import "./sound-hunt.css";
import "./enchanted-doors.css";

type Stage="ready"|"learn"|"countdown"|"play"|"end"|"results";
function Furniture({place}:{place:number}){
 const chair=place>=2,under=place===1||place===2;
 return <span aria-hidden="true" className={"ed-furniture "+(chair?"chair":"table")}>
 <i/><b className={under?"below":"above"}>{chair?"🎒":"📕"}</b></span>;
}
function Portal({door}:{door:Door}){
 const [colour,animal,place]=door;
 return <span className={"ed-portal ed-c"+colour} aria-hidden="true">
 <span className="ed-leaf"><b>{animals[animal][3]}</b><i/></span><Furniture place={place}/>
 </span>;
}
export default function EnchantedDoors(props:GameEngineProps){
 const {active,item,onExit}=props,cb=useRef(props);cb.current=props;
 const {locale}=useUi(),ui=locale==="en-GB"?0:2,target=item.locale==="es-ES"?1:0;
 const l=(pt:string,en:string)=>ui===0?en:pt;
 const [stage,setStage]=useState<Stage>(()=>props.firstTime?"learn":"ready"),[page,setPage]=useState(0),[count,setCount]=useState(3);
 const [recognised,setRecognised]=useState(new Set<number>()),[training,setTraining]=useState<number|null>(null),[hint,setHint]=useState(false);
 const [run,setRun]=useState(()=>doorRun()),[room,setRoom]=useState(0),[index,setIndex]=useState(0);
 const [lives,setLives]=useState(3),[clean,setClean]=useState(0),[helped,setHelped]=useState(0);
 const [seen,setSeen]=useState<number[]>([]),[text,setText]=useState(false),[translation,setTranslation]=useState(false);
 const [misses,setMisses]=useState<number[]>([]),[reaction,setReaction]=useState<"win"|"miss"|null>(null);
 const [audio,setAudio]=useState<AudioState>("idle"),player=useRef<ReturnType<typeof createCourseAudioPlayer>|null>(null);
 const serial=useRef(""),lock=useRef(false);
 const {clues,doors,answer}=run[room],line=clueText(clues[index]);
 const finished=room+(reaction==="win"?1:0),stars=lives===0?0:clean>=4?3:clean>=2?2:1;
 function stop(){player.current?.stop();setAudio("idle");}
 function hear(c:Clue,i?:number){
  if(!active)return;
  player.current??=createCourseAudioPlayer();
  player.current.play(clueText(c)[target],item.locale,state=>{
   setAudio(state);
   if(i!==undefined&&state==="played")setSeen(s=>s.includes(i)?s:[...s,i]);
  });
 }
 function clearRoom(){
  stop();lock.current=false;setIndex(0);setSeen([]);setReaction(null);setMisses([]);setText(false);setTranslation(false);
 }
 function begin(skip=false){
  if(!skip&&!doorsReady(recognised))return;markHowToSeen("enchanted-doors");
  prepareGameSounds();clearRoom();setLives(3);setRoom(0);setRun(doorRun());setClean(0);setHelped(0);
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
 function reveal(translate=false){
  stop();setText(true);setTranslation(translate);
  if(!seen.includes(index))setSeen([...seen,index]);
 }
 function selectClue(i:number){
  stop();setIndex(i);setTranslation(false);
  if(text&&!seen.includes(i))setSeen([...seen,i]);
  if(i===index)hear(clues[i],i);
 }
 function choose(i:number){
  if(lock.current||!active||misses.includes(i)||seen.length!==clues.length)return;
  lock.current=true;stop();
  const wrong=clues.findIndex(c=>!matches(doors[i],c));
  playFeedback(wrong<0?"correct":"incorrect",serial.current+"-"+room+"-"+misses.length);
  if(wrong<0){
   if(text)setHelped(h=>h+1);else if(!misses.length)setClean(n=>n+1);
   setReaction("win");
  }else{
   setLives(n=>n-1);setMisses([...misses,i]);setIndex(wrong);setReaction("miss");setText(true);setTranslation(false);
  }
 }
 function advance(){
  stop();
  if(!lives||finished===run.length){cb.current.onEnd();setStage("end");return;}
  if(reaction==="win"){clearRoom();setRoom(room+1);}
  else{lock.current=false;setReaction(null);}
 }
 const title=l("Portas Encantadas","Enchanted Doors");
 const clueButtons=<div className="ed-tools">
 <span className="ed-tools-label">{l("Pistas","Clues")}</span>
 {clues.map((_,i)=><button key={i} aria-pressed={i===index} onClick={()=>selectClue(i)} aria-label={l("Pista ","Clue ")+(i+1)}>{i+1}{seen.includes(i)?" ✓":""}</button>)}
 <span className="ed-tools-sep" aria-hidden="true"/>
 <button aria-label={l("Ouvir pista","Replay clue")} title={l("Ouvir de novo","Hear again")} aria-pressed={audio==="playing"} onClick={()=>hear(clues[index],index)}><RuneIcon name="sound"/><small>{l("Ouvir","Hear")}</small></button>
 <button onClick={()=>{if(text){setText(false);setTranslation(false);}else reveal();}} aria-pressed={text} aria-label={l("Mostrar texto","Show text")} title={l("Mostrar ou ocultar o texto","Show or hide the text")}>Aa<small>{l("Texto","Text")}</small></button>
 {target!==ui&&<button aria-pressed={text&&translation} aria-label={l("Traduzir","Translate")} title={l("Mostrar ou ocultar a tradução","Show or hide the translation")} onClick={()=>{if(text&&translation)setTranslation(false);else reveal(true);}}><RuneIcon name="translate"/><small>{l("Tradução","Translation")}</small></button>}
 </div>;
 return <section className="ed-game" aria-label={title}>
 {stage==="ready"?<div className="ed-intro">
 <div className="ed-row">{([ [0,0,0],[1,1,1],[2,2,2] ] as Door[]).map(d=><Portal key={d[0]} door={d}/>)}</div>
 <h2>{title}</h2><p>{l("Ouça as pistas e escolha a porta do tesouro. São cinco salas e três corações. Cada erro custa um coração.","Listen to the clues and find the treasure. Clear five rooms with three hearts. Each mistake costs one heart.")}</p>
 <button onClick={()=>begin(true)}>{l("Jogar","Play")}</button><button className="secondary" onClick={()=>{setTraining(null);setRecognised(new Set());setPage(0);setStage("learn");}}>{l("Como jogar","How to play")}</button></div>
 :stage==="learn"?<div className={"ed-lesson"+(training===null?"":" check")}>
 <h3>{training!==null?l("Escolha a imagem","Choose the picture"):[l("As portas","Doors"),l("Quem guarda o tesouro?","Who guards the treasure?"),l("Em cima ou debaixo?","On or under?"),l("Elimine uma opção","Rule one out")][page]}</h3>
 {training!==null&&<div role="status"><button onClick={()=>hear(lessons[page][training])}><RuneIcon name="sound"/> <span lang={item.locale}>{clueText(lessons[page][training])[target]}</span></button>
 {hint&&<p>{l("Tente de novo","Try again")} · {clueText(lessons[page][training])[ui]}</p>}</div>}
 {lessons[page].map((c,i)=>{const words=clueText(c);return <button key={i} onClick={()=>{
  if(training===null){hear(c);return;}
  if(i!==training){setHint(true);hear(lessons[page][training]);return;}
  stop();setTraining(null);setRecognised(new Set([...recognised,page]));setHint(false);
 }}>
 <span aria-hidden="true">{c.negative?"✕":""}{c.axis===0?["🔴","🔵","🟢","🟡"][c.value]:c.axis===1?animals[c.value][3]:<Furniture place={c.value}/>}</span>
 <span lang={item.locale}>{training===null&&words[target]}{training===null&&target!==ui&&<small lang={locale}>{words[ui]}</small>}</span>{training===null?<RuneIcon name="sound"/>:<span className="ed-sr">{words[ui]}</span>}</button>;})}
 {audio==="fallback"&&<small>{l("Áudio indisponível","Audio unavailable")}</small>}
 <div><button onClick={()=>{stop();if(training!==null){setTraining(null);setHint(false);}else if(page)setPage(page-1);else setStage("ready");}}>{l("Voltar","Back")}</button> {page+1}/4 <button className="secondary" onClick={()=>{stop();begin(true);}}>{l("Pular","Skip")}</button> {training===null&&<button onClick={()=>{stop();if(!recognised.has(page)){
 const i=Math.floor(Math.random()*lessons[page].length);setTraining(i);hear(lessons[page][i]);return;
 }if(page===3)begin();else setPage(page+1);}}>{!recognised.has(page)?l("Praticar","Practise"):page===3?l("Jogar","Play"):l("Continuar","Continue")}</button>}</div></div>
 :stage==="countdown"||stage==="end"?<div className="hunt-count" role="status">{stage==="end"?l("Fim!","Finished!"):count||"GO!"}</div>
 :stage==="results"?<div className="hunt-result">
 {!!lives&&<div className="hunt-confetti" aria-hidden="true">{Array.from({length:perfLite()?0:24},(_,i)=><i key={i} style={{left:(i*37%100)+"%",animationDelay:(i%7)*.09+"s",background:["#e2af4c","#8269c1","#55b6a2","#e97c79"][i%4]}}/>)}</div>}
 <div className="hunt-stars" aria-label={stars+"/3"}>{[0,1,2].map(i=><span key={i} className={i<stars?"on":""}>★</span>)}</div>
 <h3>{lives?l("Tesouro encontrado!","Treasure found!"):l("Vamos tentar de novo?","Try again?")}</h3>
 <strong className="hunt-result-score">{finished}/5</strong>
 <div className="hunt-result-stats"><p>{clean} {l("acertos de primeira sem texto","first-try answers without text")}</p><p>{helped} {l("com apoio escrito","with text support")}</p></div>
 <button onClick={()=>begin()}>{l("Jogar novamente","Play again")}</button>
 <button className="secondary" onClick={onExit}>{l("Voltar ao salão","Back to game hall")}</button></div>
 :<div className="ed-play">
 <div className="ed-hud">{l("Sala","Room")} {room+1}/5 <span aria-label={String(lives)}>{"❤️".repeat(lives)}{"♡".repeat(3-lives)}</span></div>
 <div className="ed-row">{doors.map((d,i)=><button key={i} className={"ed-choice"+(misses.includes(i)?" missed":"")+(i===answer&&(reaction==="win"||!lives)?" treasure":"")} disabled={!!reaction||seen.length<clues.length||misses.includes(i)} aria-label={[i+1,colours[d[0]][ui],animals[d[1]][ui],places[d[2]][ui]].join(", ")} onClick={()=>choose(i)}>
 <Portal door={d}/><span className="ed-index">{i+1} · {colours[d[0]][ui]}</span></button>)}</div>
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
