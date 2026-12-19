import {useEffect,useRef,useState} from "react";
import {RoomExperience} from "./RoomExperience";
import type {RoomKind} from "./lib/collections/model";
import {useUi} from "./lib/i18n";
import {upcomingWorlds,upcomingRoute,upcomingTrailPaths,forestPortal,readPreviewFocus,savePreviewFocus,previewPortalCrossing} from "./lib/upcoming-world-maps";
import type {UpcomingWorld,MapLocale} from "./lib/upcoming-world-maps";
import "./upcoming-world-preview.css";
import {reducedMotion} from "./lib/performance";
import {MapNodeIcon} from "./MapNodeIcon";
import {setAudioScene,getAudioScene} from "./lib/sfx";
export function UpcomingWorldPreview({initialWorld="forest",initialVariant="en-GB",embedded=false}:{initialWorld?:UpcomingWorld;initialVariant?:MapLocale;embedded?:boolean}={}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt;
 const [world,setWorld]=useState<UpcomingWorld>(initialWorld),[variant,setVariant]=useState<MapLocale>(initialVariant),[index,setIndex]=useState(()=>readPreviewFocus(initialWorld,initialVariant)),[showExtras,setShowExtras]=useState(false),[extra,setExtra]=useState<string|null>(null),[room,setRoom]=useState<RoomKind|null>(null);
 const [missing,setMissing]=useState(false),[transition,setTransition]=useState(false),[retry,setRetry]=useState(0);
 const scroll=useRef<HTMLDivElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),entered=useRef(false);
 useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);},[]);
 useEffect(()=>{if(embedded)return;const previous=getAudioScene();setAudioScene(world==="city"?"city":world==="desert"?"desert":world==="forest"?"forest":"silent");return()=>setAudioScene(previous);},[world,embedded]);
 const config=upcomingWorlds[world],route=upcomingRoute(world,variant),current=route[index]??route[0];
 useEffect(()=>{const el=scroll.current;if(!el)return;const reduced=reducedMotion();el.scrollTo({left:Math.max(0,el.scrollWidth*current.xy[0]/100-el.clientWidth/2),top:Math.max(0,el.scrollHeight*current.xy[1]/100-el.clientHeight/2),behavior:reduced||!entered.current?"auto":"smooth"});entered.current=true;},[world,index,variant]);
 function move(action:()=>void,fade:boolean){if(timer.current!==null)return;if(!fade||reducedMotion()){action();return;}setTransition(true);timer.current=setTimeout(()=>{action();setTransition(false);timer.current=null;},420);}
 function selectPhase(i:number){if(!route[i])return;move(()=>{setIndex(i);savePreviewFocus(world,variant,i);setExtra(null);},previewPortalCrossing(world,index,i));}
 function pick(w:UpcomingWorld){if(w===world)return;move(()=>{entered.current=false;setWorld(w);setIndex(readPreviewFocus(w,variant));setMissing(false);setExtra(null);},true);}
 function pickVariant(v:MapLocale){if(v===variant||transition)return;entered.current=false;setVariant(v);setIndex(readPreviewFocus(world,v));setExtra(null);}
 const selectedExtra=config.extras.find(x=>x.id===extra);
 return <section className={"upcoming-preview"+(embedded?" studio-world-embedded":"")}>{!embedded&&<h2>{l("Mundos 3 a 5 · Navegação editorial","Worlds 3 to 5 · Map preview")}</h2>}<p className="hint">{l("Somente Studio. Todas as fases são selecionáveis para inspeção, sem aulas, progresso ou desbloqueios reais.","Studio only. All stages can be inspected; no lessons, progress or real unlocks.")}</p>
 <div className="upcoming-controls">{!embedded&&<><label>{l("Mundo","World")}<select value={world} disabled={transition} onChange={e=>pick(e.target.value as UpcomingWorld)}><option value="forest">{l(...upcomingWorlds.forest.title)}</option><option value="city">{l(...upcomingWorlds.city.title)}</option><option value="desert">{l(...upcomingWorlds.desert.title)}</option></select></label><label>{l("Idioma","Language")}<select value={variant} disabled={transition} onChange={e=>pickVariant(e.target.value as MapLocale)}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></label></>}<label><input type="checkbox" checked={showExtras} onChange={e=>{setShowExtras(e.target.checked);setExtra(null);}}/>{l("Inspecionar reservas opcionais","Inspect optional slots")}</label></div>
 {missing&&<div role="alert"><p>{l("Não foi possível carregar o mapa. Tente novamente.","Could not load the map. Try again.")}</p><button type="button" className="secondary" onClick={()=>{setMissing(false);setRetry(n=>n+1);}}>{l("Recarregar mapa","Reload map")}</button></div>}
 <div className={"upcoming-map-frame"+(transition?" upcoming-transition":"")}><div className="upcoming-map-scroll" ref={scroll}><div className="upcoming-map" style={{aspectRatio:config.size.join(" / ")}}>
 <img key={world+":"+retry} className="upcoming-painting" src={config.src} width={config.size[0]} height={config.size[1]} alt="" draggable={false} onError={()=>setMissing(true)}/>
 <svg className="upcoming-trails" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{upcomingTrailPaths(world).map((d,i)=><path key={i} d={d}/>)}{world==="forest"&&[forestPortal.from,forestPortal.to].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="1.7" className="upcoming-portal"/>)}</svg>
 {route.map((p,i)=><button type="button" className="upcoming-node" key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-pressed={i===index} aria-label={p.order+". "+l(...p.name)} title={l(...p.name)} disabled={transition||missing} onClick={()=>selectPhase(i)}><MapNodeIcon kind={p.id.endsWith(".boss")?"guardian":"phase"} large={p.id.endsWith(".boss")} number={p.id.endsWith(".boss")?undefined:p.order} state={i===index?"selected":"available"}/></button>)}
 {showExtras&&config.extras.map(p=><button type="button" key={p.id} className="upcoming-node upcoming-extra" aria-label={l(...p.name)} aria-pressed={extra===p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} disabled={transition||missing} onClick={()=>setExtra(p.id)}><MapNodeIcon kind={p.kind==="cinema"?"cinema":p.kind==="games"?"games":p.kind==="postcard"?"postcard":"secret"} state={extra===p.id?"selected":"available"}/></button>)}
 </div></div>{transition&&<div className="upcoming-fade" aria-hidden="true"/>}</div>
 <div aria-live="polite">{selectedExtra?<><h3>{l(...selectedExtra.name)}</h3><p>{l("Reserva opcional, sem conteúdo.","Optional slot, no content.")} · {selectedExtra.anchor}{selectedExtra.proposedAnchor&&" · "+l("âncora proposta","proposed anchor")}</p>{(selectedExtra.kind==="cinema"||selectedExtra.kind==="games")&&<button type="button" className="secondary" onClick={()=>setRoom(selectedExtra.kind as RoomKind)}>{l("Entrar (prévia)","Enter (preview)")}</button>}</>:<><h3>{current.order}/{route.length} · {l(...current.name)}</h3><small>{l("Prévia de rota","Route preview")}</small>{current.id==="desert.a1check"&&<p className="hint">{l("Travessia final A1 — avaliação futura, não certificação.","Final A1 crossing — future assessment, not certification.")}</p>}</>}</div>
 <div className="upcoming-controls"><button type="button" className="secondary" disabled={index===0||transition||missing} onClick={()=>selectPhase(index-1)}>{l("Anterior","Previous")}</button><button type="button" disabled={index===route.length-1||transition||missing} onClick={()=>selectPhase(index+1)}>{l("Próxima fase","Next stage")}</button></div>
 {world==="forest"&&<p className="hint">{l("Passagem entre níveis: transição visual em teste no Studio, sem mecânica de jogo ativa.","Connection between levels: visual transition in Studio testing, no active game mechanic.")}</p>}
 {room&&<RoomExperience kind={room} variant={variant} approved={route.slice(0,index+1).map(p=>p.id)} preview onExit={()=>setRoom(null)}/>}
 </section>;
}
