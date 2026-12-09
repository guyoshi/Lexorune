import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {upcomingWorlds,upcomingRoute,upcomingTrails,forestPortal} from "./lib/upcoming-world-maps";
import type {UpcomingWorld,MapLocale} from "./lib/upcoming-world-maps";
import "./upcoming-world-preview.css";
export function UpcomingWorldPreview(){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt;
 const [world,setWorld]=useState<UpcomingWorld>("forest"),[variant,setVariant]=useState<MapLocale>("en-GB"),[index,setIndex]=useState(0),[showExtras,setShowExtras]=useState(false),[extra,setExtra]=useState<string|null>(null);
 const [images,setImages]=useState<Partial<Record<UpcomingWorld,string>>>({}),[missing,setMissing]=useState<Partial<Record<UpcomingWorld,boolean>>>({});
 const urls=useRef<Partial<Record<UpcomingWorld,string>>>({}),scroll=useRef<HTMLDivElement>(null);
 useEffect(()=>()=>{Object.values(urls.current).forEach(u=>{if(u)URL.revokeObjectURL(u);});},[]);
 const config=upcomingWorlds[world],route=upcomingRoute(world,variant),current=route[index]??route[0],src=images[world]??config.src;
 useEffect(()=>{const el=scroll.current;if(el)el.scrollTo({left:Math.max(0,el.scrollWidth*current.xy[0]/100-el.clientWidth/2),behavior:"auto"});},[world,index,variant]);
 function pick(w:UpcomingWorld){setWorld(w);setIndex(0);setExtra(null);}
 function load(file:File|undefined){if(!file||!["image/png","image/webp","image/jpeg"].includes(file.type))return;const old=urls.current[world];if(old)URL.revokeObjectURL(old);const url=URL.createObjectURL(file);urls.current[world]=url;setImages(p=>({...p,[world]:url}));setMissing(p=>({...p,[world]:false}));}
 const selectedExtra=config.extras.find(x=>x.id===extra);
 return <section className="upcoming-preview"><h2>{l("Mundos 3 e 4 · Navegação editorial","Worlds 3 and 4 · Map preview")}</h2><p className="hint">{l("Somente Studio. Todas as fases são selecionáveis para inspeção, sem aulas, progresso ou desbloqueios reais.","Studio only. All stages can be inspected; no lessons, progress or real unlocks.")}</p>
 <div className="upcoming-controls"><label>{l("Mundo","World")}<select value={world} onChange={e=>pick(e.target.value as UpcomingWorld)}><option value="forest">{l(...upcomingWorlds.forest.title)}</option><option value="city">{l(...upcomingWorlds.city.title)}</option></select></label><label>{l("Idioma","Language")}<select value={variant} onChange={e=>{setVariant(e.target.value as MapLocale);setExtra(null);}}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></label><label><input type="checkbox" checked={showExtras} onChange={e=>{setShowExtras(e.target.checked);setExtra(null);}}/>{l("Inspecionar reservas opcionais","Inspect optional slots")}</label></div>
 {missing[world]&&<p role="status">{l("A pintura ainda não está no repositório. Carregue o mapa original para testar os pontos, sem enviar o arquivo.","The painting is not in the repository yet. Load the original map to inspect the points without uploading it.")}</p>}
 <label>{l("Carregar imagem local para prévia","Load local image for preview")}<input type="file" accept="image/png,image/webp,image/jpeg" onChange={e=>load(e.target.files?.[0])}/></label>
 <div className="upcoming-map-scroll" ref={scroll}><div className="upcoming-map">
 {!missing[world]&&<img key={src} className="upcoming-painting" src={src} alt="" draggable={false} onError={()=>setMissing(p=>({...p,[world]:true}))}/>}
 <svg className="upcoming-trails" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{upcomingTrails[world].map((trail,i)=><polyline key={i} points={trail.map(p=>p.join(",")).join(" ")}/>)}{world==="forest"&&[forestPortal.from,forestPortal.to].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="1.7" className="upcoming-portal"/>)}</svg>
 {route.map((p,i)=><button type="button" className="upcoming-node" key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-pressed={i===index} aria-label={p.order+". "+l(...p.name)} title={l(...p.name)} onClick={()=>{setIndex(i);setExtra(null);}}>{p.order}</button>)}
 {showExtras&&config.extras.map(p=><button type="button" key={p.id} className="upcoming-node upcoming-extra" aria-label={l(...p.name)} aria-pressed={extra===p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} onClick={()=>setExtra(p.id)}>{p.kind==="cinema"?"▶":p.kind==="games"?"♟":p.kind==="postcard"?"▣":"✦"}</button>)}
 </div></div>
 <div aria-live="polite">{selectedExtra?<><h3>{l(...selectedExtra.name)}</h3><p>{l("Reserva opcional, sem conteúdo.","Optional slot, no content.")} · {selectedExtra.anchor}{selectedExtra.proposedAnchor&&" · "+l("âncora proposta","proposed anchor")}</p></>:<><h3>{current.order}/{route.length} · {l(...current.name)}</h3><small>{current.id}</small><p>{l("Aula ainda não criada.","Lesson not authored yet.")}</p></>}</div>
 <div className="upcoming-controls"><button type="button" className="secondary" disabled={index===0} onClick={()=>{setIndex(i=>i-1);setExtra(null);}}>{l("Anterior","Previous")}</button><button type="button" disabled={index===route.length-1} onClick={()=>{setIndex(i=>i+1);setExtra(null);}}>{l("Próxima fase","Next stage")}</button></div>
 {world==="forest"&&<p className="hint">{l("Ligação entre níveis da floresta: portal proposto, ainda sem aprovação.","Connection between forest levels: proposed portal, not yet approved.")}</p>}
 </section>;
}
