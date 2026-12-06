import {useEffect,useId,useLayoutEffect,useRef,useState} from "react";
import type {RoutePhase} from "./lib/locale-route";
import {worldMap,worldPoint,visualEdges,focusBox,boxCenter,focusZoom,fitZoom,cameraScroll,zoomStep,isOpen} from "./lib/world-map";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
type Mode={kind:"focus"}|{kind:"all"}|{kind:"manual";zoom:number};
const reducedMotion=()=>typeof window!=="undefined"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function ArchipelagoMap({route,visible,current,label,onSelect,opening}:{route:RoutePhase[];visible:RoutePhase[];current?:RoutePhase;variant?:string;label:(p:RoutePhase)=>string;onSelect:(id:string)=>void;opening:boolean}){
 const {t,locale}=useUi(),en=locale==="en-GB",viewport=useRef<HTMLDivElement>(null),last=useRef<string|null>(null),fogId=useId().replace(/:/g,"");
 const [size,setSize]=useState({w:360,h:420}),[mode,setMode]=useState<Mode>({kind:"focus"}),[loaded,setLoaded]=useState(false);
 const edges=visualEdges(route,visible),box=focusBox(current,visible,edges),center=boxCenter(box);
 const zoom=mode.kind==="all"?fitZoom(size.w,size.h):mode.kind==="manual"?mode.zoom:focusZoom(box,size.w,size.h);
 const W=worldMap.width*zoom,H=worldMap.height*zoom;
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const read=()=>setSize({w:el.clientWidth,h:el.clientHeight});read();if(typeof ResizeObserver==="undefined")return;const o=new ResizeObserver(read);o.observe(el);return()=>o.disconnect();},[]);
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const c=mode.kind==="all"?{x:worldMap.width/2,y:worldMap.height/2}:center,s=cameraScroll(c,zoom,size.w,size.h);
  el.scrollTo({left:s.left,top:s.top,behavior:reducedMotion()||last.current===null?"auto":"smooth"});last.current=current?.id??"";},
  [current?.id,visible.length,zoom,size.w,size.h,mode.kind]);
 useEffect(()=>()=>{last.current=null;},[]);
 useEffect(()=>{setMode({kind:"focus"});},[current?.id]);
 const L=(pt:string,en_:string)=>en?en_:pt,ids=new Set(visible.map(p=>p.id));
 const manual=(dir:1|-1)=>setMode({kind:"manual",zoom:zoomStep(zoom,dir,size.w,size.h)});
 const pt=current?worldPoint(current):null;
 return <div className="world-map">
 <div className="world-zoom" role="group" aria-label={L("Zoom do mapa","Map zoom")}>
  <button type="button" onClick={()=>manual(1)} aria-label={L("Aproximar","Zoom in")}>+</button>
  <button type="button" onClick={()=>manual(-1)} aria-label={L("Afastar","Zoom out")}>−</button>
  <button type="button" className={mode.kind==="focus"?"on":""} onClick={()=>setMode({kind:"focus"})}>{L("Fase atual","Current stage")}</button>
  <button type="button" className={mode.kind==="all"?"on":""} onClick={()=>setMode({kind:"all"})}>{L("Ver tudo","See all")}</button>
 </div>
 <div className="world-viewport" ref={viewport} tabIndex={0} role="region" aria-label={L("Mapa navegável do Arquipélago das Primeiras Palavras","Scrollable map of the Archipelago of First Words")}>
 <div className={"world-stage"+(loaded?" loaded":"")} style={{width:W,height:H}}>
  <img className="world-art" src={worldMap.src} width={worldMap.width} height={worldMap.height} alt="" decoding="async" onLoad={()=>setLoaded(true)} draggable={false}/>
  <svg className="world-layer" viewBox={`0 0 ${worldMap.width} ${worldMap.height}`} width={W} height={H} aria-hidden="true">
   <defs><filter id={fogId+"b"} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="42"/></filter>
    <mask id={fogId} maskUnits="userSpaceOnUse" x="0" y="0" width={worldMap.width} height={worldMap.height}><rect width={worldMap.width} height={worldMap.height} fill="#fff"/>
     {visible.map(p=>{const c=worldPoint(p);return <circle key={p.id} cx={c.x} cy={c.y} r={worldMap.reveal} fill="#000" filter={`url(#${fogId}b)`}/>;})}</mask></defs>
   <g className="world-ambient"><ellipse className="world-glow" cx="1445" cy="212" rx="30" ry="26"/>
    <g className="world-ripples"><ellipse cx="672" cy="206" rx="64" ry="9"/><ellipse cx="672" cy="206" rx="92" ry="13"/></g>
    <g className="world-cloud c1"><ellipse cx="300" cy="70" rx="120" ry="24"/><ellipse cx="370" cy="58" rx="70" ry="22"/></g>
    <g className="world-cloud c2"><ellipse cx="1000" cy="48" rx="110" ry="20"/><ellipse cx="1060" cy="38" rx="60" ry="18"/></g></g>
   {edges.map(e=>{const a=worldPoint(e.from),b=worldPoint(e.to),done=e.to.state==="approved",mx=(a.x+b.x)/2,my=(a.y+b.y)/2-Math.min(60,Math.hypot(a.x-b.x,a.y-b.y)*.12),d=`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
    return <g key={e.from.id+":"+e.to.id}><path d={d} fill="none" stroke="#2B2D42" strokeWidth="11" strokeLinecap="round" opacity=".35" vectorEffect="non-scaling-stroke"/><path d={d} fill="none" stroke={done?"#FFD166":"#FFFFFF"} strokeWidth="6" strokeLinecap="round" strokeDasharray={done?undefined:"2 12"} vectorEffect="non-scaling-stroke"/></g>;})}
   <rect className="world-fog" width={worldMap.width} height={worldMap.height} mask={`url(#${fogId})`}/>
  </svg>
  {visible.map(p=>{const c=worldPoint(p),open=isOpen(p),selected=current?.id===p.id;return <button key={p.id} type="button" className={`archipelago-node world-node ${p.state} ${selected?"selected":""} ${selected&&opening?"opening":""}`} style={{left:c.x*zoom,top:c.y*zoom}} disabled={!open||opening} aria-pressed={selected} aria-label={open?`${p.order}. ${label(p)} · ${t(p.state==="approved"?"Aplicação escrita aprovada":"Disponível")}`:`${p.order}. ${t("Próxima descoberta")}`} onClick={()=>onSelect(p.id)}><RuneIcon name={p.state==="approved"?"check":p.state==="available"?"play":"lock"}/><small>{p.order}</small></button>;})}
  {pt&&<div className={"archipelago-pointer world-pointer "+(opening?"opening":"")} style={{left:pt.x*zoom,top:pt.y*zoom-38}} aria-hidden="true"><svg viewBox="0 0 36 42" width="36" height="42"><path d="M10 2H26V24H34L18 41 2 24H10Z" fill="#FFD166" stroke="#2B2D42" strokeWidth="3" strokeLinejoin="round"/></svg></div>}
 </div></div></div>;
}
