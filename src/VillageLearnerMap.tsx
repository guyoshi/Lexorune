import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {VillageLandscape} from "./VillageLandscape";
import {lazy} from "react";
import {DeferredScreen} from "./DeferredScreen";
const RoomExperience=lazy(()=>import("./RoomExperience").then(m=>({default:m.RoomExperience})));
import {villageRoute} from "./lib/village-preview";
import {worldRoute,villageUnlocked} from "./lib/world-route";
import type {TargetLocale} from "./lib/early-island";
import type {RoutePhase} from "./lib/locale-route";
import {playSfxOnce} from "./lib/sfx";
export function VillageLearnerMap({route,variant,pack,adventureId,initialFocus,onFocus,onStudy,onPrepare,onAtlas}:{route:readonly RoutePhase[];variant:TargetLocale;pack:boolean;adventureId:string;initialFocus?:string;onFocus?:(id:string)=>void;onStudy:(id:string)=>void;onPrepare:()=>void;onAtlas:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const phases=worldRoute(route,"village"),unlocked=villageUnlocked(route),next=phases.find(p=>p.state==="available")??phases.filter(p=>p.state==="approved").at(-1),[focus,setFocus]=useState(initialFocus??""),[library,setLibrary]=useState(false),[revealed,setRevealed]=useState(false);
 const scroll=useRef<HTMLDivElement>(null),layout=villageRoute(variant),visible=layout.filter(p=>phases.some(r=>r.id===p.id&&["available","approved"].includes(r.state))),current=phases.find(p=>p.id===focus&&["approved","available"].includes(p.state))??next;
 const key="lexorune:village-library:"+adventureId+":"+variant;
 const eligible=unlocked&&pack&&phases.some(p=>p.id==="village.profile"&&p.state==="approved");
 useEffect(()=>{try{setRevealed(localStorage.getItem(key)==="1");}catch{setRevealed(false);}setLibrary(false);},[key]);
 useEffect(()=>{const pos=layout.find(p=>p.id===current?.id);if(pos&&scroll.current)scroll.current.scrollLeft=Math.max(0,scroll.current.scrollWidth*pos.xy[0]/100-scroll.current.clientWidth/2);},[current?.id,variant]);
 if(!unlocked)return <section><p>{l("Conclua o Guardião da Ilha para acessar a Vila.","Complete the Island Guardian to access the Village.")}</p><button className="secondary" onClick={onAtlas}>{l("Voltar ao mapa","Back to map")}</button></section>;

 return <section className="village-preview"><div className="tip-row"><h2>{l("Vila das Conexões","Village of Connections")}</h2><button className="secondary" onClick={onAtlas} aria-label={l("Mapa do mundo","World map")}><RuneIcon name="map"/></button></div><div className="village-map-scroll" ref={scroll}><div className="village-map"><VillageLandscape/>
 {pack&&<svg className="village-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{visible.length>1&&<><polyline className="village-route-border" points={visible.map(p=>p.xy.join(",")).join(" ")}/><polyline className="village-route-line" points={visible.map(p=>p.xy.join(",")).join(" ")}/></>}{eligible&&revealed&&<line className="village-side-path" x1={layout.find(p=>p.id==="village.profile")?.xy[0]} y1={layout.find(p=>p.id==="village.profile")?.xy[1]} x2="91" y2="14"/>}</svg>}
 {pack&&visible.map(p=>{const state=phases.find(r=>r.id===p.id)!.state;return <button type="button" className={"village-node "+(state==="approved"?"done":"")} key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-pressed={p.id===current?.id} aria-label={l(...p.name)} onClick={()=>{setFocus(p.id);onFocus?.(p.id);}}>{state==="approved"?"✓":layout.indexOf(p)+1}</button>;})}
 {eligible&&<button type="button" className={"village-node village-secret "+(revealed?"revealed":"")} style={{left:"91%",top:"14%"}} aria-label={revealed?l("Biblioteca","Library"):l("Detalhe do cenário","Scenery detail")} data-sfx="none" onClick={()=>{if(revealed)setLibrary(true);else{setRevealed(true);try{localStorage.setItem(key,"1");}catch{}playSfxOnce("discovery",key);}}}>{revealed?<RuneIcon name="book"/>:"✦"}</button>}
 </div></div>{!pack?<button type="button" onClick={onPrepare}>{l("Preparar a Vila","Prepare the Village")}</button>:current?<><h3>{l(...(layout.find(p=>p.id===current.id)?.name??[current.id,current.id]))}</h3><button type="button" onClick={()=>{onFocus?.(current.id);onStudy(current.id);}}>{current.state==="approved"?l("Rever fase","Review stage"):l("Continuar missão","Continue mission")}</button></>:<p>{l("Nenhuma fase disponível.","No stage available.")}</p>}{library&&eligible&&<DeferredScreen><RoomExperience key={key} kind="library" variant={variant} adventureId={adventureId} approved={route.filter(p=>p.state==="approved").map(p=>p.id)} onReviewPhase={id=>{setLibrary(false);onStudy(id);}} onExit={()=>setLibrary(false)}/></DeferredScreen>}</section>;
}

