import type {ExtraStage} from "./lib/expression-extras";
import {mapHint} from "./lib/map-hint";
import {extraStages} from "./lib/expression-extras";
import {islandPhoneticSlot} from "./lib/phonetic-discovery";
export type MapExtra=ExtraStage|typeof islandPhoneticSlot;
import {useMapPinch} from "./lib/use-map-pinch";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import type {CSSProperties} from "react";
import type {RoutePhase} from "./lib/locale-route";
import {worldMap,worldPoint,visualEdges,focusBox,boxCenter,defaultLocalMapZoom,overviewZoom,overviewNodeScale,cameraScroll,isOpen} from "./lib/world-map";
import {Tip} from "./Tip";
import {RoundAction} from "./RoundAction";
import {useUi} from "./lib/i18n";
import {reducedMotion} from "./lib/performance";
import {visibleSecretClues} from "./lib/secret-clues";
import {MapSecretGlimmer} from "./MapSecretGlimmer";
import {MapNodeIcon} from "./MapNodeIcon";
import type {MapNodeKind} from "./MapNodeIcon";
type Mode={kind:"focus"}|{kind:"all"};
// Small passive props belong to the land; the eligible secret glimmer sits on top of them.
function OptionalProp({id}:{id:string}){
 if(id==="island.extra.01")return <g className="optional-map-prop" pointerEvents="none"><ellipse cy="16" rx="25" ry="5" fill="#8EA563" opacity=".4"/><path d="M-17 13V-14M17 13V-14M-17-12Q0-6 17-12" fill="none" stroke="#70434E" strokeWidth="3" strokeLinecap="round"/><path d="M-15-11l7 3-5 8ZM-3-9l7 2-4 9ZM9-10l7-2-2 10Z" fill="#F59A73" stroke="#70434E" strokeWidth="1.5"/><circle cx="-17" cy="-15" r="3" fill="#FBD68A"/><circle cx="17" cy="-15" r="3" fill="#FBD68A"/></g>;
 if(id==="island.extra.02")return <g className="optional-map-prop" pointerEvents="none"><ellipse cy="16" rx="25" ry="6" fill="#80A65F" opacity=".45"/><path d="M-20 6Q0 15 20 6L17 16Q0 24-17 16Z" fill="#D9C6B9" stroke="#70434E" strokeWidth="2"/><ellipse cy="6" rx="20" ry="7" fill="#89DBDD" stroke="#70434E" strokeWidth="2"/><path d="M0 5V-12q0-5 5-6M-5-7q4 2 5 10" fill="none" stroke="#6BCEE0" strokeWidth="3" strokeLinecap="round"/><path d="M-10 5q5-4 9 0t9 0" fill="none" stroke="#F2FCF2" strokeWidth="1.5"/></g>;
 if(id==="island.postcard.01")return <g className="optional-map-prop" pointerEvents="none"><ellipse cy="17" rx="22" ry="5" fill="#8EA563" opacity=".4"/><path d="M-21 7h42v6h-42zM-16 13v8M16 13v8" fill="#A96742" stroke="#70434E" strokeWidth="2"/><path d="M-12-8H9L7 6Q-1 11-10 6Z" fill="#F7E5C5" stroke="#70434E" strokeWidth="2"/><path d="M8-5q12-2 11 5-1 5-11 5" fill="none" stroke="#70434E" strokeWidth="2.5"/><path d="M-4-10q-3-4 0-7M3-10q3-4 0-7" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round"/></g>;
 return <g className="optional-map-prop" pointerEvents="none"><ellipse cy="15" rx="23" ry="5" fill="#DDBA82" opacity=".6"/><path d="M-15 10Q-18-6 0-14Q18-6 15 10Q0 18-15 10Z" fill="#F6D6C1" stroke="#A87567" strokeWidth="2"/><path d="M0-12V13M-10-6l-3 15M10-6l3 15M-5-10l-2 21M5-10l2 21" stroke="#C58885" strokeWidth="1.5" fill="none"/><circle cx="0" cy="13" r="2" fill="#EDB999"/></g>;
}
export function ArchipelagoMap({route,visible,current,label,onSelect,onPeek,opening,onWorld,due=new Set<string>(),justApproved,extras=[],revealedExtras=[],visitedExtras=[],freshExtra,foundExtra,onExtra,extrasDisabled=false,gamesEligible=false,onGames,reviewControl}:{route:RoutePhase[];visible:RoutePhase[];current?:RoutePhase;variant?:string;label:(p:RoutePhase)=>string;onSelect:(id:string)=>void;onPeek?:(id:string)=>void;opening:boolean;onWorld?:()=>void;due?:ReadonlySet<string>;justApproved?:string;extras?:readonly MapExtra[];revealedExtras?:readonly string[];visitedExtras?:readonly string[];freshExtra?:string|null;foundExtra?:string|null;onExtra?:(s:MapExtra)=>void;extrasDisabled?:boolean;gamesEligible?:boolean;onGames?:()=>void;reviewControl?:React.ReactNode}){
 const {t,locale}=useUi(),en=locale==="en-GB",viewport=useRef<HTMLDivElement>(null),last=useRef<string|null>(null),lastZoom=useRef<number|null>(null),anim=useRef(0);
 const [size,setSize]=useState({w:360,h:420}),[mode,setMode]=useState<Mode>({kind:"focus"}),[loaded,setLoaded]=useState(false),[pinch,setPinch]=useState(1);
 useMapPinch(viewport,pinch,setPinch);
 const overview=mode.kind==="all",edges=visualEdges(route,visible),box=focusBox(current,visible,edges),center=boxCenter(box);
 // Zoom de foco constante (não depende da fase): se mudasse junto com a fase, o mapa redimensionava de uma vez e a câmera parecia pular.
 // Visão geral: afasta até a ilha inteira caber no visor; as fases viram pontos pequenos, os caminhos viram linhas e o palco fica inerte.
 const zoom=(overview?overviewZoom(size.w,size.h):defaultLocalMapZoom(size.w,size.h))*pinch;
 const ns=overview?overviewNodeScale(size.w,size.h):1,lineK=overview?Math.max(.5,ns):1;
 const W=worldMap.width*zoom,H=worldMap.height*zoom;
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const read=()=>setSize({w:el.clientWidth,h:el.clientHeight});read();if(typeof ResizeObserver==="undefined")return;const o=new ResizeObserver(read);o.observe(el);return()=>o.disconnect();},[]);
 useLayoutEffect(()=>{const el=viewport.current;if(!el||size.w===0||(mode.kind!=="all"&&!current))return;const s=cameraScroll(center,zoom,size.w,size.h);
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
 // Maintain phase order so a later phase cannot jump ahead of a pending clue.
 const orderedExtras=[...extras].sort((a,b)=>(route.find(p=>p.id===a.anchor)?.order??0)-(route.find(p=>p.id===b.anchor)?.order??0));
 const shownExtras=visibleSecretClues(orderedExtras,discovered.map(s=>s.id),!!freshExtra||!!foundExtra);
 return <div className="world-map">
 <div className={"world-viewport"+(overview?" overview":"")} ref={viewport} role="region" aria-label={overview?L("Visão geral do Arquipélago das Primeiras Palavras; use o botão Fase atual para voltar ao foco","Overview of the Archipelago of First Words; use the Current stage button to zoom back in"):L("Mapa navegável do Arquipélago das Primeiras Palavras","Scrollable map of the Archipelago of First Words")}>
 <div className={"world-stage"+(loaded?" loaded":"")} style={{width:W,height:H,"--ns":ns} as CSSProperties} inert={overview||undefined}>
  <img className="world-art" src={worldMap.src} width={worldMap.width} height={worldMap.height} alt="" decoding="async" onLoad={()=>setLoaded(true)} draggable={false}/>
  <svg className="world-layer" viewBox={`0 0 ${worldMap.width} ${worldMap.height}`} width={W} height={H} aria-hidden="true">
   <g className="world-ambient"><ellipse className="world-glow" cx="1455" cy="207" rx="30" ry="26"/>
    <g className="world-ripples"><ellipse cx="690" cy="235" rx="64" ry="9"/><ellipse cx="690" cy="235" rx="92" ry="13"/></g>
    <g className="world-cloud c1"><ellipse cx="300" cy="70" rx="120" ry="24"/><ellipse cx="370" cy="58" rx="70" ry="22"/></g>
    <g className="world-cloud c2"><ellipse cx="1000" cy="48" rx="110" ry="20"/><ellipse cx="1060" cy="38" rx="60" ry="18"/></g></g>
   {extraStages.map(s=><g key={s.id} transform={`translate(${s.position.x} ${s.position.y})`}><OptionalProp id={s.id}/></g>)}
   <g transform={`translate(${islandPhoneticSlot.position.x} ${islandPhoneticSlot.position.y})`}><OptionalProp id={islandPhoneticSlot.id}/></g>
   {edges.map(e=>{const a=worldPoint(e.from),b=worldPoint(e.to),done=e.to.state==="approved",mx=(a.x+b.x)/2,my=(a.y+b.y)/2-Math.min(60,Math.hypot(a.x-b.x,a.y-b.y)*.12),d=`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
    return <g key={e.from.id+":"+e.to.id} className={justApproved===e.from.id&&isOpen(e.to)?"newly-open-path":undefined}><path d={d} fill="none" stroke="#2B2D42" strokeWidth={11*lineK} strokeLinecap="round" opacity=".35" vectorEffect="non-scaling-stroke"/><path d={d} fill="none" stroke={done?"#FFD166":"#FFFFFF"} strokeWidth={6*lineK} strokeLinecap="round" strokeDasharray={done?undefined:"2 12"} vectorEffect="non-scaling-stroke"/></g>;})}
   {discovered.map(s=>{const anchor=route.find(p=>p.id===s.anchor);if(!anchor)return null;const p=worldPoint(anchor);return <path key={s.id} className={freshExtra===s.id?"extra-reveal-path":undefined} d={`M${p.x} ${p.y} Q${(p.x+s.position.x)/2+22} ${(p.y+s.position.y)/2} ${s.position.x} ${s.position.y}`} fill="none" stroke="#FFF1AA" strokeWidth={4*lineK} strokeDasharray="4 7" vectorEffect="non-scaling-stroke"/>;})}
   {gamesEligible&&<path d="M545 625 Q605 685 650 725" fill="none" stroke="#FFF1AA" strokeWidth={4*lineK} strokeDasharray="4 7" vectorEffect="non-scaling-stroke"/>}
  </svg>
  {gamesEligible&&<button type="button" className="world-node extra-node" style={{left:690*zoom,top:615*zoom}} aria-label={L("Salão de Jogos","Game Hall")} title={L("Salão de Jogos","Game Hall")} disabled={opening||extrasDisabled} onClick={onGames}><MapNodeIcon kind="games"/></button>}
  {visible.map(p=>{const c=worldPoint(p),open=isOpen(p),selected=current?.id===p.id,guardian=p.id.endsWith(".boss");return <button key={p.id} type="button" className={`archipelago-node world-node ${p.state} ${guardian?"guardian-node":""} ${justApproved===p.id?"just-approved":""} ${selected?"selected":""} ${selected&&opening?"opening":""}`} style={{left:c.x*zoom,top:c.y*zoom}} disabled={opening} aria-pressed={selected} aria-label={open?`${p.order}. ${label(p)} · ${t(p.state==="approved"?"Aplicação escrita aprovada":"Disponível")}${due.has(p.id)?" · "+L("Revisão de 24h","24-hour review"):""}`:`${p.order}. ${label(p)} · ${t("Bloqueada")}`} onClick={()=>open?onSelect(p.id):onPeek?.(p.id)}><MapNodeIcon kind={guardian?"guardian":"phase"} large={guardian} number={guardian?undefined:p.order} reviewDue={due.has(p.id)} selected={selected&&open} state={!open?"locked":p.state==="approved"?"completed":"available"}/></button>;})}
  {shownExtras.map(s=>{const known=discovered.some(d=>d.id===s.id),done=visitedExtras.includes(s.id),kind:MapNodeKind=s.id===islandPhoneticSlot.id?"phonetic":s.id.includes(".postcard.")?"postcard":"secret";return <button key={s.id} type="button" data-sfx="none" className={"world-node extra-node"+(!known?" extra-secret":done?" extra-visited":"")+(freshExtra===s.id?" extra-revealing":"")} style={{left:s.position.x*zoom,top:s.position.y*zoom}} aria-label={known?L("Descoberta opcional: ","Optional discovery: ")+s.title[en?1:0]+(done?L(" · Concluída"," · Completed"):""):L("Luz cintilante","Shimmering light")} title={known?s.title[en?1:0]:undefined} disabled={opening||extrasDisabled} onClick={()=>onExtra?.(s)}>{known?<MapNodeIcon kind={kind} state={done?"completed":"available"}/>:<MapSecretGlimmer/>}</button>;})}{foundExtra&&(()=>{const s=extras.find(x=>x.id===foundExtra);if(!s)return null;return <div className="secret-found" aria-hidden="true" style={{left:s.position.x*zoom,top:s.position.y*zoom}}><i/><i/><i/><i/><i/><i/><span className="secret-found-bubble"><img src="/mascot/lexo-head-happy.webp" alt="" width="26" height="26"/>{en?"You found a secret!":"Você descobriu um segredo!"}</span></div>;})()}{pt&&<div className={"archipelago-pointer world-pointer "+(opening?"opening":"")} style={{left:pt.x*zoom,top:pt.y*zoom-26}} aria-hidden="true"><img className="map-lexo-marker" src="/mascot/lexo-head-happy.webp" alt="" width="38" height="38" draggable={false}/></div>}
 </div></div>
 {reviewControl}<div className="map-help" data-no-page-swipe><Tip label={en?"Map help":"Ajuda do mapa"}>{mapHint(en)}</Tip></div><div className="map-actions"><RoundAction icon={mode.kind==="all"?"focus":"expand"} label={mode.kind==="all"?L("Fase atual","Current stage"):L("Ver tudo","See all")} onClick={()=>{setPinch(1);setMode(x=>x.kind==="all"?{kind:"focus"}:{kind:"all"});}}/>{onWorld&&<RoundAction tone="secondary" icon="map" label="Lexoland" onClick={onWorld}/>}</div></div>;
}
