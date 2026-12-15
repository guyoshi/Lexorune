import {islandGuardian} from "./lib/worlds/island/guardian";
import {support} from "./lib/study/core";
import {useEffect,useRef,useState} from "react";
import {RuneIcon} from "./RuneIcon";
import {RuneCompanion} from "./RuneCompanion";
import {useUi} from "./lib/i18n";
import {playSfxOnce} from "./lib/sfx";
import {worldMap,worldLandmarks as islandLandmarks} from "./lib/world-map";
import {VillageLandscape} from "./VillageLandscape";
import {villageRoute} from "./lib/village-preview";
import type {TargetLocale} from "./lib/early-island";
import "./world-arrival.css";
import {useLearnerName} from "./LearnerVoice";
import {addressLearner} from "./lib/learner-voice";
import {goalLexoLine} from "./lib/goal-context";
import {reducedMotion} from "./lib/performance";
export const atlasName=(locale:string)=>locale==="pt-BR"?"Lexolândia":locale.startsWith("es")?"Lexolandia":"Lexoland";
export function arrivalSeen(key:string){try{return localStorage.getItem("lexorune:arrival:"+key)==="1";}catch{return false;}}
export function markArrivalSeen(key:string){try{localStorage.setItem("lexorune:arrival:"+key,"1");}catch{}}
export function WorldArrival({world,variant="en-GB",scope,onDone,preview=false,goal,goalDetail}:{goal?:string;goalDetail?:string|null;world:"island"|"village";variant?:TargetLocale;scope:string;onDone:()=>void;preview?:boolean}){
 const {locale}=useUi(),learner=useLearnerName(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,reduced=useState(()=>reducedMotion())[0];
 const arrivalLine=(base:string)=>{const g=goal?goalLexoLine(goal,goalDetail,locale):null;return g?addressLearner(g+".",learner)+" "+base:addressLearner(base,learner);};
 const [arrived,setArrived]=useState(false),[leaving,setLeaving]=useState(false),stage=useRef<HTMLDivElement>(null),done=useRef(onDone),timer=useRef<ReturnType<typeof setTimeout>|null>(null);done.current=onDone;
 const island=world==="island",title=island?l("Arquipélago das Primeiras Palavras","Archipelago of First Words"):l("Vila das Conexões","Village of Connections");
 const place=island?l("Praça das Boas-vindas","Welcome Square"):l("Portão dos Vizinhos","Neighbours’ Gate");
 const width=island?worldMap.width:1000,height=island?worldMap.height:550;
 const first=island?islandLandmarks["island.greet"]:{x:(villageRoute(variant)[0]?.xy[0]??12)*10,y:(villageRoute(variant)[0]?.xy[1]??70)*5.5};
 const [{start,end}]=useState(()=>{const vw=window.innerWidth,vh=window.innerHeight,s=Math.max(vw/width,vh/height),zoom=s*1.35;return {start:`translate(${vw-width*s}px,${(vh-height*s)/2}px) scale(${s})`,end:`translate(${Math.min(0,Math.max(vw-width*zoom,vw*.45-first.x*zoom))}px,${Math.min(0,Math.max(vh-height*zoom,vh*.42-first.y*zoom))}px) scale(${zoom})`};});
 useEffect(()=>{playSfxOnce("worldDiscovery",preview?"preview:"+scope+":"+world:scope+":"+world);if(reduced){setArrived(true);return;}const animation=stage.current?.animate([{transform:start},{transform:end}],{duration:5700,easing:"cubic-bezier(.45,0,.22,1)",fill:"forwards"});if(!animation){setArrived(true);return;}animation.onfinish=()=>setArrived(true);return()=>animation.cancel();},[]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 function finish(){if(leaving)return;setLeaving(true);timer.current=setTimeout(()=>done.current(),reduced?0:450);}
 return <div className="world-arrival" role="dialog" aria-modal="true" aria-label={title}><div className="arrival-stage" ref={stage} style={{width,height,transform:reduced?end:start}}>{island?<img src={worldMap.src} alt="" draggable={false}/>:<VillageLandscape/>}</div><div className="arrival-title"><small>{atlasName(locale)}</small><h1>{title}</h1></div><div className="arrival-white-in" aria-hidden="true"/><button className="intro-skip" type="button" aria-label={l("Pular chegada","Skip arrival")} onClick={finish}><RuneIcon name="exit"/></button>{arrived&&<div className="arrival-guide"><RuneCompanion face="excited" say={arrivalLine(island?support(islandGuardian.promise,locale):l("Olha só, uma vila cheia de histórias! Vamos conhecer os moradores. O primeiro caminho começa no Portão dos Vizinhos.","Look, a village full of stories! Let's meet the locals. Our first path begins at the Neighbours’ Gate."))}/><button type="button" onClick={finish}>{place} <RuneIcon name="play"/></button></div>}{leaving&&<div className="arrival-white-out" aria-hidden="true"/>}</div>;
}
