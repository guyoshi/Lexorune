import {useEffect,useRef,useState} from "react";
import {firstJourney} from "./lib/journey-map";
import {lexolandSize,worldLandmarks} from "./lib/lexoland-map";
import type {WorldPoint} from "./lib/lexoland-map";
import {glyphs} from "./WorldAtlas";
import {RuneIcon} from "./RuneIcon";
import {RuneCompanion} from "./RuneCompanion";
import {useUi} from "./lib/i18n";
// Abertura (primeira vez): fade do branco para o mapa inteiro, câmera até o Mundo 1, ícones surgem, Lexo fala escrevendo.
const key=(u:string)=>"lexorune:intro:"+u;
export const introSeen=(u:string)=>{try{return localStorage.getItem(key(u))==="1";}catch{return false;}};
export const markIntroSeen=(u:string)=>{try{localStorage.setItem(key(u),"1");}catch{/* sem armazenamento */}};
type Cam={tx:number;ty:number;s:number};
const {width:W,height:H}=lexolandSize;
function cam(p:WorldPoint,s:number,vw:number,vh:number,anchorY:number):Cam{
 return {s,tx:Math.min(0,Math.max(vw-W*s,vw*.5-p.x*s)),ty:Math.min(0,Math.max(vh-H*s,vh*anchorY-p.y*s))};
}
const css=(c:Cam)=>`translate(${c.tx}px,${c.ty}px) scale(${c.s})`;
export function Intro({onDone}:{onDone:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [{start,end}]=useState(()=>{const vw=window.innerWidth,vh=window.innerHeight,s0=Math.max(vw/W,vh/H);
  return {start:cam({x:1250,y:330},s0,vw,vh,.4),end:cam(worldLandmarks.island,s0*1.45,vw,vh,.36)};});
 const reduced=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches)[0];
 const stage=useRef<HTMLDivElement>(null),[arrived,setArrived]=useState(false),[line,setLine]=useState(0),[ready,setReady]=useState(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{
  if(reduced){const t=setTimeout(()=>setArrived(true),700);return()=>clearTimeout(t);}
  const a=stage.current?.animate([{transform:css(start)},{transform:css(end)}],{duration:7000,easing:"cubic-bezier(.45,0,.2,1)",fill:"forwards"});
  if(!a){setArrived(true);return;}
  a.onfinish=()=>setArrived(true);return()=>a.cancel();
 },[]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 const lines=[l("Esta é Lexoland.","This is Lexoland."),l("Sua primeira parada é aqui. Toque e descubra o resto.","Your first stop is right here. Tap and discover the rest.")];
 const vw=window.innerWidth,vh=window.innerHeight;
 const nodes=firstJourney.map(w=>({id:w.id,x:worldLandmarks[w.id].x*end.s+end.tx,y:worldLandmarks[w.id].y*end.s+end.ty})).filter(n=>n.x>24&&n.x<vw-24&&n.y>60&&n.y<vh*.62);
 return <div className="intro" role="dialog" aria-label={l("Abertura","Opening")}>
  <div className="intro-stage" ref={stage} style={{width:W,height:H,transform:css(reduced?end:start)}}><img src="/lexoland-map.webp" width={W} height={H} alt="" draggable={false} decoding="async"/></div>
  {arrived&&<div className="intro-nodes" aria-hidden="true">{nodes.map((n,i)=><span key={n.id} className={"intro-node"+(n.id==="island"?" current":"")} style={{left:n.x,top:n.y,animationDelay:(n.id==="island"?0:200+i*140)+"ms"}}><span className="intro-medal"><RuneIcon name={glyphs[n.id]}/></span></span>)}</div>}
  <div className="intro-fade" aria-hidden="true"/>
  <button type="button" className="intro-skip" aria-label={l("Pular abertura","Skip opening")} title={l("Pular","Skip")} onClick={onDone}><RuneIcon name="exit"/></button>
  {arrived&&<div className="intro-lexo"><RuneCompanion key={line} face={line===0?"excited":"happy"} say={lines[line]} type={{speed:38,onDone:()=>{if(line===0)timer.current=setTimeout(()=>setLine(1),1000);else setReady(true);}}}/>{ready&&<button type="button" onClick={onDone}>{l("Começar","Start")} <RuneIcon name="play"/></button>}</div>}
 </div>;
}
