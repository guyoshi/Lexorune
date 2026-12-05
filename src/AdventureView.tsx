import type {Adventure,Profile} from "./lib/onboarding";
import {TargetDisplay} from "./TargetDisplay";
import {langLabel} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {IslandArt,GuidePortrait} from "./WorldArt";
import {useState} from "react";
import {RuneIcon} from "./RuneIcon";
import {islandPhases as phaseRegistry,phaseState} from "./lib/island-phases";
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
export function AdventureHome({profile,adventure,adventures,progress,total,progressError,onContinue,onMap,onBag,onSettings,onSelect,onNew,onLogout}:Shared&{profile:Profile;adventures:Adventure[];onSelect:(id:string)=>void;onNew:()=>void;onMap:()=>void;onLogout:()=>void}){
 const {t}=useUi();
 return <div className="adventure-dashboard"><Nav current="home" onHome={()=>{}} onMap={onMap} onBag={onBag} onSettings={onSettings}/><div className="dashboard-body">
 <div className="welcome-line"><div><span className="eyebrow">{t("Sua jornada")}</span><h2 id="heading">{t("Olá")}, {profile.display_name}!</h2></div><div className="language-chip"><TargetDisplay code={adventure.target_locale}/></div></div>
 <div className="home-grid"><section className="world-card"><div className="world-visual"><IslandArt variant={adventure.target_locale}/><span className="world-tag">{t("Prólogo")} · A0</span></div><div className="world-info"><span className="eyebrow">{t("Caminho principal")}</span><h3>{t("Ilha das Primeiras Palavras")}</h3><p>{t("Fase 1 · Cumprimentos")}</p><Progress progress={progress} total={total} progressError={progressError}/><button onClick={onContinue}>{t("Continuar aventura")} <RuneIcon name="play"/></button><button className="secondary icon-action" onClick={onMap}><RuneIcon name="map"/>{t("Mapa")}</button></div></section>
 <div className="dashboard-aside"><section className="guide-card"><GuidePortrait/><div><strong>{t("Guardião do Porto")}</strong><p>{t("A primeira ilha espera por você.")}</p></div></section><section className="side-card"><span className="eyebrow">{t("Estudo diário")}</span><h3>{adventure.daily_minutes} min</h3><p>{t(langLabel(profile.interface_locale))}</p><button className="secondary icon-action" onClick={onBag}><RuneIcon name="bag"/>{t("Mochila")}</button></section>
 <section className="side-card"><h3>{t("Sua aventura atual")}</h3>{adventures.filter(a=>a.id!==adventure.id).map(a=><button key={a.id} className="secondary" onClick={()=>onSelect(a.id)}>{t("Trocar para")} <TargetDisplay code={a.target_locale}/></button>)}{adventures.length<2&&<button className="secondary" onClick={onNew}>{t("Nova aventura")}</button>}<button className="text-button icon-action" onClick={onLogout}><RuneIcon name="exit"/>{t("Sair")}</button></section></div></div></div></div>;
}
export function AdventureMap({adventure,progress,total,progressError,onContinue,onHome,onBag,onSettings}:Shared&{onHome:()=>void}){
 const {t}=useUi();
 const done=progress!==null&&progress>=total;
 const practised=new Set<string>(done?["island.greet"]:[]);
 // No server-approved unlocks exist yet. Client snapshots must never grant them.
 const approved=new Set<string>();
 const [selected,setSelected]=useState<string>("island.greet");
 const phase=phaseRegistry.find(p=>p.id===selected)??phaseRegistry[0];
 const state=phaseState(phase,practised,approved);
 const stateLabel={preparing:"Em preparação",locked:"Bloqueada",available:"Disponível",practised:"Praticada"} as const;
 const points=[[23,60],[29,57],[35,55],[41,56],[47,59],[53,57],[59,54],[65,51],[70,47],[73,41],[76,35],[78,29]];
 return <div className="map-screen"><Nav current="map" onHome={onHome} onMap={()=>{}} onBag={onBag} onSettings={onSettings}/><div className="dashboard-body">
 <div className="map-heading"><div><span className="eyebrow">{t("Prólogo")} · A0</span><h2 id="heading">{t("Mapa da aventura")}</h2></div><TargetDisplay code={adventure.target_locale}/></div>
 <div className="map-grid"><div><div className="world-visual map-visual"><IslandArt variant={adventure.target_locale}/><div className="map-trail" aria-hidden="true">{points.map(([x,y],i)=><span key={i} style={{left:x+"%",top:y+"%"}} className={i===0?"trail-active":"trail-future"}>{i+1}</span>)}</div><button className="map-start" onClick={()=>setSelected("island.greet")} aria-label={t("Fase 1 · Cumprimentos")}><RuneIcon name={done?"check":"play"}/></button></div><h3>{t("Ilha das Primeiras Palavras")}</h3><Progress progress={progress} total={total} progressError={progressError}/></div>
 <section className="phase-list" aria-label={t("Fases da ilha")}><h3>{t("Fases da ilha")}</h3><div className="phase-tiles" role="group" aria-label={t("Fases da ilha")}>{phaseRegistry.map(p=>{
 const s=phaseState(p,practised,approved);return <button key={p.id} type="button" className={"phase-tile "+s+(selected===p.id?" selected":"")} aria-pressed={selected===p.id} aria-label={p.order+". "+t(p.title)+" · "+t(stateLabel[s])} title={t(p.title)} onClick={()=>setSelected(p.id)}><span className="tile-order">{p.order}</span><RuneIcon name={p.icon}/><span className="tile-status"><RuneIcon name={s==="practised"?"check":s==="available"?"play":s==="locked"?"lock":"clock"}/></span></button>;})}</div>
 <div className="phase-detail" aria-live="polite"><span className="eyebrow">{phase.order}/12 · {t(stateLabel[state])}</span><h4>{t(phase.title)}</h4>{state==="available"||state==="practised"?<button className="icon-action" onClick={onContinue}><RuneIcon name="play"/>{t("Continuar aventura")}</button>:<><p className="hint"><RuneIcon name="clock"/> {t("Próximas fases ainda estão em desenvolvimento.")}</p>{phase.prerequisites.length>0&&<details><summary>{t("Pré-requisitos")}</summary><ul>{phase.prerequisites.map(id=><li key={id}>{t(phaseRegistry.find(x=>x.id===id)?.title??id)}</li>)}</ul></details>}</>}</div></section>
 </div></div></div>;
}
