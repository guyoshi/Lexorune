import {BackpackScene} from "./BackpackScene";
import type {BackpackObject} from "./BackpackScene";
import {PageHeader} from "./PageHeader";
import {goalSubCode,goalSubLabel,goalFreeText} from "./lib/goal-context";
import {goals} from "./lib/onboarding";
import {sanctuaryName} from "./lib/sanctuary/access";
import {TimeCapsules} from "./TimeCapsules";
import {RoundAudioButton} from "./RoundAudioButton";
import {islandReferenceLessons} from "./lib/worlds/island/reference-lessons";
import {greetingSegments} from "./lib/worlds/island/greet-next";
import {ShortcutLibrary} from "./LanguageShortcuts";
import {useBackLayer} from "./lib/use-back-history";
import {lexicalCatalogue} from "./lib/island-lexical";
import {readExtraVisits,extraStages,postcardStages,extraItems,extraCatalogue,extraLocales,extraReviewReadyAt,isExtraItemId} from "./lib/expression-extras";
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
import {Tip} from "./Tip";
import {RuneIcon} from "./RuneIcon";
import type {TargetLocale} from "./lib/early-island";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {oralAvailable} from "./lib/oral-review";
const phaseOf=new Map([...islandReferenceLessons.flatMap(l=>l.units.map(u=>[u.chunk.id,l.phase] as const)),...greetingSegments("en-GB").flat().map(u=>[u.chunk.id,"island.greet"] as const),...earlyPhases.flatMap(p=>p.chunks.map(c=>[c.id,p.id] as const)),...extraLocales.flatMap(locale=>extraCatalogue(locale).map(e=>[e.id,e.stageId] as const)),...extraLocales.flatMap(locale=>lexicalCatalogue(locale).map(e=>[e.id,e.phase] as const))]);
export function Review({adventure,onMap,onSanctuary,verifiedRescue,profile}:{adventure:Adventure;onMap?:()=>void;onSanctuary?:()=>void;verifiedRescue?:boolean|null;profile?:Profile}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [history,setHistory]=useState<ReviewHistory|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0),[query,setQuery]=useState(""),[selected,setSelected]=useState<string|null>(null),[needsOnly,setNeedsOnly]=useState(false),[mobileList,setMobileList]=useState(false),[detailOpen,setDetailOpen]=useState(false),[category,setCategory]=useState("all"),[session,setSession]=useState<{minutes:LessonMinutes}|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[playingId,setPlayingId]=useState("");
 const [requested,setRequested]=useState(()=>readManualReview(adventure));
 const [bagItem,setBagItem]=useState<BackpackObject|null>(null);
 const [returnFocus,setReturnFocus]=useState<BackpackObject|null>(null);
 function closeObject(){player.current.stop();setAudio("idle");setDetailOpen(false);setMobileList(false);setBagItem(null);}
 function openObject(item:BackpackObject){player.current.stop();setAudio("idle");setReturnFocus(item);setBagItem(item);}
 useBackLayer(bagItem?1:0,()=>{closeObject();return true;},10);
 useEffect(()=>{setRequested(readManualReview(adventure));},[adventure.id,variant,retry]);
 const detailDialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=detailDialog.current;if(detailOpen&&d&&!d.open)d.showModal();else if(!detailOpen&&d?.open)d.close();},[detailOpen]);
 useEffect(()=>{const mq=window.matchMedia("(min-width:1000px)");const changed=()=>{if(mq.matches)setDetailOpen(false);};mq.addEventListener("change",changed);return()=>mq.removeEventListener("change",changed);},[]);
 const player=useRef(createCourseAudioPlayer()),[blocks,setBlocks]=useState(false);
 useEffect(()=>{let alive=true;setHistory(null);setError(false);void loadLessonHistory(adventure).then(h=>{if(alive)setHistory(h);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;player.current.stop();};},[adventure.id,variant,retry]);
 function end(){setSession(null);setRetry(x=>x+1);}
 useBackLayer(session?1:0,()=>{end();return true;},20);
 useBackLayer(detailOpen?1:0,()=>{setDetailOpen(false);return true;},80);
 useBackLayer(bagItem==="phrases"&&mobileList&&!session&&!blocks?1:0,()=>{setMobileList(false);return true;},15);
 function begin(minutes:LessonMinutes){setDetailOpen(false);player.current.stop();setSession({minutes});}
 if(blocks)return <div className="bag-session"><BlockPractice adventure={adventure} onExit={()=>{setBlocks(false);setRetry(x=>x+1);}}/></div>;
 if(session)return <div className="bag-session"><LessonReview adventure={adventure} minutes={session.minutes} quick={session.minutes===5} onDone={end} onExit={end}/></div>;
 if(bagItem==="capsules")return <TimeCapsules adventure={adventure} profile={profile} onBack={closeObject}/>;
 if(bagItem==="goal"){
  const title=goalSubLabel(adventure.goal,goalSubCode(adventure.goal,adventure.goal_detail),locale);
  const base=goals.find(g=>g[0]===adventure.goal)?.[1];
  const english:Record<string,string>={travel:"Travel",work:"Work",everyday:"Everyday conversation",study:"Study",culture:"Explore other cultures",other:"Other"};
  const detail=goalFreeText(adventure.goal_detail);
  return <section className="bag pack-inner"><PageHeader className="pack-inner-header" title={l("Minha bússola","My compass")} onBack={closeObject}/><article className="pack-goal-sheet"><RuneIcon name="map"/><small>{l("Meu objetivo","My goal")}</small><h3>{title??(locale==="en-GB"?english[adventure.goal]??"My adventure":base??"Minha aventura")}</h3>{detail&&<p>{detail}</p>}<small>{l("Meta diária","Daily goal")}</small><p><strong>{adventure.daily_minutes} min</strong></p></article></section>;
 }
 if(bagItem==="residents")return <section className="bag pack-inner"><PageHeader className="pack-inner-header" title={l("Álbum de moradores","Resident album")} onBack={closeObject}/>{verifiedRescue===true?<div className="pack-resident-album"><article className="pack-resident-photo"><span className="pack-rabbit-portrait" aria-hidden="true"/><strong>{variant.startsWith("es")?"Saltín":"Oliver"}</strong><small>{l("Resgatado na Ilha","Rescued on the Island")}</small></article></div>:<RuneCompanion say={verifiedRescue===false?l("Seus amigos resgatados vão aparecer neste álbum.","Your rescued friends will appear in this album."):l("Ainda não conseguimos confirmar seus resgates.","We haven't been able to confirm your rescues yet.")}/>} {onSanctuary&&<button type="button" className="secondary" onClick={onSanctuary}>{l("Visitar","Visit")} {sanctuaryName(variant)}</button>}</section>;
 if(!history){const status=error?<><p role="alert">{l("Não foi possível carregar sua memória.","Could not load your memory.")}</p><button className="secondary" onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:<p role="status">{l("Carregando…","Loading…")}</p>;return bagItem?<section className="bag pack-inner"><PageHeader title={l("Minha mochila","My backpack")} onBack={closeObject}/>{status}</section>:<section className="bag pack-home"><PageHeader className="pack-header" title={l("Minha mochila","My backpack")}/><BackpackScene onOpen={openObject} due={0} hasResidents returnFocus={returnFocus} user={adventure.user_id}/>{status}</section>;}
 if(bagItem==="journal")return <LearningJournal adventure={adventure} history={history} onBack={closeObject}/>;
 if(bagItem==="passport")return <LearningPassport adventure={adventure} profile={profile} history={history} onBack={closeObject}/>;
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
 const stale=history.revisedHistoryUnavailable?<p role="status" className="hint pack-status">{l("Histórico das novas aulas temporariamente indisponível. Seu progresso permanece salvo.","Revised lesson history is temporarily unavailable. Your progress remains saved.")}</p>:null;
 if(!bagItem)return <section className="bag pack-home"><PageHeader className="pack-header" title={l("Minha mochila","My backpack")}/>{stale}<BackpackScene onOpen={openObject} due={due.length} hasResidents returnFocus={returnFocus} user={adventure.user_id}/></section>;
 if(bagItem==="discoveries"){
  const completed=new Set(history.extraCompleted),visited=new Set(readExtraVisits(adventure)),found=postcardStages.filter(s=>completed.has(s.id)||visited.has(s.id));
  return <section className="bag pack-inner"><PageHeader className="pack-inner-header" title={l("Meus postais","My postcards")} onBack={closeObject}/>{stale}{found.length?<div className="pack-postcards">{found.map(s=><article className="pack-postcard" key={s.id}><div className={"pack-postcard-picture "+(s.id==="island.postcard.02"?"coast":"visit")} aria-hidden="true"><RuneIcon name={s.id==="island.postcard.02"?"map":"home"}/><img src={"/worlds/01-island/discoveries/"+(s.id==="island.postcard.02"?"coast-postcard":"visit-postcard")+"-light.webp"} alt="" loading="lazy" onError={e=>{e.currentTarget.style.visibility="hidden";}}/><span className="pack-postmark">✦</span></div><div className="pack-postcard-caption"><strong>{s.title[locale==="en-GB"?1:0].replace(/^.*?:\s*/,"")}</strong><small>{completed.has(s.id)?l("Descoberta registrada","Recorded discovery"):l("Revisite no mapa","Revisit on the map")}</small>{known.some(c=>phaseOf.get(c.id)===s.id)&&<details className="pack-postcard-words"><summary>{l("Expressões encontradas","Phrases found")}</summary>{known.filter(c=>phaseOf.get(c.id)===s.id).map(c=><p key={c.id}><strong lang={variant}>{target(c,variant)}</strong><small>{support(c.meaning,locale)}</small></p>)}</details>}</div></article>)}</div>:<RuneCompanion face="excited" say={l("Suas descobertas vão morar aqui.","Your discoveries will live here.")}/>} {onMap&&<button className="secondary" onClick={onMap}><RuneIcon name="map"/> {l("Explorar mapa","Explore map")}</button>}</section>;
 }
 if(bagItem==="review")return <section className="bag pack-inner pack-review"><PageHeader className="pack-inner-header" title={l("Fichas de revisão","Review cards")} onBack={closeObject}/>{stale}{known.length?<><div className="pack-card-stack"><div className="pack-card-stack-title"><RuneIcon name="reviewagain"/><strong>{due.length?l("Hora de rever","Time to review"):l("Suas fichas","Your cards")}</strong>{due.length>0&&<small>{due.length} {l("itens sugeridos","suggested items")}</small>}</div><div className="map-actions bag-actions"><RoundAction icon="reviewagain" label={l("Revisar agora","Review now")} badge={due.length} onClick={()=>begin(adventure.daily_minutes)}/><RoundAction tone="secondary" icon="bolt" label={l("Missão de 5 min","5-minute mission")} onClick={()=>begin(5)}/></div></div>
 {grammarMemory(history.events).length>0&&<details className="notice"><summary><RuneIcon name="brain"/> {l("Padrões a reforçar","Patterns to practise")}</summary>{grammarMemory(history.events).map(g=><p key={g.kind}>{grammarLabel(g.kind,locale)} · {g.items.length} {l("expressão(ões)","phrase(s)")}{g.recurring?" · "+l("recorrente","recurring"):""}</p>)}</details>}
 <small className="hint">{Object.values(reviewTimingStats(history.events)).some(x=>x.source!=="default")?l("Revisão ajustada ao seu ritmo.","Review adjusted to your pace."):l("Ajustando a revisão conforme você pratica.","Adapting review as you practise.")}</small><button className="secondary" onClick={()=>{player.current.stop();setBlocks(true);}}><RuneIcon name="brain"/> {l("Combinar blocos","Combine chunks")}</button></>:<RuneCompanion face="excited" say={l("As fichas vão ganhar expressões conforme você aprende.","Your cards will fill up with phrases as you learn.")}/>}</section>;
 return <section className="bag pack-inner pack-notebook"><PageHeader className="pack-inner-header" title={l("Caderno de expressões","Phrase notebook")} onBack={closeObject}/>{stale}
 {!known.length?<><RuneCompanion face="excited" say={l("As expressões que você descobrir na aventura vão aparecer aqui.","Phrases you discover in the adventure will appear here.")}/>{onMap&&<button className="icon-action" onClick={onMap}><RuneIcon name="map"/>{l("Explorar mapa","Explore map")}</button>}</>:<>
 <div className="pack-notebook-heading"><h3>{l("Minhas expressões","My phrases")} · {known.length}</h3><Tip kind="info">{known.length} {l("expressões encontradas","phrases found")} · {practised} {l("com prática registrada","with recorded practice")} · {due.length} {l("revisões sugeridas","suggested reviews")}</Tip></div>
 <details className="pack-shortcuts"><summary>{l("Atalhos do idioma","Language shortcuts")}</summary><ShortcutLibrary variant={variant} known={new Set(history.known)} onBefore={()=>{player.current.stop();setAudio("idle");}}/></details>
 <input type="search" aria-label={l("Buscar expressão","Find a phrase")} placeholder={l("Buscar…","Search…")} value={query} onChange={e=>setQuery(e.target.value)}/>
 {categories.length>1&&<div className="chip-row" role="group" aria-label={l("Categorias","Categories")}><button type="button" className={"chip "+(category==="all"?"on":"")} aria-pressed={category==="all"} onClick={()=>setCategory("all")}>{l("Todas","All")} · {known.length}</button>{categories.map(x=><button type="button" key={x.id} className={"chip "+(category===x.id?"on":"")} aria-pressed={category===x.id} onClick={()=>setCategory(x.id)}>{x.title} · {x.count}</button>)}</div>}
 <div className="mobile-only bag-view-controls"><button type="button" className="secondary" aria-pressed={!mobileList} onClick={()=>setMobileList(false)}><RuneIcon name="bag"/> {l("Cartões","Cards")}</button><button type="button" className="secondary" aria-pressed={mobileList} onClick={()=>setMobileList(true)}><RuneIcon name="list"/> {l("Lista","List")}</button></div><div className={"bag-inventory"+(mobileList?" mobile-list-selected":"")}><div className="bag-inventory-main"><button className={"chip "+(needsOnly?"on":"")} type="button" aria-pressed={needsOnly} onClick={()=>setNeedsOnly(x=>!x)}>{l("Precisa de reforço","Needs practice")}</button><div className="bag-card-grid">{desktopShown.map(c=><article key={c.id} className={"bag-card"+(chosen?.id===c.id?" selected":"")}><button type="button" className="bag-select" aria-pressed={chosen?.id===c.id} onClick={()=>{setSelected(c.id);if(window.matchMedia("(max-width:999px)").matches)setDetailOpen(true);}}><strong lang={variant}>{target(c,variant)}</strong><small>{support(c.meaning,locale)}</small>{state(c.id)!=="ok"&&<span className={"bag-state "+state(c.id)}>{state(c.id)==="due"?l("Revisar","Due"):l("Reforçar","Practise")}</span>}</button><RoundAudioButton kind="play" className="bag-card-audio" active={audio==="playing"&&playingId===c.id} label={(audio==="playing"&&playingId===c.id?l("Parar áudio","Stop audio"):l("Ouvir","Listen"))+": "+target(c,variant)} onClick={()=>{if(audio==="playing"&&playingId===c.id){player.current.stop();setAudio("idle");return;}setPlayingId(c.id);player.current.play(target(c,variant),variant,setAudio);}}/></article>)}</div>{!desktopShown.length&&<p>{l("Nada encontrado.","Nothing found.")}</p>}</div>{chosen&&<aside className="bag-selected"><small>{categories.find(x=>x.id===phaseOf.get(chosen.id))?.title}</small><h3 lang={variant}>{target(chosen,variant)}</h3><p>{support(chosen.meaning,locale)}</p>{modalities.map(m=><div className="bag-skill" key={m}><RuneIcon name={m==="writing"?"edit":m==="listening"?"sound":m==="speaking"?"mic":"book"}/><div><strong>{labels[m]}</strong><small>{detailStatus(chosen.id,m)}</small></div></div>)}<button {...queueButton(chosen.id)}/></aside>}</div>
 <div className={"mobile-library"+(mobileList?" mobile-list-selected":"")}>{desktopShown.map(c=>{const st=state(c.id);return <details className="bag-item" key={c.id}><summary><span className="bag-text"><strong lang={variant}>{target(c,variant)}</strong><small>{support(c.meaning,locale)}</small></span>{st!=="ok"&&<span className={"bag-state "+st}>{st==="due"?l("Revisar","Due"):l("Reforçar","Practise")}</span>}</summary>
  <div className="bag-detail">{modalities.map(modality=>{return <p className="hint" key={modality}>{labels[modality]}: {detailStatus(c.id,modality)}</p>;})}
  <button className="text-button" {...queueButton(c.id)}/></div>
  <RoundAudioButton kind="play" className="bag-listen" active={audio==="playing"&&playingId===c.id} label={(audio==="playing"&&playingId===c.id?l("Parar áudio","Stop audio"):l("Ouvir","Listen"))+": "+target(c,variant)} onClick={()=>{if(audio==="playing"&&playingId===c.id){player.current.stop();setAudio("idle");return;}setPlayingId(c.id);player.current.play(target(c,variant),variant,setAudio);}}/></details>;})}
 {!desktopShown.length&&<p className="hint">{l("Nada encontrado.","Nothing found.")}</p>}</div>{chosen&&<dialog ref={detailDialog} className="mobile-bag-sheet" onClose={()=>setDetailOpen(false)} aria-labelledby="mobile-phrase-title" onClick={e=>{if(e.target===e.currentTarget)setDetailOpen(false);}}><div className="mobile-bag-sheet-body"><button type="button" className="sheet-close secondary" aria-label={l("Fechar","Close")} onClick={()=>setDetailOpen(false)}><RuneIcon name="exit"/></button><h3 id="mobile-phrase-title" lang={variant}>{target(chosen,variant)}</h3><p>{support(chosen.meaning,locale)}</p>{modalities.map(m=><div className="bag-skill" key={m}><RuneIcon name={m==="writing"?"edit":m==="listening"?"sound":m==="speaking"?"mic":"book"}/><div><strong>{labels[m]}</strong><small>{detailStatus(chosen.id,m)}</small></div></div>)}<button {...queueButton(chosen.id)}/></div></dialog>}
 </>}
 {audio==="fallback"&&<p role="status">{l("Áudio indisponível.","Audio unavailable.")}</p>}
</section>;
}
