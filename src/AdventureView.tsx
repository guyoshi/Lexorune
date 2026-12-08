import {eligibleExtras,readExtraVisits,readExtraReveals,markExtraRevealed,revealedExtraIds} from "./lib/expression-extras";
import type {ExtraStage} from "./lib/expression-extras";
import {ExpressionDiscovery} from "./ExpressionDiscovery";
import {Tip} from "./Tip";
import {activeDailySeconds,communicationMilestones,changeDaily,returningAfterAbsence,dailyKey,dailyReviewDisplay} from "./lib/daily-journey";
import {useDailyState} from "./lib/use-daily-journey";
import {useJourneyOverview,dueRetention} from "./lib/journey-overview";
import {setAudioScene,playSfxOnce} from "./lib/sfx";
import type {Adventure,Profile} from "./lib/onboarding";
import {TargetDisplay} from "./TargetDisplay";
import {useUi} from "./lib/i18n";
import {phasePlace} from "./lib/phase-scenes";
import {IslandArt} from "./WorldArt";
import {RuneCompanion} from "./RuneCompanion";
import {LexoGreeting} from "./LexoGreeting";
import {useEffect,useRef,useState} from "react";
import {ArchipelagoMap} from "./ArchipelagoMap";
import {chartFocus,nextChartFocus,revealedChart,isOpen,chartBeforeApproval} from "./lib/archipelago";
import {supabase} from "./lib/supabase";
import {firstJourney} from "./lib/journey-map";
import {WorldAtlas} from "./WorldAtlas";
import {parseRoute} from "./lib/locale-route";
import type {RoutePhase} from "./lib/locale-route";
import {earlyPhases} from "./lib/early-island";
import {RuneIcon} from "./RuneIcon";
import {islandPhases as phaseRegistry} from "./lib/island-phases";
export const islandPhases=phaseRegistry.map(p=>p.title);
type NavProps={target?:Adventure["target_locale"];current:"home"|"map"|"bag"|"settings";onHome:()=>void;onMap:()=>void;onBag:()=>void;onSettings:()=>void};
export function Nav({target,current,onHome,onMap,onBag,onSettings}:NavProps){
 const {t}=useUi();
 return <nav className="rune-nav" aria-label={t("Navegação da aventura")}>{([{id:"home",label:"Aventura",glyph:"home",fn:onHome},{id:"map",label:"Mapa",glyph:"map",fn:onMap},{id:"bag",label:"Mochila",glyph:"bag",fn:onBag},{id:"settings",label:"Configurações",glyph:"settings",fn:onSettings}]).map(n=><button key={n.id} className="nav-item" aria-label={t(n.label)} title={t(n.label)} aria-current={current===n.id?"page":undefined} disabled={current===n.id} onClick={n.fn}><RuneIcon name={n.glyph}/><span className="nav-caption">{t(n.label)}</span></button>)}{target&&<div className="desktop-only desktop-nav-language"><TargetDisplay code={target}/></div>}</nav>;
}
type Shared={adventure:Adventure;progress:number|null;total:number;progressError:boolean;onContinue:()=>void;onBag:()=>void;onSettings:()=>void};
function Progress({progress,total,progressError}:{progress:number|null;total:number;progressError:boolean}){
 const {t}=useUi();
 return <div className="journey-progress"><span>{t("Progresso da prática")}</span>{progress===null?<small>{progressError?t("Não conseguimos consultar o progresso."):t("Aguarde…")}</small>:<><strong>{progress}/{total}</strong><progress value={progress} max={total} aria-label={t("Atividades concluídas")}/></>}</div>;
}
function RecommendedReview({review,dueCount,onReview}:{review:"pending"|"done"|"skipped";dueCount:number;onReview:(extra?:boolean)=>void}){
 const {locale}=useUi(),en=locale==="en-GB",display=dailyReviewDisplay(review,dueCount);
 if(display==="hidden")return null;
 const done=display==="done",label=done?(en?"Review completed today":"Revisão concluída hoje"):(en?"Review recommended":"Revisão recomendada");
 return <button type="button" className={"secondary icon-action recommended-review"+(done?" review-done":"")} onClick={()=>onReview(done)} aria-label={done?(en?"Review completed today. Practise again if you like.":"Revisão concluída hoje. Revisar novamente se quiser."):label}><RuneIcon name="reviewagain"/><span>{label}</span>{done&&<span className="review-done-check"><RuneIcon name="check"/></span>}</button>;
}
export function AdventureHome({profile,adventure,progress,total,progressError,onContinue,onLegacy,onMap,onBag,onSettings,onQuick,onReview}:Shared&{onLegacy:()=>void;profile:Profile;onMap:()=>void;onQuick:()=>void;onReview:(extra?:boolean)=>void}){
 const {t,locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,daily=useDailyState(adventure),{data,failed,retry}=useJourneyOverview(adventure);
 const milestone=communicationMilestones[0],approved=data?.route.filter(p=>p.state==="approved").length??0,due=data?dueRetention(data.approvals):new Set<string>(),retained=data?.approvals.filter(p=>!!p.retained_at).length??0;
 const welcome=!!data&&returningAfterAbsence(data.lastActivity)&&!daily.welcomeSeen;
 useEffect(()=>{if(welcome)playSfxOnce("welcome",dailyKey(adventure));},[welcome,adventure.id,adventure.target_locale]);
 function acknowledge(){changeDaily(adventure,s=>({...s,welcomeSeen:true}));}
 const seconds=activeDailySeconds(daily),next=data?.route.find(p=>p.state==="available"),reviewDisplay=dailyReviewDisplay(daily.review,data?.dueCount??0),attention=welcome||due.size>0||reviewDisplay==="recommended";
 return <div className="adventure-dashboard"><div className="dashboard-body">
 <div className="welcome-line"><div><h2 id="heading">{l("Minha aventura","My adventure")}</h2></div><div className="language-chip"><TargetDisplay code={adventure.target_locale}/></div></div>
 <div className="home-grid"><section className="world-card"><div className="world-visual"><IslandArt variant={adventure.target_locale}/><span className="world-tag">Pre-A1</span></div><div className="world-info"><h3>{t("Arquipélago das Primeiras Palavras")}</h3>
 {data?<div className="journey-progress"><span>{l("Fases aprovadas","Stages passed")}</span><strong>{approved}/{data.route.length}</strong><progress value={approved} max={data.route.length} aria-label={l("Progresso das fases","Stage progress")}/></div>:failed?<button className="text-button" onClick={retry}>{l("Recarregar progresso","Reload progress")}</button>:<p role="status">{t("Aguarde…")}</p>}
 <div className="goal-compact home-learning-goal"><RuneIcon name="chat"/><div><small>{l("Próximo objetivo","Next goal")} · {milestone.level}</small><strong>{locale==="en-GB"?milestone.en:milestone.pt}</strong><small>{locale==="en-GB"?milestone.goalEn:milestone.goalPt}</small></div></div>
 <div className="journey-stat-row home-stats"><span><RuneIcon name="shield"/> {retained} {l("retenções confirmadas","retentions confirmed")}</span>{!!data?.extraCompleted?.length&&<span><RuneIcon name="sparkles"/> {data.extraCompleted.length} {l("descobertas realizadas","discoveries completed")}</span>}<span><RuneIcon name="clock"/> {Math.floor(seconds/60)}/{adventure.daily_minutes} min{daily.quickDone&&" ✓"}</span></div>
 <div className="home-review-area">{welcome?<RuneCompanion><p>{l("Que bom ter você de volta! Vamos relembrar?","Great to have you back! Shall we remember a few things?")}</p><button onClick={()=>{acknowledge();onQuick();}}>{l("Vamos relembrar","Let's remember")} · 5 min</button><button className="text-button" onClick={acknowledge}>{l("Agora não","Not now")}</button></RuneCompanion>:<RecommendedReview review={daily.review} dueCount={data?.dueCount??0} onReview={onReview}/>}</div>
 <div className="action-row home-continue"><button onClick={onContinue}>{l("Continuar aventura","Continue adventure")} <RuneIcon name="play"/></button></div>
 {data&&<button className="text-button home-quick-desktop" onClick={onQuick}><RuneIcon name="bolt"/> 5 min</button>}
 {due.size>0&&<small className="hint home-due-desktop"><RuneIcon name="reviewagain"/> {l("Revisão de 24h disponível no mapa","24-hour review available on the map")}</small>}
 {progress!==null&&progress>0&&<details className="home-legacy-desktop"><summary>{l("Mais opções","More options")}</summary><Progress progress={progress} total={total} progressError={progressError}/><button className="text-button" onClick={onLegacy}>{t("Retomar prática anterior")}</button></details>}
 <div className="mobile-only home-mobile-summary">
 <div className="home-mobile-actions"><span className="home-mobile-time"><RuneIcon name="clock"/> <strong>{Math.floor(seconds/60)}/{adventure.daily_minutes} min</strong></span>{data&&<button type="button" className="text-button home-mobile-quick" onClick={onQuick} aria-label={l("Missão de 5 minutos","5-minute mission")}><RuneIcon name="bolt"/> 5 min</button>}<Tip><span className="home-tip-content"><strong>{l("Meu progresso","My progress")}</strong><span>{l("Meta de hoje","Today’s goal")}: {Math.floor(seconds/60)}/{adventure.daily_minutes} min</span><span>{l("Fases aprovadas","Stages passed")}: {data?approved+"/"+data.route.length:failed?l("Indisponível","Unavailable"):t("Aguarde…")}</span>{failed&&<button type="button" className="text-button" onClick={retry}>{l("Recarregar progresso","Reload progress")}</button>}<span>{retained} {l("retenções confirmadas","retentions confirmed")}</span>{!!data?.extraCompleted?.length&&<span>{data.extraCompleted.length} {l("descobertas realizadas","discoveries completed")}</span>}<strong>{locale==="en-GB"?milestone.en:milestone.pt} · {milestone.level}</strong><span>{locale==="en-GB"?milestone.goalEn:milestone.goalPt}</span>{reviewDisplay==="done"&&<button type="button" className="text-button" onClick={()=>onReview(true)}>{l("Revisar novamente","Review again")}</button>}{progress!==null&&progress>0&&<button type="button" className="text-button" onClick={onLegacy}>{t("Retomar prática anterior")}</button>}</span></Tip>{attention&&<Tip key={dailyKey(adventure)+":"+Number(welcome)+":"+Number(due.size>0)+":"+reviewDisplay} kind="note" important={due.size>0||reviewDisplay==="recommended"} seenKey={dailyKey(adventure)+":home:"+Number(due.size>0)+":"+reviewDisplay}><span className="home-tip-content">{welcome&&<><strong>{l("Que bom ter você de volta!","Great to have you back!")}</strong><button type="button" onClick={()=>{acknowledge();onQuick();}}>{l("Vamos relembrar","Let’s remember")} · 5 min</button><button type="button" className="text-button" onClick={acknowledge}>{l("Agora não","Not now")}</button></>}{reviewDisplay==="recommended"&&<button type="button" onClick={()=>onReview()}>{l("Revisão recomendada","Review recommended")}</button>}{due.size>0&&<button type="button" className="secondary" onClick={onMap}>{l("Revisão de 24h disponível no mapa","24-hour review available on the map")}</button>}</span></Tip>}</div>
 <progress value={Math.min(seconds,adventure.daily_minutes*60)} max={adventure.daily_minutes*60} aria-label={l("Tempo ativo de estudo hoje","Active study time today")}/>
 {data&&<progress className="home-stage-progress" value={approved} max={Math.max(1,data.route.length)} aria-label={l("Progresso das fases","Stage progress")}/>}
 </div></div></section><div className="dashboard-aside"><section className="home-lexo"><img className="desktop-only home-lexo-body" src="/mascot/lexo.webp" alt="" aria-hidden="true" decoding="async" draggable={false}/><LexoGreeting profile={profile} adventure={adventure} data={data}/></section><section className="desktop-only desktop-daily-card"><h3><RuneIcon name="clock"/> {l("Meta de hoje","Today's goal")}</h3><strong className="desktop-goal-number">{Math.floor(seconds/60)} / {adventure.daily_minutes} min</strong><progress value={Math.min(seconds,adventure.daily_minutes*60)} max={adventure.daily_minutes*60} aria-label={l("Tempo ativo de estudo hoje","Active study time today")}/><small>{daily.quickDone?l("Missão rápida concluída","Quick mission completed"):l("Estude no seu ritmo.","Study at your own pace.")}</small></section>{next&&<section className="desktop-only desktop-destination"><small>{l("Próximo destino","Next destination")}</small><h3><RuneIcon name="pin"/> {phasePlace(next.id,locale)??next.id}</h3><button className="secondary icon-action" onClick={onContinue}><RuneIcon name="map"/> {l("Explorar mapa","Explore map")}</button></section>}</div></div></div><Nav target={adventure.target_locale} current="home" onHome={()=>{}} onMap={onMap} onBag={onBag} onSettings={onSettings}/></div>;
}
export function AdventureMap({adventure,progress,total,progressError,onContinue,onPrepare,onStudy,onHome,onBag,onSettings,initialFocus,advanceFrom,onFocus,startScope,onScopeStarted,onReview,onQuick}:Shared&{onHome:()=>void;onPrepare:()=>void;onStudy:(id:string)=>void;initialFocus?:string;advanceFrom?:string;onFocus?:(id:string)=>void;startScope?:"local"|"world";onScopeStarted?:()=>void;onReview:(extra?:boolean)=>void;onQuick:()=>void}){
 const {t,locale}=useUi();
 const daily=useDailyState(adventure),journey=useJourneyOverview(adventure),overview=journey.data,due=overview?dueRetention(overview.approvals):new Set<string>();
 const [extra,setExtra]=useState<ExtraStage|null>(null),[revelations,setRevelations]=useState(()=>readExtraReveals(adventure)),[secretAnnouncement,setSecretAnnouncement]=useState("");
 const [scope,setScope]=useState<"local"|"world">(startScope??"local"),[sheet,setSheet]=useState<"peek"|"full">("peek");const sheetStart=useRef<number|null>(null),dragged=useRef(false);
 useEffect(()=>{setAudioScene(scope==="world"?"world":"archipelago");},[scope]);
 useEffect(()=>{onScopeStarted?.();},[]);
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
 const place=(p:RoutePhase)=>phasePlace(p.id,locale)??t(label(p));
 const visualRoute=advanceFrom&&!revealAfter?chartBeforeApproval(route,advanceFrom):route;
 const current=chartFocus(route,focus),visible=revealedChart(visualRoute);
 const extras=eligibleExtras(visualRoute,!!remote?.pack&&!remote.failed),visited=[...new Set([...readExtraVisits(adventure),...(overview?.extraCompleted??[])])],revealed=revealedExtraIds([...revelations,...readExtraReveals(adventure),...(overview?.extraStudied??[])],visited),discovered=extras.filter(s=>revealed.includes(s.id));
 function touchExtra(s:ExtraStage){if(opening||travelling||!extras.some(e=>e.id===s.id))return;if(!revealed.includes(s.id)){markExtraRevealed(adventure,s.id);setRevelations(prev=>revealedExtraIds([...prev,s.id]));setSecretAnnouncement((locale==="en-GB"?"New path: ":"Novo caminho: ")+s.title[locale==="en-GB"?1:0]);playSfxOnce("discovery",key+":reveal:"+s.id);return;}setExtra(s);}

 function choose(id:string){if(opening)return;setSheet("peek");if(moveTimer.current!==null)clearTimeout(moveTimer.current);setFocus(id);onFocus?.(id);
  if(id!==current?.id&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){setTravelling(true);moveTimer.current=setTimeout(()=>{moveTimer.current=null;setTravelling(false);},620);}else setTravelling(false);
 }
 useEffect(()=>{if(!remote||remote.failed||!advanceFrom)return;const next=nextChartFocus(remote.route,advanceFrom);if(!next)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const before=chartBeforeApproval(remote.route,advanceFrom),previousVisible=new Set(revealedChart(before).map(p=>p.id));
  const newlyOpen=remote.route.some(p=>isOpen(p)&&!before.some(b=>b.id===p.id&&isOpen(b))),newRegion=revealedChart(remote.route).some(p=>!previousVisible.has(p.id));
  const reveal=setTimeout(()=>{setRevealAfter(true);if(newlyOpen)playSfxOnce("unlock",key+":"+advanceFrom);},reduced?0:350);
  const discovery=setTimeout(()=>{if(newRegion)playSfxOnce("discovery",key+":"+advanceFrom);},reduced?120:850);
  const move=setTimeout(()=>choose(next.id),reduced?0:1150);
  return()=>{clearTimeout(reveal);clearTimeout(discovery);clearTimeout(move);};
 },[remote,advanceFrom]);
 function enter(id:string){if(openTimer.current!==null||opening||travelling||!canStart||!remote?.pack||current?.id!==id)return;setOpening(true);onFocus?.(id);
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){onStudy(id);return;}
  openTimer.current=setTimeout(()=>{openTimer.current=null;onStudy(id);},360);
 }
 const canStart=!!current&&earlyPhases.some(p=>p.id===current.id)&&["available","approved"].includes(current.state);
 const world=firstJourney.find(w=>w.id===selectedWorld)??firstJourney[0];
 const phaseLabel=current?.state==="approved"?"Aplicação escrita aprovada":current?.state==="available"?"Disponível":current?.state==="locked"?"Bloqueada":"Em preparação";

 if(extra&&extras.some(s=>s.id===extra.id))return <div className="extra-session" data-no-page-swipe><ExpressionDiscovery key={extra.id} adventure={adventure} stage={extra} onExit={()=>{setExtra(null);journey.retry();}}/></div>;
 return <div className="map-screen"><Nav target={adventure.target_locale} current="map" onHome={onHome} onMap={()=>{}} onBag={onBag} onSettings={onSettings}/><div className="dashboard-body">
 <div className="map-heading"><div><span className="eyebrow">{scope==="local"?t("Prólogo")+" · A0":t("Jornada da Independência")+" · A0–B2"}</span><h2 id="heading">{scope==="local"?t("Arquipélago das Primeiras Palavras"):"Lexoland"}</h2></div><TargetDisplay code={adventure.target_locale}/><Tip>{locale==="en-GB"?"Drag to explore and pinch to zoom. Select an available stage to enter. Locked places open as you progress.":"Arraste para explorar e use dois dedos para ampliar. Toque numa fase disponível para entrar. Lugares bloqueados abrem conforme você avança."}</Tip></div>
 {scope==="world"?<>
 <WorldAtlas selected={selectedWorld} onSelect={setSelectedWorld} info={<><span className="eyebrow">{world.chapter.toUpperCase()} · {t(world.id==="island"?"Mundo atual":"Em preparação")}</span><h3>{t(world.title)}</h3></>}/>
 {world.id==="island"&&<button className="icon-action enter-map" onClick={()=>setScope("local")}><RuneIcon name="map"/>{t("Entrar no mapa")}</button>}
 </>:<>
 <span className="secret-announcement" role="status">{secretAnnouncement}</span><ArchipelagoMap extras={extras} revealedExtras={revealed} visitedExtras={visited} onExtra={touchExtra} extrasDisabled={travelling} route={visualRoute} visible={visible} current={current} variant={adventure.target_locale} label={p=>place(p)+" · "+t(label(p))} onSelect={choose} due={due} justApproved={revealAfter?advanceFrom:undefined} opening={opening} onWorld={()=>setScope("world")}/>
 <div className="phase-detail" data-sheet={sheet} aria-live="polite"><button type="button" className="mobile-only sheet-handle" aria-label={locale==="en-GB"?"Expand or collapse stage details":"Expandir ou recolher detalhes da fase"} aria-expanded={sheet==="full"} onPointerDown={e=>{dragged.current=false;sheetStart.current=e.clientY;e.currentTarget.setPointerCapture(e.pointerId);}} onPointerUp={e=>{const y=sheetStart.current;sheetStart.current=null;if(y!==null&&Math.abs(e.clientY-y)>25){dragged.current=true;setSheet(e.clientY<y?"full":"peek");}}} onPointerCancel={()=>{sheetStart.current=null;}} onClick={()=>{if(dragged.current){dragged.current=false;return;}setSheet(x=>x==="full"?"peek":"full");}}><span/></button>{<RecommendedReview review={daily.review} dueCount={overview?.dueCount??0} onReview={onReview}/>}{overview&&<button className="text-button" onClick={onQuick}><RuneIcon name="bolt"/> 5 min</button>}{route.length>0&&route.every(p=>p.state==="approved")&&<p className="notice">{t("Ilha: aplicação escrita inicial concluída. Continue revisando.")}</p>}{current&&<><span className="eyebrow">{current.order}/{route.length} · {t(phaseLabel)}</span><h3>{place(current)}{current.state==="approved"&&<span className="title-check" role="img" aria-label={t("Aprovada")}><RuneIcon name="check"/></span>}</h3>{phasePlace(current.id,locale)&&<p className="hint">{t(label(current))}</p>}</>}
 {remote?.failed?<button className="secondary" onClick={()=>setRetry(x=>x+1)}>{t("Recarregar progresso")}</button>:!remote?<p role="status">{t("Aguarde…")}</p>:!remote.pack?<button className="icon-action map-primary" onClick={onPrepare}><RuneIcon name="book"/>{t("Preparar personalização")}</button>:canStart&&current?<button className="icon-action map-primary" disabled={opening||travelling} onClick={()=>enter(current.id)}><RuneIcon name={current.state==="approved"?"repeat":"play"}/>{due.has(current.id)?locale==="en-GB"?"24-hour review":"Revisão de 24h":t(current.state==="approved"?"Rever aventura":"Continuar aventura")}</button>:<p className="hint">{t("Em preparação")}</p>}
 {discovered.length>0&&<details className="optional-path-list"><summary><RuneIcon name="sparkles"/> {locale==="en-GB"?"Optional discoveries":"Descobertas opcionais"}</summary>{discovered.map(s=><button type="button" key={s.id} className="secondary icon-action" onClick={()=>touchExtra(s)} disabled={opening||travelling}><RuneIcon name={visited.includes(s.id)?"check":"sparkles"}/>{s.title[locale==="en-GB"?1:0]}</button>)}</details>}{overview?.completed===0&&<p className="mobile-only first-map-cue">{locale==="en-GB"?"Tap the glowing stage to begin.":"Toque na fase iluminada para começar."}</p>}{overview?.completed===0&&<div className="organic-hint"><RuneCompanion say={locale==="en-GB"?"Follow the glowing stage. The next path appears when you pass its challenge.":"Siga a fase iluminada. O próximo caminho aparece quando você passa pelo desafio."}/></div>}{visible.some(p=>!isOpen(p)&&p.id!==current?.id)&&<p className="hint"><RuneIcon name="lock"/> {t("Próxima descoberta")}</p>}
 {visible.some(p=>p.id!==current?.id)&&<details><summary>{t("Caminho descoberto")}</summary>{visible.filter(p=>p.id!==current?.id).map(p=><button key={p.id} className="secondary" disabled={!isOpen(p)||opening} onClick={()=>choose(p.id)}>{p.order}. {isOpen(p)?place(p):t("Próxima descoberta")} <RuneIcon name={p.state==="approved"?"check":p.state==="available"?"play":"lock"}/></button>)}</details>}
 {progress!==null&&progress>0&&<button className="text-button" onClick={onContinue}>{t("Retomar prática anterior")}</button>}
 </div>
 </>}</div></div>;
}
