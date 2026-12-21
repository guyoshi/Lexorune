import type {Adventure} from "./lib/onboarding";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {phaseCompetency} from "./lib/phase-scenes";
import {RuneIcon} from "./RuneIcon";
import {visibleSecretClues} from "./lib/secret-clues";
import {completedDiscoveries,markDiscoveryStarted} from "./lib/discovery-completion";
import {MapSecretGlimmer} from "./MapSecretGlimmer";
import {MapNodeIcon} from "./MapNodeIcon";
import type {MapNodeKind} from "./MapNodeIcon";
import {reducedMotion} from "./lib/performance";
import {playSfxOnce} from "./lib/sfx";
import {VillageDiscovery} from "./VillageDiscovery";
import {worldRoute} from "./lib/world-route";
import type {TargetLocale} from "./lib/early-island";
import type {RoutePhase} from "./lib/locale-route";
// Single learner-map engine for the painted worlds (Village, Forest). A world
// declares its differences as configuration data/slots (see
// lib/village-learner-map-config.tsx and lib/forest-learner-map-config.tsx);
// the engine never branches on the world name. Phases come from the server
// route; optional spaces unlock only after their parent phase is approved and
// the pack exists. Reveals are local navigation preferences persisted under
// the world's exact storage key, never approvals or learning receipts.
type Pair=readonly [string,string];
function spaceKind(kind:string):MapNodeKind{return kind==="library"?"library":kind==="cinema"?"cinema":kind==="postcard"?"postcard":kind==="phonetics"||kind==="sound"?"phonetic":"secret";}
export type LearnerMapNode={id:string;name:Pair;xy:readonly [number,number]};
export type LearnerMapSpace={id:string;parent:string;kind:string;xy?:readonly [number,number]};
export type WorldLearnerMapConfig={
 world:"village"|"forest";
 storageKeyPrefix:string;
 sectionClassName:string;
 mapClassName:string;
 title:Pair;
 lockedMessage:Pair;
 prepareLabel:Pair;
 noStageLabel:Pair;
 unlocked:(route:readonly RoutePhase[])=>boolean;
 layout:(variant:TargetLocale)=>readonly LearnerMapNode[];
 spaces:readonly LearnerMapSpace[];
 eligibleSpaces:(ctx:{approved:readonly string[];variant:TargetLocale;adventure?:Adventure})=>readonly LearnerMapSpace[];
 spacePosition:(space:LearnerMapSpace,variant:TargetLocale)=>readonly [number,number];
 background:React.ReactNode;
 renderPaths:(ctx:{visible:readonly LearnerMapNode[];spaces:readonly LearnerMapSpace[];discovered:readonly string[]})=>React.ReactNode;
 spacePresentation?:(space:LearnerMapSpace)=>{label?:Pair;icon?:string;titleWhenOpen?:boolean};
 roomKinds?:readonly string[];
 roomOpenable?:(kind:string,approved:readonly string[])=>boolean;
 renderRoom?:(ctx:{room:string;key:string;variant:TargetLocale;adventureId:string;approved:readonly string[];onReviewPhase:(id:string)=>void;onExit:()=>void})=>React.ReactNode;
 renderDiscovery?:(ctx:{id:string;adventure?:Adventure;onExit:()=>void})=>React.ReactNode;
 extraNode?:{phaseId:string;label:Pair;xy:readonly [number,number]};
};
export function WorldLearnerMap({config,route,variant,pack,adventureId,adventure,knownSecrets=[],completedSecrets=[],initialFocus,onFocus,onStudy,onPrepare,onAtlas,reviewControl}:{config:WorldLearnerMapConfig;route:readonly RoutePhase[];variant:TargetLocale;pack:boolean;adventureId:string;adventure?:Adventure;knownSecrets?:readonly string[];completedSecrets?:readonly string[];initialFocus?:string;onFocus?:(id:string)=>void;onStudy:(id:string)=>void;onPrepare:()=>void;onAtlas:()=>void;reviewControl?:React.ReactNode}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const phases=worldRoute(route,config.world),unlocked=config.unlocked(route),next=phases.find(p=>p.state==="available")??phases.filter(p=>p.state==="approved").at(-1),[focus,setFocus]=useState(initialFocus??""),[room,setRoom]=useState<string|null>(null),[discovery,setDiscovery]=useState<string|null>(null),[revealed,setRevealed]=useState<string[]>([]),[scopeReady,setScopeReady]=useState(""),[freshSecret,setFreshSecret]=useState<string|null>(null);
 const scroll=useRef<HTMLDivElement>(null),layout=config.layout(variant),visible=layout.filter(p=>phases.some(r=>r.id===p.id&&["available","approved"].includes(r.state))),current=phases.find(p=>p.id===focus&&["approved","available"].includes(p.state))??next;
 const key=config.storageKeyPrefix+adventureId+":"+variant;
 const approved=route.filter(p=>p.state==="approved").map(p=>p.id);
 // Same locations and prerequisites as the Studio. A reveal is a local navigation
 // preference, not a phase approval or a learning receipt.
 const eligible=unlocked&&pack?config.eligibleSpaces({approved,variant,adventure}):[];
 const completed=completedDiscoveries({id:adventureId,target_locale:variant},eligible.map(s=>s.id),completedSecrets);
 const discovered=[...new Set([...revealed,...knownSecrets,...completed])];
 const ordered=[...eligible].sort((a,b)=>(phases.find(p=>p.id===a.parent)?.order??0)-(phases.find(p=>p.id===b.parent)?.order??0));
 const spaces=visibleSecretClues(ordered,discovered,!!freshSecret);
 useEffect(()=>{if(!freshSecret)return;const timer=setTimeout(()=>setFreshSecret(null),reducedMotion()?0:650);return()=>clearTimeout(timer);},[freshSecret]);
 useEffect(()=>{setRoom(null);setDiscovery(null);setFreshSecret(null);let saved:unknown=[];try{saved=JSON.parse(localStorage.getItem(key+":revealed")??"[]");}catch{}setRevealed(Array.isArray(saved)?saved.filter((id):id is string=>typeof id==="string"&&config.spaces.some(s=>s.id===id)):[]);setScopeReady(key);},[key]);
 function visit(id:string){const s=spaces.find(x=>x.id===id);if(!s||scopeReady!==key||freshSecret)return;
  if(!discovered.includes(id)){const next=[...discovered,id];setRevealed(next);try{localStorage.setItem(key+":revealed",JSON.stringify(next));}catch{}setFreshSecret(id);playSfxOnce("discovery",key+":reveal:"+id);return;}
  if(config.roomKinds?.includes(s.kind)){if(config.roomOpenable?.(s.kind,approved))setRoom(s.kind);}else{if(!completed.includes(id))markDiscoveryStarted({id:adventureId,target_locale:variant},id);setDiscovery(s.id);}
 }
 useEffect(()=>{const pos=layout.find(p=>p.id===current?.id);if(pos&&scroll.current)scroll.current.scrollLeft=Math.max(0,scroll.current.scrollWidth*pos.xy[0]/100-scroll.current.clientWidth/2);},[current?.id,variant]);
 if(!unlocked)return <section><p>{l(...config.lockedMessage)}</p><button className="secondary" onClick={onAtlas}>{l("Voltar ao mapa","Back to map")}</button></section>;
 if(scopeReady===key&&discovery&&eligible.some(s=>s.id===discovery))return <div className="extra-session" data-no-page-swipe>{config.renderDiscovery?.({id:discovery,adventure,onExit:()=>setDiscovery(null)})??<VillageDiscovery key={key+":"+discovery} id={discovery} variant={variant} adventureId={adventureId} onDone={()=>setDiscovery(null)} onExit={()=>setDiscovery(null)}/>}</div>;
 return <section className={config.sectionClassName}><div className="tip-row"><h2>{l(...config.title)}</h2><button className="secondary" onClick={onAtlas} aria-label={l("Mapa do mundo","World map")}><RuneIcon name="map"/></button></div><div className="world-review-frame"><div className="village-map-scroll" ref={scroll}><div className={config.mapClassName}>{config.background}
 {pack&&<svg className="village-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{config.renderPaths({visible,spaces,discovered})}</svg>}
 {pack&&visible.map(p=>{const state=phases.find(r=>r.id===p.id)!.state,selected=p.id===current?.id,guardian=p.id.endsWith(".boss");return <button type="button" className={"village-node "+(state==="approved"?"done":"")+(guardian?" guardian-node":"")} key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-pressed={selected} aria-label={l(...p.name)} onClick={()=>{setFocus(p.id);onFocus?.(p.id);}}><MapNodeIcon kind={guardian?"guardian":"phase"} large={guardian} number={guardian?undefined:layout.indexOf(p)+1} selected={selected} state={state==="approved"?"completed":"available"}/></button>;})}
 {pack&&current&&(()=>{const pos=layout.find(p=>p.id===current.id)?.xy??(config.extraNode&&current.id===config.extraNode.phaseId?config.extraNode.xy:undefined);if(!pos)return null;return <div className="world-lexo-head" style={{left:pos[0]+"%",top:pos[1]+"%"}} aria-hidden="true"><img src="/mascot/lexo-head-happy.webp" alt="" width="38" height="38" draggable={false}/></div>;})()}
 {pack&&config.extraNode&&(()=>{const extra=config.extraNode,b=phases.find(r=>r.id===extra.phaseId);if(!b||!["available","approved"].includes(b.state))return null;return <button type="button" className={"village-node guardian-node"+(b.state==="approved"?" done":"")} style={{left:extra.xy[0]+"%",top:extra.xy[1]+"%"}} aria-pressed={current?.id===extra.phaseId} aria-label={l(...extra.label)} onClick={()=>{setFocus(extra.phaseId);onFocus?.(extra.phaseId);}}><MapNodeIcon kind="guardian" large selected={current?.id===extra.phaseId} state={b.state==="approved"?"completed":"available"}/></button>;})()}
 {scopeReady===key&&spaces.map(s=>{const open=discovered.includes(s.id),done=completed.includes(s.id),presentation=config.spacePresentation?.(s),xy=config.spacePosition(s,variant),label=open?(presentation?.label?l(...presentation.label):l("Descoberta","Discovery")):l("Detalhe do cenário","Scenery detail");return <button type="button" key={s.id} className={"village-node village-secret"+(open?" revealed":" secret-clue")+(freshSecret===s.id?" secret-just-revealed":"")} style={{left:xy[0]+"%",top:xy[1]+"%"}} aria-label={label+(done?l(" · Concluída"," · Completed"):"")} title={open&&presentation?.titleWhenOpen?label:undefined} data-sfx="none" onClick={()=>visit(s.id)}>{open?<MapNodeIcon kind={spaceKind(s.kind)} state={done?"completed":"available"}/>:<MapSecretGlimmer/>}</button>;})}
 </div></div>{reviewControl}</div>{!pack?<button type="button" onClick={onPrepare}>{l(...config.prepareLabel)}</button>:current?<><h3>{l(...(layout.find(p=>p.id===current.id)?.name??(config.extraNode&&current.id===config.extraNode.phaseId?config.extraNode.label:[current.id,current.id] as const)))}</h3>{phaseCompetency(current.id,locale)&&<p className="phase-competency">{phaseCompetency(current.id,locale)}</p>}<button type="button" onClick={()=>{onFocus?.(current.id);onStudy(current.id);}}>{current.state==="approved"?l("Rever fase","Review stage"):l("Continuar missão","Continue mission")}</button></>:<p>{l(...config.noStageLabel)}</p>}{room&&spaces.some(s=>s.kind===room)&&config.renderRoom?.({room,key,variant,adventureId,approved,onReviewPhase:id=>{setRoom(null);onStudy(id);},onExit:()=>setRoom(null)})}</section>;
}
