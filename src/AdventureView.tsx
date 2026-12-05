import type {Adventure,Profile} from "./lib/onboarding";
import {TargetDisplay} from "./TargetDisplay";
import {langLabel} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {IslandArt,GuidePortrait} from "./WorldArt";
import {useEffect,useState} from "react";
import {supabase} from "./lib/supabase";
import {firstJourney,localWindow,parsePhaseAccess,canOpenPractice} from "./lib/journey-map";
import type {AccessMap} from "./lib/journey-map";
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
export function AdventureHome({profile,adventure,adventures,progress,total,progressError,onContinue,onPrepare,onMap,onBag,onSettings,onSelect,onNew,onLogout}:Shared&{onPrepare:()=>void;profile:Profile;adventures:Adventure[];onSelect:(id:string)=>void;onNew:()=>void;onMap:()=>void;onLogout:()=>void}){
 const {t}=useUi();
 return <div className="adventure-dashboard"><Nav current="home" onHome={()=>{}} onMap={onMap} onBag={onBag} onSettings={onSettings}/><div className="dashboard-body">
 <div className="welcome-line"><div><span className="eyebrow">{t("Sua jornada")}</span><h2 id="heading">{t("Olá")}, {profile.display_name}!</h2></div><div className="language-chip"><TargetDisplay code={adventure.target_locale}/></div></div>
 <div className="home-grid"><section className="world-card"><div className="world-visual"><IslandArt variant={adventure.target_locale}/><span className="world-tag">{t("Prólogo")} · A0</span></div><div className="world-info"><span className="eyebrow">{t("Caminho principal")}</span><h3>{t("Ilha das Primeiras Palavras")}</h3><p>{t("Fase 1 · Cumprimentos")}</p><Progress progress={progress} total={total} progressError={progressError}/><button onClick={onContinue}>{t("Continuar aventura")} <RuneIcon name="play"/></button><button className="secondary icon-action" onClick={onMap}><RuneIcon name="map"/>{t("Mapa")}</button><button className="secondary icon-action" onClick={onPrepare}><RuneIcon name="book"/>{t("Preparar personalização")}</button></div></section>
 <div className="dashboard-aside"><section className="guide-card"><GuidePortrait/><div><strong>{t("Guardião do Porto")}</strong><p>{t("A primeira ilha espera por você.")}</p></div></section><section className="side-card"><span className="eyebrow">{t("Estudo diário")}</span><h3>{adventure.daily_minutes} min</h3><p>{t(langLabel(profile.interface_locale))}</p><button className="secondary icon-action" onClick={onBag}><RuneIcon name="bag"/>{t("Mochila")}</button></section>
 <section className="side-card"><h3>{t("Sua aventura atual")}</h3>{adventures.filter(a=>a.id!==adventure.id).map(a=><button key={a.id} className="secondary" onClick={()=>onSelect(a.id)}>{t("Trocar para")} <TargetDisplay code={a.target_locale}/></button>)}{adventures.length<2&&<button className="secondary" onClick={onNew}>{t("Nova aventura")}</button>}<button className="text-button icon-action" onClick={onLogout}><RuneIcon name="exit"/>{t("Sair")}</button></section></div></div></div></div>;
}
export function AdventureMap({adventure,progress,total,progressError,onContinue,onHome,onBag,onSettings}:Shared&{onHome:()=>void}){
 const {t}=useUi();
 const done=progress!==null&&progress>=total;
 const [scope,setScope]=useState<"local"|"world">("local");
 const [selectedWorld,setSelectedWorld]=useState<string>("island");
 const [focus,setFocus]=useState<string>("island.greet");
 const [remote,setRemote]=useState<{adventureId:string;access:AccessMap|null;failed:boolean}|null>(null);
 const [retry,setRetry]=useState(0);
 useEffect(()=>{let active=true;setRemote(null);const client=supabase;if(!client){setRemote({adventureId:adventure.id,access:null,failed:true});return;}
  void (async()=>{try{const r=await client.rpc("lexorune_phase_access",{p_adventure_id:adventure.id});const parsed=r.error?null:parsePhaseAccess(r.data,phaseRegistry.map(p=>p.id));if(active)setRemote({adventureId:adventure.id,access:parsed,failed:!parsed});}catch{if(active)setRemote({adventureId:adventure.id,access:null,failed:true});}})();return()=>{active=false;};
 },[adventure.id,retry]);
 const access=remote?.adventureId===adventure.id?remote.access:null;
 const window=localWindow(phaseRegistry,access,focus);
 const current=window.current??phaseRegistry[0];
 const canStart=canOpenPractice(current.id,access);
 const worlds=firstJourney.map((w,i)=>({ ...w,x:[48,25,72,48,20,73,48,23,75,48,23,75,48,24,72][i],y:5+i*6.4}));
 const world=worlds.find(w=>w.id===selectedWorld)??worlds[0];
 const phaseLabel=access?.[current.id]==="approved"?"Aprovada":current.id==="island.greet"&&done?"Praticada":access?.[current.id]==="available"?"Disponível":"Em preparação";
 const shown=[...window.previous.map(p=>({p,x:19,y:70,role:"past"})),{p:current,x:49,y:58,role:"current"},...window.next.slice(0,3).map((p,i)=>({p,x:80,y:window.next.length===1?40:23+i*23,role:"next"}))];
 return <div className="map-screen"><Nav current="map" onHome={onHome} onMap={()=>{}} onBag={onBag} onSettings={onSettings}/><div className="dashboard-body">
 <div className="map-heading"><div><span className="eyebrow">{scope==="local"?t("Prólogo")+" · A0":t("Jornada da Independência")+" · A0–B2"}</span><h2 id="heading">{t(scope==="local"?"Ilha das Primeiras Palavras":"Mapa dos mundos")}</h2></div><TargetDisplay code={adventure.target_locale}/></div>
 {scope==="world"?<>
 <div className="world-atlas" aria-label={t("Mapa dos mundos")}>
 <svg viewBox="0 0 400 900" preserveAspectRatio="none" aria-hidden="true" className="atlas-art"><rect width="400" height="900" fill="#86bac8"/><path d="M75 0Q20 78 52 153T46 300 88 448 41 610 75 755L42 900H355Q384 795 350 700T367 520 335 370 372 215 344 0Z" fill="#b3cc9d" stroke="#e9ddad" strokeWidth="9"/>{Array.from({length:12},(_,i)=><g key={i} transform={"translate("+((i%2?34:295)+(i%3)*8)+" "+(30+i*74)+")"}><path d="M0 29L15 0 31 29Z M19 29L35 6 50 29Z" fill={i%3===0?"#879aaa":"#729b77"}/><path d="M8 16L15 0 23 16Z" fill="#ecf1dc"/></g>)}<polyline points={worlds.map(w=>w.x*4+","+(w.y*9)).join(" ")} fill="none" stroke="#eee0b6" strokeWidth="19" strokeLinejoin="round" strokeLinecap="round"/><polyline points={worlds.map(w=>w.x*4+","+(w.y*9)).join(" ")} fill="none" stroke="#827861" strokeWidth="3" strokeDasharray="3 9" strokeLinejoin="round"/></svg>
 {worlds.map((w,i)=><button type="button" className={"atlas-node "+(w.id==="island"?"open":"future")+(selectedWorld===w.id?" selected":"")} key={w.id} style={{left:w.x+"%",top:w.y+"%"}} aria-pressed={selectedWorld===w.id} aria-label={t(w.title)+" · "+w.chapter.toUpperCase()+" · "+t(w.id==="island"?"Mundo atual":"Em preparação")} onClick={()=>setSelectedWorld(w.id)}><span className="atlas-circle"><RuneIcon name={w.id==="island"?"map":"lock"}/></span><span className="atlas-label">{i+1} · {t(w.title)}</span></button>)}
 </div>
 <div className="phase-detail" aria-live="polite"><span className="eyebrow">{world.chapter.toUpperCase()} · {t(world.id==="island"?"Mundo atual":"Em preparação")}</span><h3>{t(world.title)}</h3>{world.id==="island"&&<button className="icon-action" onClick={()=>setScope("local")}><RuneIcon name="map"/>{t("Entrar no mapa")}</button>}</div>
 <p className="hint">{t("A jornada avançada será disponibilizada futuramente.")}</p>
 </>:<>
 <button className="secondary icon-action atlas-back" onClick={()=>setScope("world")}><RuneIcon name="map"/>{t("Mapa dos mundos")}</button>
 <div className="local-path-map"><IslandArt variant={adventure.target_locale}/><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="local-edges">{shown.filter(n=>n.role!=="current").map(n=><path key={n.p.id} d={"M49 58 Q"+((49+n.x)/2)+" "+n.y+" "+n.x+" "+n.y} stroke="#f4dfae" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray={n.role==="next"?"2 2":undefined}/>)}</svg>
 {shown.map(n=>{const state=access?.[n.p.id];const revealed=state==="available"||state==="approved"||n.role==="current";return <button key={n.p.id} type="button" className={"local-node "+n.role} style={{left:n.x+"%",top:n.y+"%"}} aria-label={revealed?n.p.order+". "+t(n.p.title):t("Próxima descoberta")} aria-pressed={n.role==="current"} disabled={n.role==="next"&&state!=="available"} onClick={()=>setFocus(n.p.id)}><RuneIcon name={n.role==="current"?(done&&current.id==="island.greet"?"check":"play"):revealed?"check":"lock"}/><small>{n.p.order}</small></button>})}</div>
 <div className="phase-detail" aria-live="polite"><span className="eyebrow">{current.order}/{phaseRegistry.length} · {t(phaseLabel)}</span><h3>{t(current.title)}</h3><Progress progress={progress} total={total} progressError={progressError}/>
 {canStart?<button className="icon-action" onClick={onContinue}><RuneIcon name="play"/>{t("Continuar aventura")}</button>:remote?.failed?<button className="secondary" onClick={()=>setRetry(x=>x+1)}>{t("Recarregar progresso")}</button>:<p className="hint">{t("Aguarde…")}</p>}
 {window.next.length>0&&<p className="hint"><RuneIcon name="lock"/> {t("Próxima descoberta")}</p>}
 {phaseRegistry.some(p=>access?.[p.id]==="approved"&&p.id!==current.id)&&<details><summary>{t("Caminho descoberto")}</summary>{phaseRegistry.filter(p=>access?.[p.id]==="approved"&&p.id!==current.id).map(p=><button key={p.id} className="secondary" onClick={()=>setFocus(p.id)}>{p.order}. {t(p.title)}</button>)}</details>}
 </div>
 </>}</div></div>;
}
