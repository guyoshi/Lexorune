import {useLayoutEffect,useRef,useState} from "react";
import {firstJourney} from "./lib/journey-map";
import {cameraPosition,lexolandSize,worldLandmarks,worldRoutes} from "./lib/lexoland-map";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";

const glyphs:Record<string,string>={
 island:"wave",village:"home",forest:"tree",city:"town",desert:"sun",mountains:"mountain",
 future:"portal",ocean:"boat",kingdom:"castle",crossroads:"crossroads",ruins:"ruins",
 harbour:"harbour",workshop:"gear",debate:"debate",observatory:"telescope"
};
const steps=[.68,.84,1,1.22];

export function WorldAtlas({selected,onSelect,currentWorld="island"}:{selected:string;onSelect:(id:string)=>void;currentWorld?:string}){
 const {t,locale}=useUi(),viewport=useRef<HTMLDivElement>(null),last=useRef<string|null>(null);
 const [level,setLevel]=useState(()=>window.innerWidth<650?0:2),[overview,setOverview]=useState(false);
 const [size,setSize]=useState({width:0,height:0});
 const fit=size.width&&size.height?Math.min(size.width/lexolandSize.width,size.height/lexolandSize.height):steps[level];
 const scale=overview?fit:steps[level];
 const focused=worldLandmarks[selected]??worldLandmarks[currentWorld];
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const update=()=>setSize({width:el.clientWidth,height:el.clientHeight});update();
  if(typeof ResizeObserver==="undefined")return;const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect();},[]);
 useLayoutEffect(()=>{const el=viewport.current;if(!el||!size.width||!size.height)return;
  const {left,top}=cameraPosition(focused,scale,size.width,size.height);
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollTo({left,top,behavior:reduced||last.current===null||overview?"auto":"smooth"});last.current=selected;
 },[selected,scale,size.width,size.height,overview]);
 const zoom=(direction:-1|1)=>{setOverview(false);setLevel(n=>Math.max(0,Math.min(steps.length-1,n+direction)));};
 const controls=<div className="atlas-controls" aria-label={locale==="en-GB"?"Map controls":"Controles do mapa"}>
  <button type="button" className="secondary" aria-label={locale==="en-GB"?"Zoom out":"Afastar mapa"} onClick={()=>zoom(-1)} disabled={!overview&&level===0}><RuneIcon name="minus"/></button>
  <button type="button" className="secondary" aria-label={locale==="en-GB"?"Zoom in":"Aproximar mapa"} onClick={()=>zoom(1)} disabled={!overview&&level===steps.length-1}><RuneIcon name="plus"/></button>
  <button type="button" className="secondary" aria-label={locale==="en-GB"?"Show the whole map":"Ver mapa inteiro"} aria-pressed={overview} onClick={()=>setOverview(true)}><RuneIcon name="map"/></button>
  <button type="button" className="secondary" aria-label={locale==="en-GB"?"Go to my world":"Voltar ao meu mundo"} onClick={()=>{onSelect(currentWorld);setOverview(false);}}><RuneIcon name="pin"/></button>
 </div>;
 return <section className="lexoland-atlas" aria-label="Lexoland">
  {controls}
  <div className="world-atlas" ref={viewport} tabIndex={0} role="region" aria-label={locale==="en-GB"?"Scrollable map of Lexoland":"Mapa navegável de Lexoland"}>
   <div className="atlas-stage" style={{width:lexolandSize.width*scale,height:lexolandSize.height*scale}}>
    <img className="atlas-image" src="/lexoland-map.webp" width={lexolandSize.width} height={lexolandSize.height} alt="" draggable={false}/>
    <svg className="atlas-routes" viewBox={`0 0 ${lexolandSize.width} ${lexolandSize.height}`} aria-hidden="true" focusable="false">
     {worldRoutes.map(r=><path key={`${r.from}-${r.to}`} d={r.d} className={`atlas-route ${r.kind}`}/>)}
    </svg>
    {firstJourney.map(w=>{const p=worldLandmarks[w.id],here=w.id===currentWorld,active=w.id===selected;
     return <button key={w.id} type="button" className={`atlas-node ${here?"current":"preparing"} ${active?"selected":""}`} style={{left:p.x*scale,top:p.y*scale}} aria-pressed={active} aria-current={here?"location":undefined}
      aria-label={`${t(w.title)} · ${w.chapter.toUpperCase()} · ${t(here?"Mundo atual":"Em preparação")}`} onClick={()=>onSelect(w.id)} title={t(w.title)}>
      <span className="atlas-medallion"><RuneIcon name={glyphs[w.id]}/>{!here&&<span className="atlas-lock" aria-hidden="true"><RuneIcon name="lock"/></span>}</span>
      {active&&<span className="atlas-label">{t(w.title)}</span>}
     </button>;
    })}
   </div>
  </div>
  <p className="atlas-help">{locale==="en-GB"?"Drag or scroll to explore. Select a world to see its details.":"Arraste ou deslize para explorar. Selecione um mundo para ver os detalhes."}</p>
 </section>;
}
