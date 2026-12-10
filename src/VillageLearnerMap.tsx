import {roomNames} from "./lib/collections/model";
import type {RoomKind} from "./lib/collections/model";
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
export function VillageLearnerMap({route,variant,pack,adventureId,initialFocus,onFocus,onStudy,onPrepare,onAtlas}:{route:readonly RoutePhase[];variant:TargetLocale;pack:boolean;adventureId:string;initialFocus?:string;onFocus?:(id:string)=>void;onStudy:(id:string)=>void;onPrepare:()=>void;onAtlas:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const phases=worldRoute(route,"village"),unlocked=villageUnlocked(route),next=phases.find(p=>p.state==="available")??phases.filter(p=>p.state==="approved").at(-1),[focus,setFocus]=useState(initialFocus??""),[room,setRoom]=useState<RoomKind|null>(null);
 const scroll=useRef<HTMLDivElement>(null),layout=villageRoute(variant),visible=layout.filter(p=>phases.some(r=>r.id===p.id&&["available","approved"].includes(r.state))),current=phases.find(p=>p.id===focus&&["approved","available"].includes(p.state))??next;
 const key="lexorune:village-rooms:"+adventureId+":"+variant;
 const approved=route.filter(p=>p.state==="approved").map(p=>p.id);
 const spaces=[{kind:"library" as const,anchor:"village.identity",xy:[18,15],icon:"book"},{kind:"cinema" as const,anchor:"village.objects",xy:[53,20],icon:"cinema"}].filter(s=>unlocked&&pack&&approved.includes(s.anchor));
 useEffect(()=>{setRoom(null);},[key]);
 useEffect(()=>{const pos=layout.find(p=>p.id===current?.id);if(pos&&scroll.current)scroll.current.scrollLeft=Math.max(0,scroll.current.scrollWidth*pos.xy[0]/100-scroll.current.clientWidth/2);},[current?.id,variant]);
 if(!unlocked)return <section><p>{l("Conclua o Guardião da Ilha para acessar a Vila.","Complete the Island Guardian to access the Village.")}</p><button className="secondary" onClick={onAtlas}>{l("Voltar ao mapa","Back to map")}</button></section>;

 return <section className="village-preview"><div className="tip-row"><h2>{l("Vila das Conexões","Village of Connections")}</h2><button className="secondary" onClick={onAtlas} aria-label={l("Mapa do mundo","World map")}><RuneIcon name="map"/></button></div><div className="village-map-scroll" ref={scroll}><div className="village-map"><VillageLandscape/>
 {pack&&<svg className="village-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{visible.length>1&&<><polyline className="village-route-border" points={visible.map(p=>p.xy.join(",")).join(" ")}/><polyline className="village-route-line" points={visible.map(p=>p.xy.join(",")).join(" ")}/></>}{spaces.map(s=><line key={s.kind} className="village-side-path" x1={layout.find(p=>p.id===s.anchor)?.xy[0]} y1={layout.find(p=>p.id===s.anchor)?.xy[1]} x2={s.xy[0]} y2={s.xy[1]}/>)}</svg>}
 {pack&&visible.map(p=>{const state=phases.find(r=>r.id===p.id)!.state;return <button type="button" className={"village-node "+(state==="approved"?"done":"")} key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-pressed={p.id===current?.id} aria-label={l(...p.name)} onClick={()=>{setFocus(p.id);onFocus?.(p.id);}}>{state==="approved"?"✓":layout.indexOf(p)+1}</button>;})}
 {spaces.map(s=><button type="button" key={s.kind} className="village-node village-secret revealed" style={{left:s.xy[0]+"%",top:s.xy[1]+"%"}} aria-label={l(...roomNames[s.kind])} title={l(...roomNames[s.kind])} data-sfx="none" onClick={()=>setRoom(s.kind)}><RuneIcon name={s.icon}/></button>)}
 </div></div>{!pack?<button type="button" onClick={onPrepare}>{l("Preparar a Vila","Prepare the Village")}</button>:current?<><h3>{l(...(layout.find(p=>p.id===current.id)?.name??[current.id,current.id]))}</h3><button type="button" onClick={()=>{onFocus?.(current.id);onStudy(current.id);}}>{current.state==="approved"?l("Rever fase","Review stage"):l("Continuar missão","Continue mission")}</button></>:<p>{l("Nenhuma fase disponível.","No stage available.")}</p>}{room&&spaces.some(s=>s.kind===room)&&<DeferredScreen><RoomExperience key={key+":"+room} kind={room} variant={variant} adventureId={adventureId} approved={approved} onReviewPhase={id=>{setRoom(null);onStudy(id);}} onExit={()=>setRoom(null)}/></DeferredScreen>}</section>;
}

