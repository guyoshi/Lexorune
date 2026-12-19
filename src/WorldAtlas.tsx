import {useMapPinch} from "./lib/use-map-pinch";
import {mapHint} from "./lib/map-hint";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import type {CSSProperties,ReactNode} from "react";
import {RoundAction} from "./RoundAction";
import {firstJourney} from "./lib/journey-map";
import {cameraPosition,lexolandSize,worldLandmarks,worldRoutes} from "./lib/lexoland-map";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {useUi} from "./lib/i18n";
import {reducedMotion} from "./lib/performance";

export const glyphs:Record<string,string>={
 island:"wave",village:"home",forest:"tree",city:"town",desert:"sun",mountains:"mountain",
 future:"portal",ocean:"boat",kingdom:"castle",crossroads:"crossroads",ruins:"ruins",
 harbour:"harbour",workshop:"gear",debate:"debate",observatory:"telescope"
};
export function WorldAtlas({selected,onSelect,currentWorld="island",info,entering=false,reviewControl,unlocked=[]}:{selected:string;onSelect:(id:string)=>void;currentWorld?:string;info?:ReactNode;entering?:boolean;reviewControl?:ReactNode;unlocked?:string[]}){
 const {t,locale}=useUi(),en=locale==="en-GB",viewport=useRef<HTMLDivElement>(null),last=useRef<string|null>(null),lastScale=useRef<number|null>(null);
 const [overview,setOverview]=useState(false),[size,setSize]=useState({width:0,height:0}),[pinch,setPinch]=useState(1);
 useMapPinch(viewport,pinch,setPinch);
 const focusScale=typeof window!=="undefined"&&window.innerWidth<650?.68:1;
 const fit=size.width?Math.min(size.width/lexolandSize.width,(size.height||window.innerHeight*.55)/lexolandSize.height):focusScale;
 const scale=(overview?fit:focusScale)*pinch,nodeScale=overview?Math.min(1,Math.max(.55,fit*3.2)):1;
 const focused=worldLandmarks[selected]??worldLandmarks[currentWorld];
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const update=()=>setSize({width:el.clientWidth,height:el.clientHeight});update();
  if(typeof ResizeObserver==="undefined")return;const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect();},[]);
 useLayoutEffect(()=>{const el=viewport.current;if(!el||!size.width||!size.height)return;
  const {left,top}=cameraPosition(focused,scale,size.width,size.height);
  const reduced=reducedMotion();
  el.scrollTo({left,top,behavior:reduced||last.current===null||overview||lastScale.current!==scale?"auto":"smooth"});last.current=selected;lastScale.current=scale;
 },[selected,scale,size.width,size.height,overview]);
 const [justUnlocked,setJustUnlocked]=useState<string[]>([]);
 useEffect(()=>{try{const raw=localStorage.getItem("lexorune:atlas-unlocked-seen");const seen=raw?JSON.parse(raw) as string[]:null;const fresh=seen?unlocked.filter(id=>!seen.includes(id)):[];if(fresh.length)setJustUnlocked(fresh);localStorage.setItem("lexorune:atlas-unlocked-seen",JSON.stringify(unlocked));}catch{}},[unlocked.join(",")]);
 const toggle=()=>{setPinch(1);if(overview){onSelect(currentWorld);setOverview(false);}else setOverview(true);};
 return <section className="lexoland-atlas" aria-label="Lexoland">
  <div className={"atlas-frame"+(entering?" atlas-entering":"")}>
  <div className={"world-atlas"+(overview?" overview":"")} ref={viewport} tabIndex={0} role="region" aria-label={locale==="en-GB"?"Scrollable map of Lexoland":"Mapa navegável de Lexoland"}>
   <div className="atlas-stage" style={{width:lexolandSize.width*scale,height:lexolandSize.height*scale,"--ns":nodeScale} as CSSProperties}>
    <img className="atlas-image" src="/worlds/atlas/map.webp" width={lexolandSize.width} height={lexolandSize.height} alt="" draggable={false}/>
    <svg className="atlas-routes" viewBox={`0 0 ${lexolandSize.width} ${lexolandSize.height}`} aria-hidden="true" focusable="false">
     {worldRoutes.map(r=><path key={`${r.from}-${r.to}`} d={r.d} className={`atlas-route ${r.kind}`}/>)}
    </svg>
    {firstJourney.map(w=>{const p=worldLandmarks[w.id],here=w.id===currentWorld,active=w.id===selected;
     return <button key={w.id} type="button" className={`atlas-node ${here?"current":"preparing"} ${active?"selected":""} ${justUnlocked.includes(w.id)?"just-unlocked":""}`} style={{left:p.x*scale,top:p.y*scale}} aria-pressed={active} aria-current={here?"location":undefined}
      aria-label={`${t(w.title)} · ${w.chapter.toUpperCase()} · ${t(here?"Mundo atual":"Em preparação")}`} onClick={()=>onSelect(w.id)} title={t(w.title)}>
      <span className="atlas-medallion"><RuneIcon name={glyphs[w.id]}/>{!here&&<span className="atlas-lock" aria-hidden="true"><RuneIcon name="lock"/></span>}</span>
      {active&&<span className="atlas-label">{t(w.title)}</span>}
     </button>;
    })}
   </div>
  </div>
  {reviewControl}<div className="map-help" data-no-page-swipe><Tip label={en?"Map help":"Ajuda do mapa"}>{mapHint(en)}</Tip></div><div className="map-overlay"><RoundAction icon={overview?"focus":"expand"} label={overview?(en?"My world":"Meu mundo"):(en?"See all":"Ver tudo")} onClick={toggle}/></div>
  </div>
  {info&&<div className="map-info">{info}</div>}
 </section>;
}
