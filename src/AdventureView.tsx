import {CapsuleInvite} from "./CapsuleInvite";
import {SilentToggle,DeferredSpeechHint} from "./SilentMode";
import {lazy} from "react";
import {DeferredScreen} from "./DeferredScreen";
const OptionalRoom=lazy(()=>import("./RoomExperience").then(m=>({default:m.RoomExperience})));
import {useBackLayer} from "./lib/use-back-history";
import {WorldArrival,arrivalSeen,markArrivalSeen,atlasName} from "./WorldArrival";
import {readWorldFocus,rememberWorldFocus,validWorldFocus} from "./lib/world-focus";
import {VillageLearnerMap} from "./VillageLearnerMap";
import {VillageLandscape} from "./VillageLandscape";
import {activeWorld,villageUnlocked,forestUnlocked,worldRoute} from "./lib/world-route";
import {ForestLearnerMap} from "./ForestLearnerMap";
import type {TargetLocale} from "./lib/early-island";
import {useLearnerOpening} from "./lib/use-learner-opening";
import {eligibleExtras,readExtraVisits,readExtraReveals,markExtraRevealed,revealedExtraIds} from "./lib/expression-extras";
import type {MapExtra} from "./ArchipelagoMap";
import {PhoneticDiscovery} from "./PhoneticDiscovery";
import {islandPhoneticSlot,phoneticEligible,readPhoneticProfile,revealPhonetics} from "./lib/phonetic-discovery";
import {syncPhonetics} from "./lib/phonetic-sync";
import {ExpressionDiscovery} from "./ExpressionDiscovery";
import {Tip} from "./Tip";
import {activeDailySeconds,communicationMilestones,changeDaily,returningAfterAbsence,dailyKey,dailyReviewObjective,dailyLessonDone,firstDayGoal,firstDayLessonStates} from "./lib/daily-journey";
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
import {WorldKnowledge} from "./WorldKnowledge";
import {RealWorldMissions} from "./RealWorldMissions";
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
import {sanctuaryName} from "./lib/sanctuary/access";
import {islandPhases as phaseRegistry} from "./lib/island-phases";
import {reducedMotion} from "./lib/performance";
import {UnlockNews} from "./UnlockNews";
export const islandPhases=phaseRegistry.map(p=>p.title);
type NavProps={target?:Adventure["target_locale"];current:"home"|"map"|"bag"|"settings"|"sanctuary";onHome:()=>void;onMap:()=>void;onBag:()=>void;onSettings:()=>void;onSanctuary:()=>void;sanctuaryLocked?:boolean};
export function Nav({target,current,onHome,onMap,onBag,onSanctuary,sanctuaryLocked=false}:NavProps){
 const {t}=useUi();
 return <nav className="rune-nav" aria-label={t("Navegação da aventura")}>{([{id:"home",label:"Aventura",glyph:"home",fn:onHome},{id:"map",label:"Mapa",glyph:"map",fn:onMap},{id:"sanctuary",label:sanctuaryName(target??"pt-BR"),glyph:"town",fn:onSanctuary},{id:"bag",label:"Mochila",glyph:"bag",fn:onBag}]).map(n=><button key={n.id} className="nav-item" aria-label={t(n.label)} title={t(n.label)} aria-description={n.id==="sanctuary"&&sanctuaryLocked?(target?.startsWith("en")?"Locked":"Bloqueada"):undefined} aria-current={current===n.id?"page":undefined} disabled={current===n.id} onClick={n.fn}><span className="nav-glyph"><RuneIcon name={n.glyph}/>{n.id==="sanctuary"&&sanctuaryLocked&&<span className="nav-lock" aria-hidden="true"><RuneIcon name="lock"/></span>}</span><span className="nav-caption">{t(n.label)}</span></button>)}{target&&<div className="desktop-only desktop-nav-language"><TargetDisplay code={target}/></div>}</nav>;
}
type Shared={adventure:Adventure;progress:number|null;total:number;progressError:boolean;onContinue:()=>void;onBag:()=>void;onSettings:()=>void;onSanctuary:()=>void;sanctuaryLocked:boolean};
function Progress({progress,total,progressError}:{progress:number|null;total:number;progressError:boolean}){
 const {t}=useUi();
 return <div className="journey-progress"><span>{t("Progresso da prática")}</span>{progress===null?<small>{progressError?t("Não conseguimos consultar o progresso."):t("Aguarde…")}</small>:<><strong>{progress}/{total}</strong><progress value={progress} max={total} aria-label={t("Atividades concluídas")}/></>}</div>;
}
function RecommendedReview({review,dueCount,knownCount=0,onReview,compact=false}:{review:"pending"|"done"|"skipped";dueCount:number|null;knownCount?:number;onReview:(extra?:boolean)=>void;compact?:boolean}){
 const {locale}=useUi(),en=locale==="en-GB",display=dailyReviewObjective(review,dueCount),done=display==="done",pending=display==="pending";
 const label=en?"Daily review":"Revisão diária";
 const status=done?(en?"Completed today":"Concluída hoje"):pending?(en?"Ready":"Disponível"):display==="skipped"?(en?"Skipped today":"Pulada hoje"):display==="loading"?(en?"Checking…":"Consultando…"):(en?"No review due":"Nenhuma revisão pendente");
 const canReview=pending||done||knownCount>0&&display!=="loading";
 return <button type="button" className={"secondary icon-action recommended-review daily-objective"+(done?" review-done":"")+(compact?" map-daily-review":"")} data-status={display} disabled={!canReview} onClick={()=>onReview(!pending)} aria-label={label+". "+status} title={label+" · "+status}><RuneIcon name="reviewagain"/><span className="daily-objective-label">{!compact&&<small>1.</small>} {label}{!compact&&<small className="daily-objective-status">{status}</small>}</span><span className={done?"review-done-check":"daily-objective-dot"} aria-hidden="true">{done?<RuneIcon name="check"/>:pending?<RuneIcon name="play"/>:null}</span></button>;
}
export function AdventureHome({dailyGuide=false,openingSound=false,owner=false,onChat,profile,adventure,progress,total,progressError,onContinue,onLegacy,onMap,onBag,onSettings,onSanctuary,sanctuaryLocked,onQuick,onReview}:Shared&{dailyGuide?:boolean;openingSound?:boolean;owner?:boolean;onChat?:()=>void;onLegacy:()=>void;profile:Profile;onMap:()=>void;onQuick:()=>void;onReview:(extra?:boolean)=>void}){
 const {t,locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,daily=useDailyState(adventure),{data,failed,retry}=useJourneyOverview(adventure);
 useLearnerOpening(openingSound&&!!data&&!failed);
 const milestone=communicationMilestones[0],approved=data?.route.filter(p=>p.state==="approved").length??0,retained=data?.approvals.filter(p=>!!p.retained_at).length??0;
 const welcome=!!data&&returningAfterAbsence(data.lastActivity)&&!daily.welcomeSeen;
 useEffect(()=>{if(welcome)playSfxOnce("welcome",dailyKey(adventure));},[welcome,adventure.id,adventure.target_locale]);
 function acknowledge(){changeDaily(adventure,s=>({...s,welcomeSeen:true}));}
 const lessonDone=dailyLessonDone(data?.lastLessonAt),twoLessons=firstDayGoal(data?.completed,data?.lessonsToday),[firstLessonState,secondLessonState]=firstDayLessonStates(data?.lessonsToday),lessonDone2=twoLessons?secondLessonState==="done":lessonDone,noPhase=!!data&&!data.route.some(p=>p.state==="available"),secondLocked=(twoLessons&&secondLessonState==="locked")||(noPhase&&!lessonDone2),seconds=activeDailySeconds(daily),next=data?.route.find(p=>p.state==="available"),inVillage=!!data&&villageUnlocked(data.route);
 return <div className="adventure-dashboard"><div className="dashboard-body">
 <div className="welcome-line"><div><h2 id="heading">{l("Minha aventura","My adventure")}</h2></div><SilentToggle scope={adventure}/><div className="language-chip"><TargetDisplay code={adventure.target_locale}/></div></div><DeferredSpeechHint scope={adventure}/>
 <div className="home-grid"><section className="world-card"><div className="world-visual">{inVillage?<div className="village-map" style={{minWidth:0}}><VillageLandscape/></div>:<IslandArt variant={adventure.target_locale}/>}<span className="world-tag">{inVillage?"A1":"Pre-A1"}</span></div><div className="world-info"><h3>{inVillage?l("Vila das Conexões","Village of Connections"):t("Arquipélago das Primeiras Palavras")}</h3>
 {data?<div className="journey-progress desktop-only home-stage-progress"><span>{l("Fases aprovadas","Stages passed")}</span><strong>{approved}/{data.route.length}</strong><progress value={approved} max={data.route.length} aria-label={l("Progresso das fases","Stage progress")}/></div>:failed?<button className="text-button" onClick={retry}>{l("Recarregar progresso","Reload progress")}</button>:<p role="status">{t("Aguarde…")}</p>}
 <div className="home-daily-plan" data-guide={dailyGuide||undefined}><div className="home-daily-heading"><h3>{l("Objetivo de hoje","Today's goal")}</h3><Tip kind="note" label={l("Progresso e próximo objetivo","Progress and next goal")}><strong>{l("Próximo objetivo","Next goal")}</strong><p>{milestone.level} · {locale==="en-GB"?milestone.goalEn:milestone.goalPt}</p><p>{l("Fases aprovadas","Stages passed")}: {data?approved+"/"+data.route.length:"…"}</p><p>{l("Fases com retenção confirmada após 24h:","Stages with retention confirmed after 24 hours:")} {data?retained:"…"}</p></Tip></div><p className="home-daily-copy">{twoLessons?l("2 aulas","2 lessons"):l("1 revisão + 1 aula","1 review + 1 lesson")} · {adventure.daily_minutes} min</p>{dailyGuide&&<div className="daily-first-guide" role="status"><RuneCompanion say={twoLessons?l("Aqui na Aventura, veja seu objetivo de cada dia. Hoje: duas aulas.","Here in Adventure, find your daily goal. Today: two lessons."):l("Aqui na Aventura, veja seu objetivo de cada dia: uma revisão e uma aula.","Here in Adventure, find your daily goal: one review and one lesson.")}/></div>}<div className="home-review-area">{twoLessons?<button type="button" className={"secondary icon-action daily-objective daily-lesson"+(firstLessonState==="done"?" review-done":"")} data-status={firstLessonState} disabled={firstLessonState==="done"} onClick={()=>{if(firstLessonState==="pending")onContinue();}}><RuneIcon name="book"/><span className="daily-objective-label"><small>1.</small> {l("Aula diária","Daily lesson")}<small className="daily-objective-status">{firstLessonState==="done"?l("Concluída hoje","Completed today"):l("Continuar aula","Continue lesson")}</small></span><span className={firstLessonState==="done"?"review-done-check":"daily-objective-dot"} aria-hidden="true"><RuneIcon name={firstLessonState==="done"?"check":"play"}/></span></button>:<RecommendedReview review={daily.review} dueCount={data?.dueCount??null} knownCount={data?.knownCount} onReview={onReview}/>}<button type="button" className={"secondary icon-action daily-objective daily-lesson"+(lessonDone2?" review-done":"")} data-status={secondLocked?"locked":lessonDone2?"done":"pending"} disabled={secondLocked||(twoLessons&&lessonDone2)} onClick={()=>{if(!secondLocked&&!(twoLessons&&lessonDone2))onContinue();}}><RuneIcon name="book"/><span className="daily-objective-label"><small>2.</small> {twoLessons?l("Segunda aula","Second lesson"):l("Aula diária","Daily lesson")}<small className="daily-objective-status">{secondLocked?(noPhase&&!lessonDone2?l("Aprove a fase anterior","Pass the previous stage"):l("Conclua a primeira aula","Complete the first lesson")):lessonDone2?l("Concluída hoje","Completed today"):l("Continuar aula","Continue lesson")}</small></span><span className={lessonDone2?"review-done-check":"daily-objective-dot"} aria-hidden="true"><RuneIcon name={secondLocked?"lock":lessonDone2?"check":"play"}/></span></button></div>{welcome&&!dailyGuide&&<RuneCompanion><p>{l("Que bom ter você de volta! Vamos relembrar?","Great to have you back! Shall we remember a few things?")}</p><button onClick={()=>{acknowledge();onQuick();}}>{l("Vamos relembrar","Let's remember")} · 5 min</button><button className="text-button" onClick={acknowledge}>{l("Agora não","Not now")}</button></RuneCompanion>}<div className="home-daily-time"><small>{l("Tempo ativo hoje","Active time today")} · {Math.floor(seconds/60)}/{adventure.daily_minutes} min{daily.quickDone&&" ✓"}</small><progress value={Math.min(seconds,adventure.daily_minutes*60)} max={adventure.daily_minutes*60} aria-label={l("Tempo ativo de estudo hoje","Active study time today")}/></div>
 {data&&<div className="home-quick-row"><button className="text-button home-quick" onClick={onQuick}><RuneIcon name="bolt"/> {l("Missão rápida","Quick mission")} · 5 min</button><Tip key={profile.user_id} kind="note" important seenKey={"home-quick-v1:"+profile.user_id} label={l("O que é a missão rápida?","What is the quick mission?")}>{l("Sem tempo hoje? Pratique o que já aprendeu em cerca de 5 minutos. É uma alternativa à meta normal, não uma aula completa.","Short on time today? Practise what you have learnt in about 5 minutes. It is an alternative to your usual goal, not a full lesson.")}</Tip></div>}</div>
 {progress!==null&&progress>0&&<details><summary>{l("Mais opções","More options")}</summary><Progress progress={progress} total={total} progressError={progressError}/><button className="text-button" onClick={onLegacy}>{t("Retomar prática anterior")}</button></details>}
 </div></section><div className="dashboard-aside"><section className="home-lexo"><img className="desktop-only home-lexo-body" src="/mascot/lexo.webp" alt="" aria-hidden="true" decoding="async" draggable={false}/>{!dailyGuide&&<LexoGreeting owner={owner} profile={profile} adventure={adventure} data={data} worldId={inVillage?"village":"island"} onChat={owner?onChat:undefined}/>}</section>{next&&<section className="desktop-only desktop-destination"><small>{l("Próximo destino","Next destination")}</small><h3><RuneIcon name="pin"/> {phasePlace(next.id,locale)??next.id}</h3><button className="secondary icon-action" onClick={onContinue}><RuneIcon name="map"/> {l("Explorar mapa","Explore map")}</button></section>}</div></div></div><Nav target={adventure.target_locale} current="home" onHome={()=>{}} onMap={onMap} onBag={onBag} onSettings={onSettings} onSanctuary={onSanctuary} sanctuaryLocked={sanctuaryLocked}/></div>;
}
export function AdventureMap({profile,adventure,progress,total,progressError,onContinue,onPrepare,onStudy,onHome,onBag,onSettings,onSanctuary,sanctuaryLocked,initialFocus,advanceFrom,onFocus,startScope,onScopeStarted,onReview,onQuick}:Shared&{profile?:Profile;onHome:()=>void;onPrepare:(world?:"island"|"village"|"forest")=>void;onStudy:(id:string)=>void;initialFocus?:string;advanceFrom?:string;onFocus?:(id:string)=>void;startScope?:"local"|"world";onScopeStarted?:()=>void;onReview:(extra?:boolean)=>void;onQuick:()=>void}){
 const {t,locale}=useUi();
 const daily=useDailyState(adventure),journey=useJourneyOverview(adventure),overview=journey.data,due=overview?dueRetention(overview.approvals):new Set<string>();
 const [extra,setExtra]=useState<MapExtra|null>(null),[revelations,setRevelations]=useState(()=>readExtraReveals(adventure)),[secretAnnouncement,setSecretAnnouncement]=useState(""),[freshExtra,setFreshExtra]=useState<string|null>(null),[foundBubble,setFoundBubble]=useState<string|null>(null),bubbleTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [phoneticRevealed,setPhoneticRevealed]=useState(()=>readPhoneticProfile(adventure).revealed);
 const [scope,setScope]=useState<"local"|"world">(startScope??"local"),[sheet,setSheet]=useState<"peek"|"full">("peek");const sheetStart=useRef<number|null>(null),dragged=useRef(false);
 useEffect(()=>{onScopeStarted?.();},[]);
 const [localWorld,setLocalWorld]=useState<"island"|"village"|"forest">("island");
 const [gamesOpen,setGamesOpen]=useState(false);
 const [arrival,setArrival]=useState(false),[capsuleSlot,setCapsuleSlot]=useState<string|null>(null),[worldEntering,setWorldEntering]=useState(false),[worldLeaving,setWorldLeaving]=useState(false);
 const worldTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(worldTimer.current!==null)clearTimeout(worldTimer.current);},[]);
 const [selectedWorld,setSelectedWorld]=useState<string>("island"),[knowledgeWorld,setKnowledgeWorld]=useState<string|null>(null);
 const [missionWorld,setMissionWorld]=useState<string|null>(null);
 useBackLayer(scope==="world"?1:0,()=>{if(worldEntering)return false;setScope("local");return true;},10);
 useBackLayer(sheet==="full"&&scope==="local"?1:0,()=>{setSheet("peek");return true;},15);
 useBackLayer(extra?1:0,()=>{setExtra(null);return true;},25);
 useBackLayer(missionWorld?1:0,()=>{setMissionWorld(null);return true;},25);
 useBackLayer(knowledgeWorld?1:0,()=>{setKnowledgeWorld(null);return true;},25);
 const [focus,setFocus]=useState<string>(initialFocus??""),[opening,setOpening]=useState(false),[travelling,setTravelling]=useState(false),[revealAfter,setRevealAfter]=useState(false);
 const openTimer=useRef<ReturnType<typeof setTimeout>|null>(null),moveTimer=useRef<ReturnType<typeof setTimeout>|null>(null),revealTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(openTimer.current!==null)clearTimeout(openTimer.current);if(moveTimer.current!==null)clearTimeout(moveTimer.current);if(revealTimer.current!==null)clearTimeout(revealTimer.current);},[]);
 const [remote,setRemote]=useState<{key:string;route:RoutePhase[];pack:boolean;villagePack?:boolean;forestPack?:boolean;failed:boolean}|null>(null);
 const [retry,setRetry]=useState(0);
 const key=adventure.id+":"+adventure.target_locale;
 useEffect(()=>{let active=true;setRemote(null);setFocus(initialFocus??"");const client=supabase;if(!client){setRemote({key,route:[],pack:false,failed:true});return;}
  void (async()=>{try{const r=await client.rpc("lexorune_locale_route",{p_adventure_id:adventure.id});if(r.error)throw r.error;const route=parseRoute(r.data);const p=await client.from("world_teaching_packs").select("world_id").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("curriculum_version","0.1.0");if(p.error)throw p.error;if(active){setRemote({key,route,pack:!!p.data?.some(x=>x.world_id==="island"),villagePack:!!p.data?.some(x=>x.world_id==="village"),forestPack:!!p.data?.some(x=>x.world_id==="forest"),failed:false});const w=activeWorld(route,initialFocus);setLocalWorld(w);setSelectedWorld(w);setFocus(validWorldFocus(route,w,initialFocus)??readWorldFocus(key,w,route)??"");}}catch{if(active)setRemote({key,route:[],pack:false,failed:true});}})();return()=>{active=false;};
 },[key,retry]);
 const allRoute=remote?.key===key?remote.route:[],route=worldRoute(allRoute,"island"),canVillage=villageUnlocked(allRoute),canForest=forestUnlocked(allRoute);
 const villageArrivalKey=key+":village",islandArrivalKey=key+":island";
 const villageScene=scope==="local"&&localWorld==="village"&&canVillage;
 useEffect(()=>{setAudioScene(scope==="world"?"world":villageScene?"village":"archipelago");},[scope,villageScene]);
 useEffect(()=>{if(scope==="local"&&localWorld==="village"&&canVillage&&!arrivalSeen(villageArrivalKey)&&!allRoute.some(p=>p.id.startsWith("village.")&&p.state==="approved"))setArrival(true);},[scope,localWorld,canVillage,villageArrivalKey]);
 const autoPrep=useRef(false);
 // A preparação do mundo começa sozinha, com a tela de carregamento; o botão só aparece se ela falhar.
 useEffect(()=>{if(scope==="local"&&localWorld==="island"&&remote&&remote.key===key&&!remote.failed&&!remote.pack&&!autoPrep.current){autoPrep.current=true;onPrepare("island");}},[scope,localWorld,remote,key]);
 useEffect(()=>{if(scope==="local"&&localWorld==="island"&&remote&&!remote.failed&&!arrivalSeen(islandArrivalKey)&&!allRoute.some(p=>p.id.startsWith("island.")&&p.state==="approved"))setArrival(true);},[scope,localWorld,remote,islandArrivalKey]);
 function leaveWorld(){if(scope!=="local"||worldTimer.current!==null||worldEntering||worldLeaving||opening||travelling)return;setSelectedWorld(localWorld);const finish=()=>{worldTimer.current=null;setScope("world");setWorldLeaving(false);};if(reducedMotion()){finish();return;}setWorldLeaving(true);worldTimer.current=setTimeout(finish,520);}
 function enterWorld(id:"island"|"village"|"forest"){
  if(worldTimer.current!==null||worldEntering||!remote||remote.failed||id==="village"&&!canVillage||id==="forest"&&!canForest)return;
  setSelectedWorld(id);setScope("world");setWorldEntering(true);
  const finish=()=>{worldTimer.current=null;const last=readWorldFocus(key,id,allRoute);setFocus(last??"");setLocalWorld(id);setArrival(!arrivalSeen(key+":"+id)&&!allRoute.some(p=>p.id.startsWith(id+".")&&p.state==="approved"));setScope("local");setWorldEntering(false);};
  if(reducedMotion())finish();else worldTimer.current=setTimeout(finish,850);
 }
 const label=(p:RoutePhase)=>phaseRegistry.find(x=>x.id===p.id)?.title??p.id;
 const place=(p:RoutePhase)=>phasePlace(p.id,locale)??t(label(p));
 const baseRoute=advanceFrom&&!revealAfter?chartBeforeApproval(route,advanceFrom):route;
 // Antes do pacote existir, a primeira fase aparece aberta (nunca com cadeado); o servidor libera de fato depois do preparo.
 const visualRoute=remote&&!remote.pack&&!remote.failed?baseRoute.map((p,i)=>i===0&&p.state==="preparing"?{...p,state:"available" as const}:p):baseRoute;
 const current=chartFocus(route,focus),visible=revealedChart(visualRoute);
 const gamesEligible=!!remote?.pack&&!remote.failed&&visualRoute.some(p=>p.id==="island.identify"&&p.state==="approved");
 const phoneticOpen=phoneticEligible(visualRoute,!!remote?.pack&&!remote.failed,adventure.target_locale),extras:MapExtra[]=[...eligibleExtras(visualRoute,!!remote?.pack&&!remote.failed),...(phoneticOpen?[islandPhoneticSlot]:[])],visited=[...new Set([...readExtraVisits(adventure),...(overview?.extraCompleted??[])])],revealed=[...revealedExtraIds([...revelations,...readExtraReveals(adventure),...(overview?.extraStudied??[])],visited),...(phoneticRevealed?[islandPhoneticSlot.id]:[])],discovered=extras.filter(s=>revealed.includes(s.id));
 useEffect(()=>{if(!phoneticOpen)return;let alive=true;void syncPhonetics(adventure).then(()=>{if(alive)setPhoneticRevealed(readPhoneticProfile(adventure).revealed);});return()=>{alive=false;};},[key,phoneticOpen]);
 function touchExtra(s:MapExtra){if(opening||travelling||freshExtra||!extras.some(e=>e.id===s.id))return;if(s.id===islandPhoneticSlot.id){if(!phoneticRevealed){revealPhonetics(adventure);setPhoneticRevealed(true);void syncPhonetics(adventure);playSfxOnce("discovery",key+":reveal:"+s.id);return;}setExtra(s);return;}if(!revealed.includes(s.id)){markExtraRevealed(adventure,s.id);setFreshExtra(s.id);setRevelations(prev=>revealedExtraIds([...prev,s.id]));setSecretAnnouncement((locale==="en-GB"?"You found a secret: ":"Você descobriu um segredo: ")+s.title[locale==="en-GB"?1:0]);setFoundBubble(s.id);if(bubbleTimer.current!==null)clearTimeout(bubbleTimer.current);bubbleTimer.current=setTimeout(()=>{setFoundBubble(null);bubbleTimer.current=null;},2000);playSfxOnce("discovery",key+":reveal:"+s.id);if(revealTimer.current!==null)clearTimeout(revealTimer.current);revealTimer.current=setTimeout(()=>{setFreshExtra(null);revealTimer.current=null;},reducedMotion()?250:900);return;}setExtra(s);}

 function choose(id:string){if(opening)return;setSheet("peek");if(moveTimer.current!==null)clearTimeout(moveTimer.current);setFocus(id);if(validWorldFocus(allRoute,"island",id))rememberWorldFocus(key,id);onFocus?.(id);
  if(id!==current?.id&&!reducedMotion()){setTravelling(true);moveTimer.current=setTimeout(()=>{moveTimer.current=null;setTravelling(false);},620);}else setTravelling(false);
 }
 useEffect(()=>{if(!remote||remote.failed||!advanceFrom||localWorld!=="island")return;const next=nextChartFocus(worldRoute(remote.route,"island"),advanceFrom);if(!next)return;
  const reduced=reducedMotion();
  const before=chartBeforeApproval(worldRoute(remote.route,"island"),advanceFrom),previousVisible=new Set(revealedChart(before).map(p=>p.id));
  const newlyOpen=worldRoute(remote.route,"island").some(p=>isOpen(p)&&!before.some(b=>b.id===p.id&&isOpen(b))),newRegion=revealedChart(worldRoute(remote.route,"island")).some(p=>!previousVisible.has(p.id));
  const reveal=setTimeout(()=>{setRevealAfter(true);if(newlyOpen)playSfxOnce("unlock",key+":"+advanceFrom);},reduced?0:350);
  const discovery=setTimeout(()=>{if(newRegion)playSfxOnce("discovery",key+":"+advanceFrom);},reduced?120:850);
  const move=setTimeout(()=>choose(next.id),reduced?0:1150);
  return()=>{clearTimeout(reveal);clearTimeout(discovery);clearTimeout(move);};
 },[remote,advanceFrom,localWorld]);
 function enter(id:string){if(openTimer.current!==null||opening||travelling||!canStart||!remote?.pack||current?.id!==id)return;setOpening(true);rememberWorldFocus(key,id);onFocus?.(id);
  if(reducedMotion()){onStudy(id);return;}
  openTimer.current=setTimeout(()=>{openTimer.current=null;onStudy(id);},360);
 }
 const canStart=!!current&&earlyPhases.some(p=>p.id===current.id)&&["available","approved"].includes(current.state);
 const world=firstJourney.find(w=>w.id===selectedWorld)??firstJourney[0];
 const phaseLabel=current?.state==="approved"?"Aplicação escrita aprovada":current?.state==="available"?"Disponível":current?.state==="locked"?"Bloqueada":"Em preparação";

 if(missionWorld)return <RealWorldMissions key={missionWorld} adventure={adventure} world={missionWorld} onExit={()=>setMissionWorld(null)}/>;
 if(knowledgeWorld)return <WorldKnowledge key={knowledgeWorld} adventure={adventure} world={knowledgeWorld} title={t(firstJourney.find(w=>w.id===knowledgeWorld)?.title??knowledgeWorld)} onExit={()=>{setKnowledgeWorld(null);journey.retry();}}/>;
 if(capsuleSlot)return <CapsuleInvite adventure={adventure} profile={profile} slotId={capsuleSlot} onClose={()=>setCapsuleSlot(null)}/>;
 if(scope==="local"&&localWorld==="island"&&arrival)return <WorldArrival world="island" goal={adventure.goal} goalDetail={adventure.goal_detail} variant={adventure.target_locale as TargetLocale} scope={key} onDone={()=>{markArrivalSeen(islandArrivalKey);setArrival(false);setCapsuleSlot("island-start");}}/>;
 if(scope==="local"&&localWorld==="forest"&&canForest)return <div className="map-screen" data-world-leaving={worldLeaving||undefined}><Nav target={adventure.target_locale} current="map" onHome={onHome} onMap={()=>{}} onBag={onBag} onSettings={onSettings} onSanctuary={onSanctuary} sanctuaryLocked={sanctuaryLocked}/><div className="dashboard-body"><ForestLearnerMap adventure={adventure} knownSecrets={overview?.extraStudied??[]} route={allRoute} variant={adventure.target_locale as TargetLocale} pack={!!remote?.forestPack} adventureId={adventure.id} initialFocus={focus} onFocus={id=>{rememberWorldFocus(key,id);onFocus?.(id);}} onStudy={onStudy} onPrepare={()=>onPrepare("forest")} onAtlas={leaveWorld}/></div>{worldLeaving&&<div className="world-departure-fade" aria-hidden="true"/>}</div>;
 if(scope==="local"&&localWorld==="village"&&canVillage&&arrival)return <WorldArrival world="village" goal={adventure.goal} goalDetail={adventure.goal_detail} variant={adventure.target_locale as TargetLocale} scope={key} onDone={()=>{markArrivalSeen(villageArrivalKey);setArrival(false);}}/>;
 if(scope==="local"&&localWorld==="village"&&canVillage)return <div className="map-screen" data-world-leaving={worldLeaving||undefined}><Nav target={adventure.target_locale} current="map" onHome={onHome} onMap={()=>{}} onBag={onBag} onSettings={onSettings} onSanctuary={onSanctuary} sanctuaryLocked={sanctuaryLocked}/><UnlockNews adventureId={adventure.id} variant={adventure.target_locale} phases={allRoute} ready={remote?.key===key&&!!remote.pack&&!remote.failed}/><div className="dashboard-body"><VillageLearnerMap adventure={adventure} knownSecrets={overview?.extraStudied??[]} route={allRoute} variant={adventure.target_locale as TargetLocale} pack={!!remote?.villagePack} adventureId={adventure.id} initialFocus={focus} onFocus={id=>{rememberWorldFocus(key,id);onFocus?.(id);}} onStudy={onStudy} onPrepare={()=>onPrepare("village")} onAtlas={leaveWorld}/></div>{worldLeaving&&<div className="world-departure-fade" aria-hidden="true"/>}</div>;

 if(extra&&extras.some(s=>s.id===extra.id))return <div className="extra-session" data-no-page-swipe>{extra.id===islandPhoneticSlot.id?<PhoneticDiscovery key={extra.id} adventure={adventure} onExit={()=>{setExtra(null);journey.retry();}}/>:<ExpressionDiscovery key={extra.id} adventure={adventure} stage={extra} onExit={()=>{setExtra(null);journey.retry();}}/>}</div>;
 return <div className="map-screen" data-world-leaving={worldLeaving||undefined}><Nav target={adventure.target_locale} current="map" onHome={onHome} onMap={()=>{}} onBag={onBag} onSettings={onSettings} onSanctuary={onSanctuary} sanctuaryLocked={sanctuaryLocked}/><UnlockNews adventureId={adventure.id} variant={adventure.target_locale} phases={allRoute} ready={remote?.key===key&&!!remote.pack&&!remote.failed}/><div className="dashboard-body">
 {worldLeaving&&<div className="world-departure-fade" aria-hidden="true"/>}<div className="map-heading"><div><span className="eyebrow">{scope==="local"?t("Prólogo")+" · A0":t("Jornada da Independência")+" · A0–B2"}</span><h2 id="heading">{scope==="local"?t("Arquipélago das Primeiras Palavras"):atlasName(locale)}</h2></div>{!firstDayGoal(overview?.completed,overview?.lessonsToday)&&<RecommendedReview compact review={daily.review} dueCount={overview?.dueCount??null} knownCount={overview?.knownCount} onReview={onReview}/>}<button type="button" className="secondary knowledge-open" aria-label={locale==="en-GB"?"World knowledge":"Conhecimentos do mundo"} title={locale==="en-GB"?"World knowledge":"Conhecimentos do mundo"} onClick={()=>{setKnowledgeWorld(scope==="local"?"island":selectedWorld);window.scrollTo(0,0);}}><RuneIcon name="book"/></button>{scope==="local"&&localWorld==="island"&&<button type="button" className="secondary knowledge-open" aria-label={locale==="en-GB"?"World missions":"Missões do mundo"} title={locale==="en-GB"?"World missions":"Missões do mundo"} onClick={()=>{setMissionWorld("island");window.scrollTo(0,0);}}><RuneIcon name="check"/></button>}</div>
 {scope==="world"?<>
 {worldEntering&&<div className="world-entry-fade" aria-hidden="true"/>}
 <WorldAtlas selected={selectedWorld} currentWorld={localWorld} entering={worldEntering} onSelect={id=>{if(!worldEntering)setSelectedWorld(id);}} info={<><span className="eyebrow">{world.chapter.toUpperCase()} · {t(world.id==="island"||world.id==="village"&&canVillage||world.id==="forest"&&canForest?"Mundo atual":"Em preparação")}</span><h3>{t(world.title)}</h3>{world.id==="village"&&!canVillage&&<p className="world-surprise">{t("Tem uma surpresa aqui. Volte quando terminar o primeiro mundo.")}</p>}</>}/>
 {(world.id==="island"||world.id==="village"&&canVillage||world.id==="forest"&&canForest)&&<button className="icon-action enter-map" disabled={worldEntering||!remote||remote.failed} onClick={()=>enterWorld(world.id==="forest"?"forest":world.id==="village"?"village":"island")}><RuneIcon name="map"/>{t("Entrar no mapa")}</button>}
 </>:<>
 <span className="secret-announcement" role="status">{secretAnnouncement}</span><ArchipelagoMap gamesEligible={gamesEligible} onGames={()=>setGamesOpen(true)} extras={extras} revealedExtras={revealed} visitedExtras={visited} freshExtra={freshExtra} foundExtra={foundBubble} onExtra={touchExtra} extrasDisabled={travelling||!!freshExtra} route={visualRoute} visible={visible} current={current} variant={adventure.target_locale} label={p=>place(p)+" · "+t(label(p))} onSelect={choose} due={due} justApproved={revealAfter?advanceFrom:undefined} opening={opening} onWorld={leaveWorld}/>
 <div className="phase-detail" data-sheet={sheet} aria-live="polite"><button type="button" className="mobile-only sheet-handle" aria-label={locale==="en-GB"?"Expand or collapse stage details":"Expandir ou recolher detalhes da fase"} aria-expanded={sheet==="full"} onPointerDown={e=>{dragged.current=false;sheetStart.current=e.clientY;e.currentTarget.setPointerCapture(e.pointerId);}} onPointerUp={e=>{const y=sheetStart.current;sheetStart.current=null;if(y!==null&&Math.abs(e.clientY-y)>25){dragged.current=true;setSheet(e.clientY<y?"full":"peek");}}} onPointerCancel={()=>{sheetStart.current=null;}} onClick={()=>{if(dragged.current){dragged.current=false;return;}setSheet(x=>x==="full"?"peek":"full");}}><span/></button>{overview&&<button className="text-button" onClick={onQuick}><RuneIcon name="bolt"/> 5 min</button>}{route.length>0&&route.every(p=>p.state==="approved")&&<p className="notice">{t("Ilha: aplicação escrita inicial concluída. Continue revisando.")}</p>}{canVillage&&<button className="secondary" onClick={()=>enterWorld("village")}>{locale==="en-GB"?"Enter the Village":"Entrar na Vila"}</button>}{current&&<><span className="eyebrow">{current.order}/{route.length} · {t(phaseLabel)}</span><h3>{place(current)}{current.state==="approved"&&<span className="title-check" role="img" aria-label={t("Aprovada")}><RuneIcon name="check"/></span>}</h3>{phasePlace(current.id,locale)&&<p className="hint">{t(label(current))}</p>}</>}
 {remote?.failed?<button className="secondary" onClick={()=>setRetry(x=>x+1)}>{t("Recarregar progresso")}</button>:!remote?<p role="status">{t("Aguarde…")}</p>:!remote.pack?<button className="icon-action map-primary" onClick={()=>onPrepare("island")}><RuneIcon name="book"/>{locale==="en-GB"?"Start adventure":"Começar aventura"}</button>:canStart&&current?<button className="icon-action map-primary" disabled={opening||travelling} onClick={()=>enter(current.id)}><RuneIcon name={current.state==="approved"?"repeat":"play"}/>{due.has(current.id)?locale==="en-GB"?"24-hour review":"Revisão de 24h":t(current.state==="approved"?"Rever aventura":"Continuar aventura")}</button>:<p className="hint">{t("Em preparação")}</p>}
 {discovered.length>0&&<details className="optional-path-list"><summary><RuneIcon name="sparkles"/> {locale==="en-GB"?"Optional discoveries":"Descobertas opcionais"}</summary>{discovered.map(s=><button type="button" key={s.id} className="secondary icon-action" onClick={()=>touchExtra(s)} disabled={opening||travelling}><RuneIcon name={visited.includes(s.id)?"check":"sparkles"}/>{s.title[locale==="en-GB"?1:0]}{!visited.includes(s.id)&&<span className="new-badge">{locale==="en-GB"?"new":"novo"}</span>}</button>)}</details>}{overview?.completed===0&&<div className="organic-hint"><RuneCompanion say={locale==="en-GB"?"Welcome to the square, explorer! Your words will open the next path.":"Bem-vindo à praça, aventureiro! Suas palavras vão abrir o próximo caminho."}/></div>}
 {visible.some(p=>p.id!==current?.id)&&<details><summary>{t("Caminho descoberto")}</summary>{visible.filter(p=>p.id!==current?.id).map(p=><button key={p.id} className="secondary" disabled={!isOpen(p)||opening} onClick={()=>choose(p.id)}>{p.order}. {isOpen(p)?place(p):t("Próxima descoberta")} <RuneIcon name={p.state==="approved"?"check":p.state==="available"?"play":"lock"}/></button>)}</details>}
 {gamesOpen&&gamesEligible&&<DeferredScreen><OptionalRoom kind="games" variant={adventure.target_locale} adventureId={adventure.id} approved={allRoute.filter(p=>p.state==="approved").map(p=>p.id)} onExit={()=>setGamesOpen(false)}/></DeferredScreen>}
 {progress!==null&&progress>0&&<button className="text-button" onClick={onContinue}>{t("Retomar prática anterior")}</button>}
 </div>
 </>}</div></div>;
}
