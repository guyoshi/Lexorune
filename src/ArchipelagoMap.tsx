import type {ExtraStage} from "./lib/expression-extras";
import {postcardStages} from "./lib/expression-extras";
import {useMapPinch} from "./lib/use-map-pinch";
import {useEffect,useId,useLayoutEffect,useRef,useState} from "react";
import type {RoutePhase} from "./lib/locale-route";
import {worldMap,worldPoint,visualEdges,focusBox,boxCenter,focusZoom,fitZoom,cameraScroll,isOpen} from "./lib/world-map";
import {RuneIcon} from "./RuneIcon";
import {RoundAction} from "./RoundAction";
import {useUi} from "./lib/i18n";
type Mode={kind:"focus"}|{kind:"all"};
const reducedMotion=()=>typeof window!=="undefined"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function ArchipelagoMap({route,visible,current,label,onSelect,opening,onWorld,due=new Set<string>(),justApproved,extras=[],revealedExtras=[],visitedExtras=[],onExtra,extrasDisabled=false}:{route:RoutePhase[];visible:RoutePhase[];current?:RoutePhase;variant?:string;label:(p:RoutePhase)=>string;onSelect:(id:string)=>void;opening:boolean;onWorld?:()=>void;due?:ReadonlySet<string>;justApproved?:string;extras?:readonly ExtraStage[];revealedExtras?:readonly string[];visitedExtras?:readonly string[];onExtra?:(s:ExtraStage)=>void;extrasDisabled?:boolean}){
 const {t,locale}=useUi(),en=locale==="en-GB",viewport=useRef<HTMLDivElement>(null),last=useRef<string|null>(null),lastZoom=useRef<number|null>(null),anim=useRef(0),fogId=useId().replace(/:/g,"");
 const [size,setSize]=useState({w:360,h:420}),[mode,setMode]=useState<Mode>({kind:"focus"}),[loaded,setLoaded]=useState(false),[pinch,setPinch]=useState(1);
 useMapPinch(viewport,pinch,setPinch);
 const edges=visualEdges(route,visible),box=focusBox(current,visible,edges),center=boxCenter(box);
 // Zoom de foco constante (não depende da fase): se mudasse junto com a fase, o mapa redimensionava de uma vez e a câmera parecia pular.
 const zoom=(mode.kind==="all"?fitZoom(size.w,size.h):focusZoom({x0:0,y0:0,x1:700,y1:520},size.w,size.h))*pinch;
 const W=worldMap.width*zoom,H=worldMap.height*zoom;
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const read=()=>setSize({w:el.clientWidth,h:el.clientHeight});read();if(typeof ResizeObserver==="undefined")return;const o=new ResizeObserver(read);o.observe(el);return()=>o.disconnect();},[]);
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const c=mode.kind==="all"?{x:worldMap.width/2,y:worldMap.height/2}:center,s=cameraScroll(c,zoom,size.w,size.h);
  cancelAnimationFrame(anim.current);
  if(reducedMotion()||last.current===null||lastZoom.current!==zoom)el.scrollTo({left:s.left,top:s.top,behavior:"auto"});
  else{const x0=el.scrollLeft,y0=el.scrollTop,t0=performance.now(),D=750,step=(now:number)=>{const k=Math.min(1,(now-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;el.scrollLeft=x0+(s.left-x0)*e;el.scrollTop=y0+(s.top-y0)*e;if(k<1)anim.current=requestAnimationFrame(step);};anim.current=requestAnimationFrame(step);}
  last.current=current?.id??"";lastZoom.current=zoom;return()=>cancelAnimationFrame(anim.current);},
  [current?.id,visible.length,zoom,size.w,size.h,mode.kind]);
 useEffect(()=>()=>{last.current=null;},[]);
 useEffect(()=>{setMode({kind:"focus"});setPinch(1);},[current?.id]);
 const L=(pt:string,en_:string)=>en?en_:pt,ids=new Set(visible.map(p=>p.id));
 const pt=current?worldPoint(current):null;
 const discovered=extras.filter(s=>revealedExtras.includes(s.id)||visitedExtras.includes(s.id));
 return <div className="world-map">
 <div className="world-viewport" ref={viewport} role="region" aria-label={L("Mapa navegável do Arquipélago das Primeiras Palavras","Scrollable map of the Archipelago of First Words")}>
 <div className={"world-stage"+(loaded?" loaded":"")} style={{width:W,height:H}}>
  <img className="world-art" src={worldMap.src} width={worldMap.width} height={worldMap.height} alt="" decoding="async" onLoad={()=>setLoaded(true)} draggable={false}/>
  <svg className="world-layer" viewBox={`0 0 ${worldMap.width} ${worldMap.height}`} width={W} height={H} aria-hidden="true">
   <defs><filter id={fogId+"b"} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="42"/></filter>
    <mask id={fogId} maskUnits="userSpaceOnUse" x="0" y="0" width={worldMap.width} height={worldMap.height}><rect width={worldMap.width} height={worldMap.height} fill="#fff"/>
     {discovered.map(s=><circle key={s.id} cx={s.position.x} cy={s.position.y} r={95} fill="#000" filter={`url(#${fogId}b)`}/>)}{visible.map(p=>{const c=worldPoint(p);return <circle key={p.id} cx={c.x} cy={c.y} r={worldMap.reveal} fill="#000" filter={`url(#${fogId}b)`}/>;})}</mask></defs>
   <g className="world-ambient"><ellipse className="world-glow" cx="1445" cy="212" rx="30" ry="26"/>
    <g className="world-ripples"><ellipse cx="672" cy="206" rx="64" ry="9"/><ellipse cx="672" cy="206" rx="92" ry="13"/></g>
    <g className="world-cloud c1"><ellipse cx="300" cy="70" rx="120" ry="24"/><ellipse cx="370" cy="58" rx="70" ry="22"/></g>
    <g className="world-cloud c2"><ellipse cx="1000" cy="48" rx="110" ry="20"/><ellipse cx="1060" cy="38" rx="60" ry="18"/></g></g>
   {postcardStages.map(s=><g key={s.id} transform={`translate(${s.position.x} ${s.position.y})`} pointerEvents="none" opacity=".8">{s.id==="island.postcard.01"?<><path d="M-15 -12H13L10 9Q0 16 -10 9Z" fill="#F4E3B7" stroke="#573B43" strokeWidth="2"/><path d="M12 -8Q26 -10 22 2Q19 8 11 5" fill="none" stroke="#573B43" strokeWidth="3"/><ellipse cx="-1" cy="-12" rx="14" ry="3" fill="#976043"/></>:<><path d="M-18 9Q-19 -13 0 -18Q19 -13 18 9Q0 20 -18 9Z" fill="#F2D8B9" stroke="#A87864" strokeWidth="2"/><path d="M0 -15V12M-12 -9L-4 12M12 -9L4 12" fill="none" stroke="#A87864" strokeWidth="2"/></>}</g>)}
   {edges.map(e=>{const a=worldPoint(e.from),b=worldPoint(e.to),done=e.to.state==="approved",mx=(a.x+b.x)/2,my=(a.y+b.y)/2-Math.min(60,Math.hypot(a.x-b.x,a.y-b.y)*.12),d=`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
    return <g key={e.from.id+":"+e.to.id} className={justApproved===e.from.id&&isOpen(e.to)?"newly-open-path":undefined}><path d={d} fill="none" stroke="#2B2D42" strokeWidth="11" strokeLinecap="round" opacity=".35" vectorEffect="non-scaling-stroke"/><path d={d} fill="none" stroke={done?"#FFD166":"#FFFFFF"} strokeWidth="6" strokeLinecap="round" strokeDasharray={done?undefined:"2 12"} vectorEffect="non-scaling-stroke"/></g>;})}
   {discovered.map(s=>{const anchor=route.find(p=>p.id===s.anchor);if(!anchor)return null;const p=worldPoint(anchor);return <path key={s.id} d={`M${p.x} ${p.y} Q${(p.x+s.position.x)/2+22} ${(p.y+s.position.y)/2} ${s.position.x} ${s.position.y}`} fill="none" stroke="#FFF1AA" strokeWidth="4" strokeDasharray="4 7" vectorEffect="non-scaling-stroke"/>;})}<rect className="world-fog" width={worldMap.width} height={worldMap.height} mask={`url(#${fogId})`}/>
  </svg>
  {visible.map(p=>{const c=worldPoint(p),open=isOpen(p),selected=current?.id===p.id;return <button key={p.id} type="button" className={`archipelago-node world-node ${p.state} ${justApproved===p.id?"just-approved":""} ${selected?"selected":""} ${selected&&opening?"opening":""}`} style={{left:c.x*zoom,top:c.y*zoom}} disabled={!open||opening} aria-pressed={selected} aria-label={open?`${p.order}. ${label(p)} · ${t(p.state==="approved"?"Aplicação escrita aprovada":"Disponível")}${due.has(p.id)?" · "+L("Revisão de 24h","24-hour review"):""}`:`${p.order}. ${t("Próxima descoberta")}`} onClick={()=>onSelect(p.id)}><RuneIcon name={p.state==="approved"?"check":p.state==="available"?"play":"lock"}/><small>{p.order}</small>{due.has(p.id)&&<span className="map-review-mark" title={L("Revisão de 24h","24-hour review")}><RuneIcon name="reviewagain"/></span>}</button>;})}
  {extras.map(s=>{const known=discovered.some(d=>d.id===s.id),done=visitedExtras.includes(s.id);return <button key={s.id} type="button" className={"world-node extra-node"+(!known?" extra-secret":done?" extra-visited":"")} style={{left:s.position.x*zoom,top:s.position.y*zoom}} aria-label={known?L("Descoberta opcional: ","Optional discovery: ")+s.title[en?1:0]:L("Luz cintilante","Shimmering light")} title={known?s.title[en?1:0]:undefined} disabled={opening||extrasDisabled} onClick={()=>onExtra?.(s)}>{known?<span aria-hidden="true">{done?"✓":"✦"}</span>:<svg className="secret-glimmer" viewBox="0 0 44 44" aria-hidden="true"><circle className="secret-halo" cx="22" cy="24" r="13" fill="#FFF1AE" opacity=".24"/><path className="secret-mote" d="M22 13l2.4 8.6 8.6 2.4-8.6 2.4L22 35l-2.4-8.6L11 24l8.6-2.4Z" fill="#FFFBE5" stroke="#BC8C3D" strokeWidth="1.1"/><circle className="secret-dust" cx="33" cy="15" r="2" fill="#FFF1AE"/><circle className="secret-dust second" cx="12" cy="31" r="1.5" fill="#FFFBE5"/></svg>}</button>;})}{pt&&<div className={"archipelago-pointer world-pointer "+(opening?"opening":"")} style={{left:pt.x*zoom,top:pt.y*zoom-38}} aria-hidden="true"><img className="mobile-only map-lexo-marker" src="/mascot/lexo-head-happy.webp" alt="" draggable={false}/><svg viewBox="0 0 36 42" width="36" height="42"><path d="M10 2H26V24H34L18 41 2 24H10Z" fill="#FFD166" stroke="#2B2D42" strokeWidth="3" strokeLinejoin="round"/></svg></div>}
 </div></div>
 <div className="map-actions"><RoundAction icon={mode.kind==="all"?"focus":"expand"} label={mode.kind==="all"?L("Fase atual","Current stage"):L("Ver tudo","See all")} onClick={()=>{setPinch(1);setMode(x=>x.kind==="all"?{kind:"focus"}:{kind:"all"});}}/>{onWorld&&<RoundAction tone="secondary" icon="map" label="Lexoland" onClick={onWorld}/>}</div></div>;
}
