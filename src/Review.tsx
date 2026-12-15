import {TimeCapsules} from "./TimeCapsules";
import {RoundAudioButton} from "./RoundAudioButton";
import {islandReferenceLessons} from "./lib/worlds/island/reference-lessons";
import {greetingSegments} from "./lib/worlds/island/greet-next";
import {ShortcutLibrary} from "./LanguageShortcuts";
import {useBackLayer} from "./lib/use-back-history";
import {lexicalCatalogue} from "./lib/island-lexical";
import {readExtraVisits,extraStages,extraItems,extraCatalogue,extraLocales,extraReviewReadyAt,isExtraItemId} from "./lib/expression-extras";
import {RuneCompanion} from "./RuneCompanion";
import {BlockPractice} from "./BlockPractice";
import {grammarMemory,grammarLabel} from "./lib/grammar-memory";
import {sameLocalDay} from "./lib/daily-journey";
import {useEffect,useRef,useState} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import {LearningJournal,LearningPassport} from "./LearningJournal";
import {useUi} from "./lib/i18n";
import {LessonReview} from "./LessonReview";
import {readManualReview,requestManualReview} from "./lib/manual-review";
import {readReviewDraft} from "./lib/daily-journey";
import {loadLessonHistory,reviewCatalogueFor} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {lessonMemory,lessonKey,planLessonReview,reviewTimingStats} from "./lib/review";
import type {LessonMinutes,LessonModality} from "./lib/review";
import {target,support,earlyPhases} from "./lib/early-island";
import {RoundAction} from "./RoundAction";
import {RuneIcon} from "./RuneIcon";
import type {TargetLocale} from "./lib/early-island";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {oralAvailable} from "./lib/oral-review";
const phaseOf=new Map([...islandReferenceLessons.flatMap(l=>l.units.map(u=>[u.chunk.id,l.phase] as const)),...greetingSegments("en-GB").flat().map(u=>[u.chunk.id,"island.greet"] as const),...earlyPhases.flatMap(p=>p.chunks.map(c=>[c.id,p.id] as const)),...extraLocales.flatMap(locale=>extraCatalogue(locale).map(e=>[e.id,e.stageId] as const)),...extraLocales.flatMap(locale=>lexicalCatalogue(locale).map(e=>[e.id,e.phase] as const))]);
export function Review({adventure,onMap,profile}:{adventure:Adventure;onMap?:()=>void;profile?:Profile}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [history,setHistory]=useState<ReviewHistory|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0),[query,setQuery]=useState(""),[selected,setSelected]=useState<string|null>(null),[needsOnly,setNeedsOnly]=useState(false),[mobileList,setMobileList]=useState(false),[detailOpen,setDetailOpen]=useState(false),[category,setCategory]=useState("all"),[session,setSession]=useState<{minutes:LessonMinutes}|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[playingId,setPlayingId]=useState("");
 const [requested,setRequested]=useState(()=>readManualReview(adventure));
 const [bagItem,setBagItem]=useState<"journal"|"passport"|"capsules"|null>(null);
 useBackLayer(bagItem?1:0,()=>{setBagItem(null);return true;},90);
 useEffect(()=>{setRequested(readManualReview(adventure));},[adventure.id,variant,retry]);
 const detailDialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=detailDialog.current;if(detailOpen&&d&&!d.open)d.showModal();else if(!detailOpen&&d?.open)d.close();},[detailOpen]);
 useEffect(()=>{const mq=window.matchMedia("(min-width:1000px)");const changed=()=>{if(mq.matches)setDetailOpen(false);};mq.addEventListener("change",changed);return()=>mq.removeEventListener("change",changed);},[]);
 const player=useRef(createCourseAudioPlayer()),[blocks,setBlocks]=useState(false);
 useEffect(()=>{let alive=true;setHistory(null);setError(false);void loadLessonHistory(adventure).then(h=>{if(alive)setHistory(h);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;player.current.stop();};},[adventure.id,variant,retry]);
 function end(){setSession(null);setRetry(x=>x+1);}
 useBackLayer(session?1:0,()=>{end();return true;},20);
 useBackLayer(detailOpen?1:0,()=>{setDetailOpen(false);return true;},80);
 useBackLayer(mobileList&&!session&&!blocks?1:0,()=>{setMobileList(false);return true;},15);
 function begin(minutes:LessonMinutes){setDetailOpen(false);player.current.stop();setSession({minutes});}
 if(blocks)return <div className="bag-session"><BlockPractice adventure={adventure} onExit={()=>{setBlocks(false);setRetry(x=>x+1);}}/></div>;
 if(session)return <div className="bag-session"><LessonReview adventure={adventure} minutes={session.minutes} quick={session.minutes===5} onDone={end} onExit={end}/></div>;
 if(!history)return <section><h2 id="heading">{l("Minha mochila","My bag")}</h2>{error?<><p role="alert">{l("Não foi possível carregar sua memória.","Could not load your memory.")}</p><button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:<p role="status">{l("Carregando…","Loading…")}</p>}</section>;
 if(bagItem==="capsules")return <TimeCapsules adventure={adventure} profile={profile} onBack={()=>setBagItem(null)}/>;
 if(bagItem==="journal")return <LearningJournal adventure={adventure} history={history} onBack={()=>setBagItem(null)}/>;
 if(bagItem==="passport")return <LearningPassport adventure={adventure} profile={profile} history={history} onBack={()=>setBagItem(null)}/>;
 const now=new Date(),memory=lessonMemory(history.events,now,history.seeds),due=planLessonReview(history.known,history.events,now,adventure.daily_minutes,history.seeds,oralAvailable(),undefined,{dueOnly:true,priorityItems:new Set(requested),exclude:new Set(history.reviewAttempts.filter(e=>sameLocalDay(e.created_at,now)).map(lessonKey))});
 const queued=new Set([...requested,...due.map(q=>q.item_id),...(readReviewDraft(adventure)?.queue??[]).map(q=>q.item_id)]);
 const queueButton=(id:string)=>({disabled:queued.has(id),onClick:()=>setRequested(requestManualReview(adventure,id,history.known)),children:queued.has(id)?l("Na revisão","In review queue"):l("Adicionar à revisão","Add to review")});
 const modalities:LessonModality[]=["writing","recognition","listening","speaking"];
 const labels={writing:l("Escrita","Writing"),recognition:l("Reconhecimento","Recognition"),listening:l("Escuta","Listening"),speaking:l("Recuperação oral (não pronúncia)","Spoken recall (not pronunciation)")};
 const catalogue=reviewCatalogueFor(variant),known=history.known.map(id=>catalogue.get(id)).filter((c):c is NonNullable<typeof c>=>!!c);
 const categories=[...earlyPhases.map(p=>({id:p.id,title:support(p.title,locale)})),...extraStages.map(s=>({id:s.id,title:l("Descoberta: ","Discovery: ")+s.title[locale==="en-GB"?1:0]}))].map(x=>({...x,count:known.filter(c=>phaseOf.get(c.id)===x.id).length})).filter(x=>x.count>0);
 const shown=known.filter(c=>(category==="all"||phaseOf.get(c.id)===category)&&(target(c,variant)+" "+support(c.meaning,locale)).toLowerCase().includes(query.toLowerCase()));
 const extraReady=extraReviewReadyAt(history.events,now);
 const state=(id:string)=>{if(isExtraItemId(id)&&(extraReady.get(id)??Infinity)>now.getTime())return "ok";const rows=modalities.map(modality=>memory.get(lessonKey({item_id:id,modality})));return rows.some(r=>r&&Date.parse(r.due_at)<=now.getTime())?"due":rows.some(r=>r&&r.last_result==="incorrect")?"weak":"ok";};
 const desktopShown=shown.filter(c=>!needsOnly||state(c.id)!=="ok"),chosen=desktopShown.find(c=>c.id===selected)??desktopShown[0],practised=known.filter(c=>modalities.some(modality=>memory.has(lessonKey({item_id:c.id,modality})))).length;
 function detailStatus(id:string,modality:LessonModality){if(isExtraItemId(id)&&modality==="recognition"&&(extraReady.get(id)??Infinity)>now.getTime())return l("Praticada · revisão após 24h","Practised · review after 24h");const r=memory.get(lessonKey({item_id:id,modality}));return !r?l("Não avaliada","Not assessed"):r.last_result==="incorrect"?l("Reforçar","Needs practice"):Date.parse(r.due_at)<=now.getTime()?l("Revisão devida","Review due"):r.consecutive_delayed>=2?l("Retenção observada","Retention observed"):l("Praticada","Practised");}
 return <section className="bag"><h2 id="heading">{l("Minha mochila","My bag")}</h2><div className="bag-journal-actions"><button type="button" className="secondary icon-action" onClick={()=>{player.current.stop();setBagItem("journal");}}><RuneIcon name="book"/>{l("Diário","Journal")}</button><button type="button" className="secondary icon-action" onClick={()=>{player.current.stop();setBagItem("passport");}}><RuneIcon name="user"/>{l("Passaporte","Passport")}</button><button type="button" className="secondary icon-action" onClick={()=>{player.current.stop();setBagItem("capsules");}}><RuneIcon name="clock"/>{l("Cápsulas","Capsules")}</button></div>{history.revisedHistoryUnavailable&&<p role="status" className="hint">{l("Histórico das novas aulas temporariamente indisponível. Seu progresso permanece salvo.","Revised lesson history is temporarily unavailable. Your progress remains saved.")}</p>}{readExtraVisits(adventure).some(id=>!history.extraCompleted.includes(id))&&<details className="extra-library"><summary><RuneIcon name="sparkles"/> {l("Descobertas antigas","Earlier discoveries")}</summary><p className="hint">{l("Você pode revisitar estas descobertas no mapa para registrar as respostas na memória.","Revisit these discoveries on the map to save your answers in memory.")}</p>{extraStages.filter(s=>readExtraVisits(adventure).includes(s.id)&&!history.extraCompleted.includes(s.id)).map(s=><p key={s.id}>{s.title[locale==="en-GB"?1:0]}</p>)}{onMap&&<button className="secondary" onClick={onMap}>{l("Explorar mapa","Explore map")}</button>}</details>}
 {!known.length?<><RuneCompanion face="excited" say={l("Esta mochila está vazia… por enquanto! As expressões que você descobrir na aventura vão aparecer aqui. Volte depois da primeira fase para explorar.","This bag is empty… for now! Phrases you discover in the adventure will appear here. Come back after your first stage to explore.")}/>{onMap&&<button className="icon-action" onClick={onMap}><RuneIcon name="map"/>{l("Explorar mapa","Explore map")}</button>}</>:<>
 <div className="bag-metrics">{[[known.length,l("Expressões","Expressions")],[due.length,l("Revisões sugeridas","Suggested reviews")],[practised,l("Com prática registrada","With recorded practice")]].map(([n,label])=><div key={label}><strong>{n}</strong><small>{label}</small></div>)}</div>
 <div className="map-actions bag-actions"><RoundAction icon="reviewagain" label={l("Revisar agora","Review now")} badge={due.length} onClick={()=>begin(adventure.daily_minutes)}/><RoundAction tone="secondary" icon="bolt" label={l("Missão de 5 min","5-minute mission")} onClick={()=>begin(5)}/></div>
 {grammarMemory(history.events).length>0&&<details className="notice"><summary><RuneIcon name="brain"/> {l("Padrões a reforçar","Patterns to practise")}</summary>{grammarMemory(history.events).map(g=><p key={g.kind}>{grammarLabel(g.kind,locale)} · {g.items.length} {l("expressão(ões)","phrase(s)")}{g.recurring?" · "+l("recorrente","recurring"):""}</p>)}</details>}
 <small className="hint">{Object.values(reviewTimingStats(history.events)).some(x=>x.source!=="default")?l("Revisão ajustada ao seu ritmo.","Review adjusted to your pace."):l("Ajustando a revisão conforme você pratica.","Adapting review as you practise.")}</small><button className="secondary" onClick={()=>{player.current.stop();setBlocks(true);}}><RuneIcon name="brain"/> {l("Combinar blocos","Combine chunks")}</button>
 <ShortcutLibrary variant={variant} known={new Set(history.known)} onBefore={()=>{player.current.stop();setAudio("idle");}}/><h3>{l("Biblioteca","Library")} · {known.length}</h3>
 <input type="search" aria-label={l("Buscar expressão","Find a phrase")} placeholder={l("Buscar…","Search…")} value={query} onChange={e=>setQuery(e.target.value)}/>
 {categories.length>1&&<div className="chip-row" role="group" aria-label={l("Categorias","Categories")}><button type="button" className={"chip "+(category==="all"?"on":"")} aria-pressed={category==="all"} onClick={()=>setCategory("all")}>{l("Todas","All")} · {known.length}</button>{categories.map(x=><button type="button" key={x.id} className={"chip "+(category===x.id?"on":"")} aria-pressed={category===x.id} onClick={()=>setCategory(x.id)}>{x.title} · {x.count}</button>)}</div>}
 <div className="mobile-only bag-view-controls"><button type="button" className="secondary" aria-pressed={!mobileList} onClick={()=>setMobileList(false)}><RuneIcon name="bag"/> {l("Cartões","Cards")}</button><button type="button" className="secondary" aria-pressed={mobileList} onClick={()=>setMobileList(true)}><RuneIcon name="list"/> {l("Lista","List")}</button></div><div className={"bag-inventory"+(mobileList?" mobile-list-selected":"")}><div className="bag-inventory-main"><button className={"chip "+(needsOnly?"on":"")} type="button" aria-pressed={needsOnly} onClick={()=>setNeedsOnly(x=>!x)}>{l("Precisa de reforço","Needs practice")}</button><div className="bag-card-grid">{desktopShown.map(c=><article key={c.id} className={"bag-card"+(chosen?.id===c.id?" selected":"")}><button type="button" className="bag-select" aria-pressed={chosen?.id===c.id} onClick={()=>{setSelected(c.id);if(window.matchMedia("(max-width:999px)").matches)setDetailOpen(true);}}><strong lang={variant}>{target(c,variant)}</strong><small>{support(c.meaning,locale)}</small>{state(c.id)!=="ok"&&<span className={"bag-state "+state(c.id)}>{state(c.id)==="due"?l("Revisar","Due"):l("Reforçar","Practise")}</span>}</button><RoundAudioButton kind="play" className="bag-card-audio" active={audio==="playing"&&playingId===c.id} label={(audio==="playing"&&playingId===c.id?l("Parar áudio","Stop audio"):l("Ouvir","Listen"))+": "+target(c,variant)} onClick={()=>{if(audio==="playing"&&playingId===c.id){player.current.stop();setAudio("idle");return;}setPlayingId(c.id);player.current.play(target(c,variant),variant,setAudio);}}/></article>)}</div>{!desktopShown.length&&<p>{l("Nada encontrado.","Nothing found.")}</p>}</div>{chosen&&<aside className="bag-selected"><small>{categories.find(x=>x.id===phaseOf.get(chosen.id))?.title}</small><h3 lang={variant}>{target(chosen,variant)}</h3><p>{support(chosen.meaning,locale)}</p>{modalities.map(m=><div className="bag-skill" key={m}><RuneIcon name={m==="writing"?"edit":m==="listening"?"sound":m==="speaking"?"mic":"book"}/><div><strong>{labels[m]}</strong><small>{detailStatus(chosen.id,m)}</small></div></div>)}<button {...queueButton(chosen.id)}/></aside>}</div>
 <div className={"mobile-library"+(mobileList?" mobile-list-selected":"")}>{shown.map(c=>{const st=state(c.id);return <details className="bag-item" key={c.id}><summary><span className="bag-text"><strong lang={variant}>{target(c,variant)}</strong><small>{support(c.meaning,locale)}</small></span>{st!=="ok"&&<span className={"bag-state "+st}>{st==="due"?l("Revisar","Due"):l("Reforçar","Practise")}</span>}</summary>
  <div className="bag-detail">{modalities.map(modality=>{return <p className="hint" key={modality}>{labels[modality]}: {detailStatus(c.id,modality)}</p>;})}
  <button className="text-button" {...queueButton(c.id)}/></div>
  <RoundAudioButton kind="play" className="bag-listen" active={audio==="playing"&&playingId===c.id} label={(audio==="playing"&&playingId===c.id?l("Parar áudio","Stop audio"):l("Ouvir","Listen"))+": "+target(c,variant)} onClick={()=>{if(audio==="playing"&&playingId===c.id){player.current.stop();setAudio("idle");return;}setPlayingId(c.id);player.current.play(target(c,variant),variant,setAudio);}}/></details>;})}
 {!shown.length&&<p className="hint">{l("Nada encontrado.","Nothing found.")}</p>}</div>{chosen&&<dialog ref={detailDialog} className="mobile-bag-sheet" onClose={()=>setDetailOpen(false)} aria-labelledby="mobile-phrase-title" onClick={e=>{if(e.target===e.currentTarget)setDetailOpen(false);}}><div className="mobile-bag-sheet-body"><button type="button" className="sheet-close secondary" aria-label={l("Fechar","Close")} onClick={()=>setDetailOpen(false)}><RuneIcon name="exit"/></button><h3 id="mobile-phrase-title" lang={variant}>{target(chosen,variant)}</h3><p>{support(chosen.meaning,locale)}</p>{modalities.map(m=><div className="bag-skill" key={m}><RuneIcon name={m==="writing"?"edit":m==="listening"?"sound":m==="speaking"?"mic":"book"}/><div><strong>{labels[m]}</strong><small>{detailStatus(chosen.id,m)}</small></div></div>)}<button {...queueButton(chosen.id)}/></div></dialog>}
 </>}
 {audio==="fallback"&&<p role="status">{l("Áudio indisponível.","Audio unavailable.")}</p>}
</section>;
}
