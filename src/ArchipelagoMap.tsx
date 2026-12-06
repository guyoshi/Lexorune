import {useEffect,useLayoutEffect,useRef} from "react";
import type {RoutePhase} from "./lib/locale-route";
import {chartPoint,chartWidth,cameraOffset,chartEdges,isOpen,chartHeight} from "./lib/archipelago";
import {ArchipelagoArt} from "./ArchipelagoArt";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
export function ArchipelagoMap({route,visible,current,variant,label,onSelect,opening}:{route:RoutePhase[];visible:RoutePhase[];current?:RoutePhase;variant:string;label:(p:RoutePhase)=>string;onSelect:(id:string)=>void;opening:boolean}){
 const {t,locale}=useUi(),viewport=useRef<HTMLDivElement>(null),last=useRef<string|null>(null);
 const width=chartWidth(visible),point=current?chartPoint(current):null;
 useLayoutEffect(()=>{const el=viewport.current;if(!el||!point||!current)return;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;let measured=el.clientWidth;const left=()=>cameraOffset(point.x,el.clientWidth,Math.max(width,el.clientWidth));el.scrollTo({left:left(),behavior:reduced||last.current===null?"auto":"smooth"});last.current=current.id;
 if(typeof ResizeObserver==="undefined")return;const observer=new ResizeObserver(()=>{if(measured===el.clientWidth)return;measured=el.clientWidth;el.scrollTo({left:left(),behavior:"auto"});});observer.observe(el);return()=>observer.disconnect();},[current?.id,width]);
 useEffect(()=>()=>{last.current=null;},[]);
 const edges=chartEdges(route,visible),ids=new Set(visible.map(p=>p.id));
 return <div className="archipelago-viewport" ref={viewport} tabIndex={0} role="region" aria-label={locale==="en-GB"?"Scrollable island adventure map":"Mapa navegável das ilhas"}>
 <div className="archipelago-stage" style={{width,height:chartHeight}}><ArchipelagoArt visible={ids} width={width} variant={variant}/>
 <svg className="archipelago-edges" width={width} height={chartHeight} aria-hidden="true">{edges.map(e=>{const a=chartPoint(e.from),b=chartPoint(e.to),d=`M${a.x} ${a.y} C${(a.x+b.x)/2} ${a.y},${(a.x+b.x)/2} ${b.y},${b.x} ${b.y}`;return <g key={e.from.id+":"+e.to.id}><path d={d} fill="none" stroke="#3b6469" strokeWidth="8" opacity=".4" strokeLinecap="round"/><path d={d} fill="none" stroke={e.to.state==="approved"?"#ffedab":"#fff7dd"} strokeWidth="4" strokeDasharray={e.to.state==="approved"?undefined:"6 11"} strokeLinecap="round"/></g>;})}</svg>
 {visible.map(p=>{const c=chartPoint(p),open=isOpen(p),selected=current?.id===p.id;return <button key={p.id} type="button" className={`archipelago-node ${p.state} ${selected?"selected":""} ${selected&&opening?"opening":""}`} style={{left:c.x,top:c.y}} disabled={!open||opening} aria-pressed={selected} aria-label={open?`${p.order}. ${label(p)} · ${t(p.state==="approved"?"Aplicação escrita aprovada":"Disponível")}`:`${p.order}. ${t("Próxima descoberta")}`} onClick={()=>onSelect(p.id)}><RuneIcon name={p.state==="approved"?"check":p.state==="available"?"play":"lock"}/><small>{p.order}</small></button>;})}
 {point&&<div className={"archipelago-pointer "+(opening?"opening":"")} style={{left:point.x,top:point.y-37}} aria-hidden="true"><svg viewBox="0 0 36 42" width="36" height="42"><path d="M10 2H26V24H34L18 41 2 24H10Z" fill="#ffdc84" stroke="#4b346c" strokeWidth="2.5" strokeLinejoin="round"/><path d="M14 6H22V24H14Z" fill="#fff6c8"/></svg></div>}
 </div></div>;
}
