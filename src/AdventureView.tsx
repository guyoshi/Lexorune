import type {Adventure,Profile} from "./lib/onboarding";
import {TargetDisplay} from "./TargetDisplay";
import {langLabel} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {IslandArt} from "./WorldArt";
import {RuneCompanion} from "./RuneCompanion";
import {useEffect,useRef,useState} from "react";
import {ArchipelagoMap} from "./ArchipelagoMap";
import {chartFocus,nextChartFocus,revealedChart,isOpen,chartBeforeApproval} from "./lib/archipelago";
import {supabase} from "./lib/supabase";
import {firstJourney} from "./lib/journey-map";
import {parseRoute} from "./lib/locale-route";
import type {RoutePhase} from "./lib/locale-route";
import {earlyPhases} from "./lib/early-island";
import {RuneIcon} from "./RuneIcon";
import {islandPhases as phaseRegistry} from "./lib/island-phases";
export const islandPhases=phaseRegistry.map(p=>p.title);
type NavProps={current:"home"|"map";onHome:()=>void;onMap:()=>void;onBag:()=>void;onSettings:()=>void};
function Nav({current,onHome,onMap,onBag,onSettings}:NavProps){
 const {t}=useUi();
 return <nav className="rune-nav" aria-label={t("Navegação da aventura")}>{([{id:"home",label:"Aventura",glyph:"home",fn:onHome},{id:"map",label:"Mapa",glyph:"map",fn:onMap},{id:"bag",label:"Mochila",glyph:"bag",fn:onBag},{id:"settings",label:"Configurações",glyph:"settings",fn:onSettings}]).map(n=><button key={n.id} className="nav-item" aria-label={t(n.label)} title={t(n.label)} aria-current={current===n.id?"page":undefined} disabled={current===n.id} onClick={n.fn}><RuneIcon name={n.glyph}/><span className="nav-caption">{t(n.label)}</span></button>)}</nav>;
}
type Shared={adventure:Adventure;progress:number|null;total:number;progressError:boolean;onContinue:()=>void;onBag:()=>void;onSettings:()=>void};
function Progress({progress,total,progressError}:{progress:number|null;total:number;progressError:boolean}){
 const {t}=useUi();
 return <div className="journey-progress"><span>{t("Progresso da prática")}</span>{progress===null?<small>{progressError?t("Não conseguimos consultar o progresso."):t("Aguarde…")}</small>:<><strong>{progress}/{total}</strong><progress value={progress} max={total} aria-label={t("Atividades concluídas")}/></>}</div>;
}
export function AdventureHome({profile,adventure,adventures,progress,total,progressError,onContinue,onLegacy,onPrepare,onMap,onBag,onSettings,onSelect,onNew,onLogout}:Shared&{onLegacy:()=>void;onPrepare:()=>void;profile:Profile;adventures:Adventure[];onSelect:(id:string)=>void;onNew:()=>void;onMap:()=>void;onLogout:()=>void}){
 const {t}=useUi();
 return <div className="adventure-dashboard"><Nav current="home" onHome={()=>{}} onMap={onMap} onBag={onBag} onSettings={onSettings}/><div className="dashboard-body">
 <div className="welcome-line"><div><span className="eyebrow">{t("Sua jornada")}</span><h2 id="heading">{t("Olá")}, {profile.display_name}!</h2></div><div className="language-chip"><TargetDisplay code={adventure.target_locale}/></div></div>
 <div className="home-grid"><section className="world-card"><div className="world-visual"><IslandArt variant={adventure.target_locale}/><span className="world-tag">{t("Prólogo")} · A0</span></div><div className="world-info"><span className="eyebrow">{t("Caminho principal")}</span><h3>{t("Arquipélago das Primeiras Palavras")}</h3>{progress!==null&&progress>0&&<><p className="hint">{t("Prática anterior")}</p><Progress progress={progress} total={total} progressError={progressError}/><button className="text-button" onClick={onLegacy}>{t("Retomar prática anterior")}</button></>}<button onClick={onContinue}>{t("Continuar aventura")} <RuneIcon name="play"/></button><button className="secondary icon-action" onClick={onMap}><RuneIcon name="map"/>{t("Mapa")}</button><button className="secondary icon-action" onClick={onPrepare}><RuneIcon name="book"/>{t("Preparar personalização")}</button></div></section>
 <div className="dashboard-aside"><section><RuneCompanion><p>{t("A primeira ilha espera por você.")}</p></RuneCompanion></section><section className="side-card"><span className="eyebrow">{t("Estudo diário")}</span><h3>{adventure.daily_minutes} min</h3><p>{t(langLabel(profile.interface_locale))}</p><button className="secondary icon-action" onClick={onBag}><RuneIcon name="bag"/>{t("Mochila")}</button></section>
 <section className="side-card"><h3>{t("Sua aventura atual")}</h3>{adventures.filter(a=>a.id!==adventure.id).map(a=><button key={a.id} className="secondary" onClick={()=>onSelect(a.id)}>{t("Trocar para")} <TargetDisplay code={a.target_locale}/></button>)}{adventures.length<2&&<button className="secondary" onClick={onNew}>{t("Nova aventura")}</button>}<button className="text-button icon-action" onClick={onLogout}><RuneIcon name="exit"/>{t("Sair")}</button></section></div></div></div></div>;
}
export function AdventureMap({adventure,progress,total,progressError,onContinue,onPrepare,onStudy,onHome,onBag,onSettings,initialFocus,advanceFrom,onFocus}:Shared&{onHome:()=>void;onPrepare:()=>void;onStudy:(id:string)=>void;initialFocus?:string;advanceFrom?:string;onFocus?:(id:string)=>void}){
 const {t}=useUi();
 const [scope,setScope]=useState<"local"|"world">("local");
 const [selectedWorld,setSelectedWorld]=useState<string>("island");
 const [focus,setFocus]=useState<string>(initialFocus??""),[opening,setOpening]=useState(false),[travelling,setTravelling]=useState(false),[revealAfter,setRevealAfter]=useState(false);
 const openTimer=useRef<ReturnType<typeof setTimeout>|null>(null),moveTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(openTimer.current!==null)clearTimeout(openTimer.current);if(moveTimer.current!==null)clearTimeout(moveTimer.current);},[]);
 const [remote,setRemote]=useState<{key:string;route:RoutePhase[];pack:boolean;failed:boolean}|null>(null);
 const [retry,setRetry]=useState(0);
 const key=adventure.id+":"+adventure.target_locale;
 useEffect(()=>{let active=true;setRemote(null);setFocus(initialFocus??"");const client=supabase;if(!client){setRemote({key,route:[],pack:false,failed:true});return;}
  void (async()=>{try{const r=await client.rpc("lexorune_locale_route",{p_adventure_id:adventure.id});if(r.error)throw r.error;const route=parseRoute(r.data);const p=await client.from("world_teaching_packs").select("request_id").eq("adventure_id",adventure.id).eq("world_id","island").eq("target_locale",adventure.target_locale).eq("curriculum_version","0.1.0").maybeSingle();if(p.error)throw p.error;if(active)setRemote({key,route,pack:!!p.data,failed:false});}catch{if(active)setRemote({key,route:[],pack:false,failed:true});}})();return()=>{active=false;};
 },[key,retry]);
 const route=remote?.key===key?remote.route:[];
 const label=(p:RoutePhase)=>phaseRegistry.find(x=>x.id===p.id)?.title??p.id;
 const visualRoute=advanceFrom&&!revealAfter?chartBeforeApproval(route,advanceFrom):route;
 const current=chartFocus(route,focus),visible=revealedChart(visualRoute);
 function choose(id:string){if(opening)return;if(moveTimer.current!==null)clearTimeout(moveTimer.current);setFocus(id);onFocus?.(id);
  if(id!==current?.id&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){setTravelling(true);moveTimer.current=setTimeout(()=>{moveTimer.current=null;setTravelling(false);},620);}else setTravelling(false);
 }
 useEffect(()=>{if(!remote||remote.failed||!advanceFrom)return;const next=nextChartFocus(remote.route,advanceFrom);if(!next)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveal=setTimeout(()=>setRevealAfter(true),reduced?0:220);
  const move=setTimeout(()=>choose(next.id),reduced?0:520);
  return()=>{clearTimeout(reveal);clearTimeout(move);};
 },[remote,advanceFrom]);
 function enter(id:string){if(openTimer.current!==null||opening||travelling||!canStart||!remote?.pack||current?.id!==id)return;setOpening(true);onFocus?.(id);
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){onStudy(id);return;}
  openTimer.current=setTimeout(()=>{openTimer.current=null;onStudy(id);},360);
 }
 const canStart=!!current&&earlyPhases.some(p=>p.id===current.id)&&["available","approved"].includes(current.state);
 const worlds=firstJourney.map((w,i)=>({ ...w,x:[48,25,72,48,20,73,48,23,75,48,23,75,48,24,72][i],y:5+i*6.4}));
 const world=worlds.find(w=>w.id===selectedWorld)??worlds[0];
 const phaseLabel=current?.state==="approved"?"Aplicação escrita aprovada":current?.state==="available"?"Disponível":current?.state==="locked"?"Bloqueada":"Em preparação";

 return <div className="map-screen"><Nav current="map" onHome={onHome} onMap={()=>{}} onBag={onBag} onSettings={onSettings}/><div className="dashboard-body">
 <div className="map-heading"><div><span className="eyebrow">{scope==="local"?t("Prólogo")+" · A0":t("Jornada da Independência")+" · A0–B2"}</span><h2 id="heading">{t(scope==="local"?"Arquipélago das Primeiras Palavras":"Mapa dos mundos")}</h2></div><TargetDisplay code={adventure.target_locale}/></div>
 {scope==="world"?<>
 <div className="world-atlas" aria-label={t("Mapa dos mundos")}>
 <svg viewBox="0 0 400 900" preserveAspectRatio="none" aria-hidden="true" className="atlas-art"><rect width="400" height="900" fill="#86bac8"/><path d="M75 0Q20 78 52 153T46 300 88 448 41 610 75 755L42 900H355Q384 795 350 700T367 520 335 370 372 215 344 0Z" fill="#b3cc9d" stroke="#e9ddad" strokeWidth="9"/>{Array.from({length:12},(_,i)=><g key={i} transform={"translate("+((i%2?34:295)+(i%3)*8)+" "+(30+i*74)+")"}><path d="M0 29L15 0 31 29Z M19 29L35 6 50 29Z" fill={i%3===0?"#879aaa":"#729b77"}/><path d="M8 16L15 0 23 16Z" fill="#ecf1dc"/></g>)}<polyline points={worlds.map(w=>w.x*4+","+(w.y*9)).join(" ")} fill="none" stroke="#eee0b6" strokeWidth="19" strokeLinejoin="round" strokeLinecap="round"/><polyline points={worlds.map(w=>w.x*4+","+(w.y*9)).join(" ")} fill="none" stroke="#827861" strokeWidth="3" strokeDasharray="3 9" strokeLinejoin="round"/></svg>
 {worlds.map((w,i)=><button type="button" className={"atlas-node "+(w.id==="island"?"open":"future")+(selectedWorld===w.id?" selected":"")} key={w.id} style={{left:w.x+"%",top:w.y+"%"}} aria-pressed={selectedWorld===w.id} aria-label={t(w.title)+" · "+w.chapter.toUpperCase()+" · "+t(w.id==="island"?"Mundo atual":"Em preparação")} onClick={()=>setSelectedWorld(w.id)}><span className="atlas-circle"><RuneIcon name={w.id==="island"?"map":"lock"}/></span><span className="atlas-label">{i+1} · {t(w.title)}</span></button>)}
 </div>
 <div className="phase-detail" aria-live="polite"><span className="eyebrow">{world.chapter.toUpperCase()} · {t(world.id==="island"?"Mundo atual":"Em preparação")}</span><h3>{t(world.title)}</h3>{world.id==="island"&&<button className="icon-action" onClick={()=>setScope("local")}><RuneIcon name="map"/>{t("Entrar no mapa")}</button>}</div>
 <p className="hint">{t("A jornada avançada será disponibilizada futuramente.")}</p>
 </>:<>
 <button className="secondary icon-action atlas-back" onClick={()=>setScope("world")}><RuneIcon name="map"/>{t("Mapa dos mundos")}</button>
 <ArchipelagoMap route={visualRoute} visible={visible} current={current} variant={adventure.target_locale} label={p=>t(label(p))} onSelect={choose} opening={opening}/>
 <div className="phase-detail" aria-live="polite">{route.length>0&&route.every(p=>p.state==="approved")&&<p className="notice">{t("Ilha: aplicação escrita inicial concluída. Continue revisando.")}</p>}{current&&<><span className="eyebrow">{current.order}/{route.length} · {t(phaseLabel)}</span><h3>{t(label(current))}</h3></>}
 {remote?.failed?<button className="secondary" onClick={()=>setRetry(x=>x+1)}>{t("Recarregar progresso")}</button>:!remote?<p role="status">{t("Aguarde…")}</p>:!remote.pack?<button className="icon-action" onClick={onPrepare}><RuneIcon name="book"/>{t("Preparar personalização")}</button>:canStart&&current?<button className="icon-action" disabled={opening||travelling} onClick={()=>enter(current.id)}><RuneIcon name="play"/>{t("Continuar aventura")}</button>:<p className="hint">{t("Em preparação")}</p>}
 {visible.some(p=>!isOpen(p)&&p.id!==current?.id)&&<p className="hint"><RuneIcon name="lock"/> {t("Próxima descoberta")}</p>}
 {visible.some(p=>p.id!==current?.id)&&<details><summary>{t("Caminho descoberto")}</summary>{visible.filter(p=>p.id!==current?.id).map(p=><button key={p.id} className="secondary" disabled={!isOpen(p)||opening} onClick={()=>choose(p.id)}>{p.order}. {isOpen(p)?t(label(p)):t("Próxima descoberta")} <RuneIcon name={p.state==="approved"?"check":p.state==="available"?"play":"lock"}/></button>)}</details>}
 {progress!==null&&progress>0&&<button className="text-button" onClick={onContinue}>{t("Retomar prática anterior")}</button>}
 </div>
 </>}</div></div>;
}
