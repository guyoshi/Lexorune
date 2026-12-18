import type {Adventure} from "./lib/onboarding";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {visibleSecretClues} from "./lib/secret-clues";
import {completedDiscoveries,markDiscoveryStarted} from "./lib/discovery-completion";
import {MapSecretGlimmer} from "./MapSecretGlimmer";
import {reducedMotion} from "./lib/performance";
import {playSfxOnce} from "./lib/sfx";
import {VillageDiscovery} from "./VillageDiscovery";
import {forestRoute,forestSpacePosition} from "./lib/forest-preview";
import {forestSpaces,forestEligible} from "./lib/forest-discoveries";
import {worldRoute,forestUnlocked} from "./lib/world-route";
import {guardianScene} from "./lib/guardian-scenes";
import type {TargetLocale} from "./lib/early-island";
import type {RoutePhase} from "./lib/locale-route";
import "./forest-map.css";
// World 3 learner map. Mirrors the Village map: phases come from the server route; optional spaces
// unlock only after their parent phase is approved and the pack exists. Reveals are local navigation
// preferences, never approvals or learning receipts.
export function ForestLearnerMap({route,variant,pack,adventureId,adventure,knownSecrets=[],completedSecrets=[],initialFocus,onFocus,onStudy,onPrepare,onAtlas,reviewControl}:{route:readonly RoutePhase[];variant:TargetLocale;pack:boolean;adventureId:string;adventure?:Adventure;knownSecrets?:readonly string[];completedSecrets?:readonly string[];initialFocus?:string;onFocus?:(id:string)=>void;onStudy:(id:string)=>void;onPrepare:()=>void;onAtlas:()=>void;reviewControl?:React.ReactNode}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const phases=worldRoute(route,"forest"),unlocked=forestUnlocked(route),layout=forestRoute(variant);
 const next=phases.find(p=>p.state==="available")??phases.filter(p=>p.state==="approved").at(-1);
 const [focus,setFocus]=useState(initialFocus??""),[discovery,setDiscovery]=useState<string|null>(null),[revealed,setRevealed]=useState<string[]>([]),[scopeReady,setScopeReady]=useState(""),[freshSecret,setFreshSecret]=useState<string|null>(null);
 const scroll=useRef<HTMLDivElement>(null);
 const visible=layout.filter(p=>phases.some(r=>r.id===p.id&&["available","approved"].includes(r.state))),current=phases.find(p=>p.id===focus&&["approved","available"].includes(p.state))??next;
 const key="lexorune:forest-rooms:"+adventureId+":"+variant,approved=route.filter(p=>p.state==="approved").map(p=>p.id);
 const eligible=unlocked&&pack?forestSpaces.filter(s=>forestEligible(s.parent,approved,true)&&variant!=="es-MX"):[];
 const completed=completedDiscoveries({id:adventureId,target_locale:variant},eligible.map(s=>s.id),completedSecrets);
 const discovered=[...new Set([...revealed,...knownSecrets,...completed])];
 const ordered=[...eligible].sort((a,b)=>(phases.find(p=>p.id===a.parent)?.order??0)-(phases.find(p=>p.id===b.parent)?.order??0));
 const spaces=visibleSecretClues(ordered,discovered,!!freshSecret);
 useEffect(()=>{if(!freshSecret)return;const timer=setTimeout(()=>setFreshSecret(null),reducedMotion()?0:650);return()=>clearTimeout(timer);},[freshSecret]);
 useEffect(()=>{setDiscovery(null);setFreshSecret(null);let saved:unknown=[];try{saved=JSON.parse(localStorage.getItem(key+":revealed")??"[]");}catch{}setRevealed(Array.isArray(saved)?saved.filter((id):id is string=>typeof id==="string"&&forestSpaces.some(s=>s.id===id)):[]);setScopeReady(key);},[key]);
 function visit(id:string){const s=spaces.find(x=>x.id===id);if(!s||scopeReady!==key||freshSecret)return;
  if(!discovered.includes(id)){const n=[...discovered,id];setRevealed(n);try{localStorage.setItem(key+":revealed",JSON.stringify(n));}catch{}setFreshSecret(id);playSfxOnce("discovery",key+":reveal:"+id);return;}
  if(!completed.includes(id))markDiscoveryStarted({id:adventureId,target_locale:variant},id);setDiscovery(s.id);
 }
 useEffect(()=>{const pos=layout.find(p=>p.id===current?.id);if(pos&&scroll.current)scroll.current.scrollLeft=Math.max(0,scroll.current.scrollWidth*pos.xy[0]/100-scroll.current.clientWidth/2);},[current?.id,variant]);
 if(!unlocked)return <section><p>{l("Conclua a Vila para acessar a Floresta.","Complete the Village to access the Forest.")}</p><button className="secondary" onClick={onAtlas}>{l("Voltar ao mapa","Back to map")}</button></section>;
 if(scopeReady===key&&discovery&&eligible.some(s=>s.id===discovery))return <div className="extra-session" data-no-page-swipe><VillageDiscovery key={key+":"+discovery} id={discovery} variant={variant} adventureId={adventureId} onDone={()=>setDiscovery(null)} onExit={()=>setDiscovery(null)}/></div>;
 return <section className="village-preview forest-preview"><div className="tip-row"><h2>{l("Floresta do Relógio","Clockwood Forest")}</h2><button className="secondary" onClick={onAtlas} aria-label={l("Mapa do mundo","World map")}><RuneIcon name="map"/></button></div><div className="world-review-frame"><div className="village-map-scroll" ref={scroll}><div className="village-map forest-map learner-map"><img className="village-landscape" src="/worlds/03-forest/map/map.webp" width={1672} height={941} alt="" aria-hidden="true" draggable={false}/>
 {pack&&<svg className="village-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{visible.length>1&&<><polyline className="village-route-border" points={visible.map(p=>p.xy.join(",")).join(" ")}/><polyline className="village-route-line" points={visible.map(p=>p.xy.join(",")).join(" ")}/></>}</svg>}
 {pack&&visible.map(p=>{const state=phases.find(r=>r.id===p.id)!.state;return <button type="button" className={"village-node "+(state==="approved"?"done":"")} key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-pressed={p.id===current?.id} aria-label={l(...p.name)} onClick={()=>{setFocus(p.id);onFocus?.(p.id);}}>{state==="approved"?"✓":layout.indexOf(p)+1}</button>;})}
 {pack&&(()=>{const b=phases.find(r=>r.id==="forest.boss");if(!b||!["available","approved"].includes(b.state))return null;const sp=guardianScene("forest").spot;return <button type="button" className={"village-node village-secret revealed"+(b.state==="approved"?" done":"")} style={{left:sp[0]+"%",top:sp[1]+"%"}} aria-pressed={current?.id==="forest.boss"} aria-label={l("Guardião do Relógio","Clock Keeper")} onClick={()=>{setFocus("forest.boss");onFocus?.("forest.boss");}}>{b.state==="approved"?"✓":"⚔"}</button>;})()}
 {scopeReady===key&&spaces.map(s=>{const open=discovered.includes(s.id),done=completed.includes(s.id),xy=forestSpacePosition(s.parent,variant,forestSpaces.findIndex(x=>x.parent===s.parent)+forestSpaces.filter(x=>x.parent===s.parent).findIndex(x=>x.id===s.id));return <button type="button" key={s.id} className={"village-node village-secret"+(open?" revealed":" secret-clue")+(freshSecret===s.id?" secret-just-revealed":"")} style={{left:xy[0]+"%",top:xy[1]+"%"}} aria-label={open?l("Descoberta","Discovery")+(done?l(" · Concluída"," · Completed"):""):l("Detalhe do cenário","Scenery detail")} data-sfx="none" onClick={()=>visit(s.id)}>{open?"✦":<MapSecretGlimmer/>}{open&&done&&<span className="secret-completion-check" aria-hidden="true"><RuneIcon name="check"/></span>}</button>;})}
 </div></div>{reviewControl}</div>{!pack?<button type="button" onClick={onPrepare}>{l("Preparar a Floresta","Prepare the Forest")}</button>:current?<><h3>{l(...(layout.find(p=>p.id===current.id)?.name??(current.id==="forest.boss"?["Guardião do Relógio","Clock Keeper"] as const:[current.id,current.id] as const)))}</h3><button type="button" onClick={()=>{onFocus?.(current.id);onStudy(current.id);}}>{current.state==="approved"?l("Rever fase","Review stage"):l("Continuar missão","Continue mission")}</button></>:<p>{l("Nenhuma fase disponível agora.","No stage available right now.")}</p>}</section>;
}
