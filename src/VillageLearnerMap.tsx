import type {Adventure} from "./lib/onboarding";
import {PhoneticDiscovery} from "./PhoneticDiscovery";
import {roomNames} from "./lib/collections/model";
import type {RoomKind} from "./lib/collections/model";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {visibleSecretClues} from "./lib/secret-clues";
import {completedDiscoveries,markDiscoveryStarted} from "./lib/discovery-completion";
import {MapSecretGlimmer} from "./MapSecretGlimmer";
import {reducedMotion} from "./lib/performance";
import {playSfxOnce} from "./lib/sfx";
import {VillageLandscape} from "./VillageLandscape";
import {lazy} from "react";
import {DeferredScreen} from "./DeferredScreen";
const RoomExperience=lazy(()=>import("./RoomExperience").then(m=>({default:m.RoomExperience})));
import {villageRoute,villageSpaces,villageRoutePath,villageSidePath} from "./lib/village-preview";
import {VillageDiscovery} from "./VillageDiscovery";
import {roomAnchors} from "./lib/collections/model";
import {worldRoute,villageUnlocked} from "./lib/world-route";
import type {TargetLocale} from "./lib/early-island";
import type {RoutePhase} from "./lib/locale-route";
export function VillageLearnerMap({route,variant,pack,adventureId,adventure,knownSecrets=[],completedSecrets=[],initialFocus,onFocus,onStudy,onPrepare,onAtlas,reviewControl}:{route:readonly RoutePhase[];variant:TargetLocale;pack:boolean;adventureId:string;adventure?:Adventure;knownSecrets?:readonly string[];completedSecrets?:readonly string[];initialFocus?:string;onFocus?:(id:string)=>void;onStudy:(id:string)=>void;onPrepare:()=>void;onAtlas:()=>void;reviewControl?:React.ReactNode}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const phases=worldRoute(route,"village"),unlocked=villageUnlocked(route),next=phases.find(p=>p.state==="available")??phases.filter(p=>p.state==="approved").at(-1),[focus,setFocus]=useState(initialFocus??""),[room,setRoom]=useState<RoomKind|null>(null),[discovery,setDiscovery]=useState<string|null>(null),[revealed,setRevealed]=useState<string[]>([]),[scopeReady,setScopeReady]=useState(""),[freshSecret,setFreshSecret]=useState<string|null>(null);
 const scroll=useRef<HTMLDivElement>(null),layout=villageRoute(variant),visible=layout.filter(p=>phases.some(r=>r.id===p.id&&["available","approved"].includes(r.state))),current=phases.find(p=>p.id===focus&&["approved","available"].includes(p.state))??next;
 const key="lexorune:village-rooms:"+adventureId+":"+variant;
 const approved=route.filter(p=>p.state==="approved").map(p=>p.id);
 // Same locations and prerequisites as the Studio. A reveal is a local navigation
 // preference, not a phase approval or a learning receipt.
 const eligible=unlocked&&pack?villageSpaces.filter(s=>(s.kind!=="phonetics"||!!adventure)&&approved.includes(s.parent)&&(variant!=="es-MX"||s.kind==="library"||s.kind==="cinema")):[];
 const completed=completedDiscoveries({id:adventureId,target_locale:variant},eligible.map(s=>s.id),completedSecrets);
 const discovered=[...new Set([...revealed,...knownSecrets,...completed])];
 const ordered=[...eligible].sort((a,b)=>(phases.find(p=>p.id===a.parent)?.order??0)-(phases.find(p=>p.id===b.parent)?.order??0));
 const spaces=visibleSecretClues(ordered,discovered,!!freshSecret);
 useEffect(()=>{if(!freshSecret)return;const timer=setTimeout(()=>setFreshSecret(null),reducedMotion()?0:650);return()=>clearTimeout(timer);},[freshSecret]);
 useEffect(()=>{setRoom(null);setDiscovery(null);setFreshSecret(null);let saved:unknown=[];try{saved=JSON.parse(localStorage.getItem(key+":revealed")??"[]");}catch{}setRevealed(Array.isArray(saved)?saved.filter((id):id is string=>typeof id==="string"&&villageSpaces.some(s=>s.id===id)):[]);setScopeReady(key);},[key]);
 function visit(id:string){const s=spaces.find(x=>x.id===id);if(!s||scopeReady!==key||freshSecret)return;
  if(!discovered.includes(id)){const next=[...discovered,id];setRevealed(next);try{localStorage.setItem(key+":revealed",JSON.stringify(next));}catch{}setFreshSecret(id);playSfxOnce("discovery",key+":reveal:"+id);return;}
  if(s.kind==="library"||s.kind==="cinema"){if(approved.includes(roomAnchors[s.kind]))setRoom(s.kind);}else{if(!completed.includes(id))markDiscoveryStarted({id:adventureId,target_locale:variant},id);setDiscovery(s.id);}
 }
 useEffect(()=>{const pos=layout.find(p=>p.id===current?.id);if(pos&&scroll.current)scroll.current.scrollLeft=Math.max(0,scroll.current.scrollWidth*pos.xy[0]/100-scroll.current.clientWidth/2);},[current?.id,variant]);
 if(!unlocked)return <section><p>{l("Conclua o Guardião da Ilha para acessar a Vila.","Complete the Island Guardian to access the Village.")}</p><button className="secondary" onClick={onAtlas}>{l("Voltar ao mapa","Back to map")}</button></section>;

 if(scopeReady===key&&adventure&&discovery==="village.secret.phonetics.01"&&eligible.some(s=>s.id===discovery))return <div className="extra-session" data-no-page-swipe><PhoneticDiscovery adventure={adventure} world="village" onExit={()=>setDiscovery(null)}/></div>;
 if(scopeReady===key&&discovery&&eligible.some(s=>s.id===discovery))return <div className="extra-session" data-no-page-swipe><VillageDiscovery key={key+":"+discovery} id={discovery} variant={variant} adventureId={adventureId} onDone={()=>setDiscovery(null)} onExit={()=>setDiscovery(null)}/></div>;
 return <section className="village-preview"><div className="tip-row"><h2>{l("Vila das Conexões","Village of Connections")}</h2><button className="secondary" onClick={onAtlas} aria-label={l("Mapa do mundo","World map")}><RuneIcon name="map"/></button></div><div className="world-review-frame"><div className="village-map-scroll" ref={scroll}><div className="village-map learner-map"><VillageLandscape/>
 {pack&&<svg className="village-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{visible.length>1&&<><path className="village-route-border" d={villageRoutePath(visible)}/><path className="village-route-line" d={villageRoutePath(visible)}/></>}{spaces.filter(s=>discovered.includes(s.id)).map(s=><path key={s.id} className="village-side-path" d={villageSidePath(s.id)}/>)}</svg>}
 {pack&&visible.map(p=>{const state=phases.find(r=>r.id===p.id)!.state;return <button type="button" className={"village-node "+(state==="approved"?"done":"")} key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-pressed={p.id===current?.id} aria-label={l(...p.name)} onClick={()=>{setFocus(p.id);onFocus?.(p.id);}}>{state==="approved"?"✓":layout.indexOf(p)+1}</button>;})}
 {scopeReady===key&&spaces.map(s=>{const open=discovered.includes(s.id),done=completed.includes(s.id),isRoom=s.kind==="library"||s.kind==="cinema",label=open?(isRoom?l(...roomNames[s.kind as RoomKind]):l("Descoberta","Discovery")):l("Detalhe do cenário","Scenery detail");return <button type="button" key={s.id} className={"village-node village-secret"+(open?" revealed":" secret-clue")+(freshSecret===s.id?" secret-just-revealed":"")} style={{left:s.xy[0]+"%",top:s.xy[1]+"%"}} aria-label={label+(done?l(" · Concluída"," · Completed"):"")} title={open?label:undefined} data-sfx="none" onClick={()=>visit(s.id)}>{open?(isRoom?<RuneIcon name={s.kind==="library"?"book":"cinema"}/>:"✧"):<MapSecretGlimmer/>}{open&&done&&<span className="secret-completion-check" aria-hidden="true"><RuneIcon name="check"/></span>}</button>;})}
 </div></div>{reviewControl}</div>{!pack?<button type="button" onClick={onPrepare}>{l("Preparar a Vila","Prepare the Village")}</button>:current?<><h3>{l(...(layout.find(p=>p.id===current.id)?.name??[current.id,current.id]))}</h3><button type="button" onClick={()=>{onFocus?.(current.id);onStudy(current.id);}}>{current.state==="approved"?l("Rever fase","Review stage"):l("Continuar missão","Continue mission")}</button></>:<p>{l("Nenhuma fase disponível.","No stage available.")}</p>}{room&&spaces.some(s=>s.kind===room)&&<DeferredScreen><RoomExperience key={key+":"+room} kind={room} variant={variant} adventureId={adventureId} approved={approved} onReviewPhase={id=>{setRoom(null);onStudy(id);}} onExit={()=>setRoom(null)}/></DeferredScreen>}</section>;
}

