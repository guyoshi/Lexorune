import {BackIcon} from "./BackIcon";
import {FeedbackDot} from "./FeedbackSheet";
import {useBackLayer,BackHistoryContext} from "./lib/use-back-history";
import {useContext} from "react";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {RoomCollection} from "./RoomCollection";
import {LibraryBackdrop} from "./LibraryRoom";
import {roomNames} from "./lib/collections/model";
import type {RoomKind,CollectionItem} from "./lib/collections/model";
import {roomPresentation} from "./lib/collections/presentation";
import {getAudioScene,setAudioScene,playRoomEffect} from "./lib/sfx";
import "./room-experience.css";
import {reducedMotion} from "./lib/performance";
type Phase="enter-close"|"enter-open"|"room"|"exit-close"|"exit-open";
export function RoomExperience({kind,variant,adventureId,approved,preview=false,previewItems,onReviewPhase,onExit}:{kind:RoomKind;variant:string;adventureId?:string;approved:readonly string[];preview?:boolean;previewItems?:readonly CollectionItem[];onReviewPhase?:(phaseId:string)=>void;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,title=l(...roomNames[kind]);
 const [reduced]=useState(()=>reducedMotion()),[phase,setPhase]=useState<Phase>(reduced?"room":"enter-close"),[artFailed,setArtFailed]=useState(false),[reading,setReading]=useState(false),[gaming,setGaming]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),back=useRef<HTMLButtonElement>(null),done=useRef(onExit),originalScene=useRef(getAudioScene());done.current=onExit;
 const lastEffect=useRef<Phase|null>(null),readingRef=useRef(false);readingRef.current=reading||gaming;
 const scene=kind==="library"?"library":kind==="games"?"games":"cinema";
 useLayoutEffect(()=>{const el=dialog.current;if(!el)return;const focused=document.activeElement instanceof HTMLElement?document.activeElement:null;el.showModal();return()=>{if(el.open)el.close();focused?.focus({preventScroll:true});};},[]);
 useEffect(()=>{if(reduced&&kind!=="library")setAudioScene(scene);},[reduced,scene,kind]);
 // The cover is still part of the library soundscape. Only reading requests the normal fade to silence.
 useLayoutEffect(()=>{if(kind==="library"&&phase==="room")setAudioScene(reading?"silent":scene);},[kind,phase,reading,scene]);
 useLayoutEffect(()=>{if(kind==="games"&&phase==="room")setAudioScene(gaming?"silent":scene);},[kind,phase,gaming,scene]);
 useEffect(()=>()=>{if(getAudioScene()===scene||(kind==="library"||kind==="games")&&readingRef.current&&getAudioScene()==="silent")setAudioScene(originalScene.current);},[scene,kind]);
 useEffect(()=>{
  if(phase==="room"){back.current?.focus({preventScroll:true});return;}
  if(phase==="enter-open")setAudioScene(scene);
  if(phase==="exit-open")setAudioScene(originalScene.current);
  if(lastEffect.current!==phase){lastEffect.current=phase;playRoomEffect(kind,phase.endsWith("close")?"close":"open");}
  const timer=setTimeout(()=>{if(phase==="enter-close")setPhase("enter-open");else if(phase==="enter-open")setPhase("room");else if(phase==="exit-close")setPhase("exit-open");else done.current();},360);
  return()=>clearTimeout(timer);
 },[phase]);
 function leave(){if(phase==="exit-close"||phase==="exit-open")return;if(reduced||phase==="enter-close"){done.current();return;}setPhase("exit-close");}
 const backHistory=useContext(BackHistoryContext);
 useBackLayer(1,()=>{leave();return false;},70);
 const show=phase==="enter-open"||phase==="room"||phase==="exit-close",art=roomPresentation[kind].background,hasArt=!!art&&!artFailed;
 return <dialog ref={dialog} className={"room-experience room-"+kind+" "+phase} aria-label={title} onCancel={e=>{e.preventDefault();if(!backHistory?.localBack())leave();}} data-no-page-swipe>
 {art&&!artFailed&&!show&&<img className="room-preload" src={art} alt="" aria-hidden="true" loading="eager" onError={()=>setArtFailed(true)}/>}
 {show&&<div className={"room-interior"+(hasArt?" has-room-art":"")}>{hasArt&&art&&<img className="room-background" src={art} alt="" decoding="async" onError={()=>setArtFailed(true)}/>}<header className="room-header"><button ref={back} type="button" className="back-chevron" data-sfx={kind==="library"?"back":"none"} onClick={leave} aria-label={l("Voltar ao mapa","Back to map")}><BackIcon/></button><h1>{title}</h1>{preview&&<small>{l("Prévia","Preview")}</small>}<FeedbackDot className="inline" context={"room:"+kind} variant={variant}/></header>
 <div className="room-hero" aria-hidden="true">{hasArt?null:kind==="library"?<LibraryBackdrop/>:<div className="room-placeholder-art" aria-hidden="true">{kind==="cinema"?<><div className="room-screen"/><div className="room-seats"><i/><i/><i/><i/><i/></div></>:<div className="room-machines"><i/><i/><i/><i/></div>}</div>}</div>
 <RoomCollection kind={kind} variant={variant} adventureId={adventureId} approved={approved} preview={preview} previewItems={previewItems} onReviewPhase={onReviewPhase} onReadingChange={setReading} onGamingChange={setGaming} active={phase==="room"||reduced}/></div>}
 {phase!=="room"&&<div className="room-transition" aria-hidden="true"><div className="room-transition-left"/><div className="room-transition-right"/></div>}
 </dialog>;
}
