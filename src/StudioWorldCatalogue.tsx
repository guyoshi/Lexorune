import {useState} from "react";
import {useUi} from "./lib/i18n";
import {firstJourney} from "./lib/journey-map";
import {worldMap,worldLandmarks} from "./lib/world-map";
import {islandPhases} from "./lib/island-phases";
import {VillagePreview} from "./VillagePreview";
import {UpcomingWorldPreview} from "./UpcomingWorldPreview";
import type {UpcomingWorld,MapLocale} from "./lib/upcoming-world-maps";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
export function StudioWorldCatalogue({onLessons,onGuardian,world,onWorld,variant,onVariant}:{onLessons:(phase:string)=>void;onGuardian:()=>void;world:string;onWorld:(id:string)=>void;variant:MapLocale;onVariant:(v:MapLocale)=>void}){
 const {locale,t}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [stage,setStage]=useState("island.greet"),[missing,setMissing]=useState(false);
 const index=firstJourney.findIndex(w=>w.id===world),entry=firstJourney[index]??firstJourney[0],phase=islandPhases.find(p=>p.id===stage);
 const change=(id:string)=>{onWorld(id);setMissing(false);};
 return <section className="studio-world-catalogue">
 <div className="studio-section-heading"><h3>{l("Mapas e mundos","World maps")}</h3><Tip kind="info">{l("Prévia editorial, sem desbloquear fases nem gravar progresso. Mundos sem mapa não usam arte de outro mundo.","Editorial preview, without unlocking stages or recording progress. Worlds without maps do not borrow other worlds’ artwork.")}</Tip></div>
 <div className="studio-world-toolbar"><button className="secondary studio-icon-btn" disabled={index<=0} onClick={()=>change(firstJourney[index-1].id)} aria-label={l("Mundo anterior","Previous world")}><RuneIcon name="chevronback"/></button><select aria-label={l("Mundo","World")} value={world} onChange={e=>change(e.target.value)}>{firstJourney.map((w,i)=><option value={w.id} key={w.id}>{i+1} · {t(w.title)}{i>=5?" · "+l("Futuro","Future"):""}</option>)}</select><button className="secondary studio-icon-btn" disabled={index>=firstJourney.length-1} onClick={()=>change(firstJourney[index+1].id)} aria-label={l("Próximo mundo","Next world")}><span aria-hidden="true">›</span></button><select aria-label={l("Variante do mapa","Map variety")} value={variant} onChange={e=>onVariant(e.target.value as MapLocale)}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></div>
 <div className="studio-world-heading"><h3>{t(entry.title)}</h3><small>{index+1}/{firstJourney.length} · {entry.chapter.toUpperCase()}</small></div>
 {world==="island"?<><div className="studio-island-scroll"><div className="studio-island-map" style={{aspectRatio:worldMap.width+" / "+worldMap.height}}>{!missing&&<img src={worldMap.src} alt={t(entry.title)} onError={()=>setMissing(true)} draggable={false}/>}
 {!missing&&islandPhases.map((p,i)=>{const point=worldLandmarks[p.id];return point&&<button type="button" className="studio-island-node" key={p.id} aria-label={t(p.title)} aria-pressed={stage===p.id} style={{left:point.x/worldMap.width*100+"%",top:point.y/worldMap.height*100+"%"}} onClick={()=>setStage(p.id)}>{i+1}</button>;})}
 {missing&&<p role="alert">{l("Mapa indisponível.","Map unavailable.")}</p>}</div></div><div className="studio-world-actions"><strong>{phase?t(phase.title):""}</strong><button type="button" onClick={stage==="island.boss"?onGuardian:()=>onLessons(stage)}><RuneIcon name="play"/> {stage==="island.boss"?l("Testar guardião","Test guardian"):l("Abrir aulas","Open lessons")}</button></div></>:world==="village"?<VillagePreview key={world+variant} initialVariant={variant} embedded/>:world==="forest"||world==="city"||world==="desert"?<UpcomingWorldPreview key={world+variant} initialWorld={world as UpcomingWorld} initialVariant={variant} embedded/>:<div className="studio-card studio-world-empty"><RuneIcon name="map"/><strong>{l("Mapa ainda não disponível","Map not yet available")}</strong><Tip>{l("O mundo consta do currículo, mas não possui mapa de prévia publicado.","This world is in the curriculum but does not yet have a published preview map.")}</Tip></div>}
 </section>;
}
