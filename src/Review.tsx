import {BlockPractice} from "./BlockPractice";
import {grammarMemory,grammarLabel} from "./lib/grammar-memory";
import {sameLocalDay} from "./lib/daily-journey";
import {useEffect,useRef,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {LessonReview} from "./LessonReview";
import {loadLessonHistory,reviewCatalogue} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {lessonMemory,lessonKey,planLessonReview,reviewTimingStats} from "./lib/review";
import type {LessonMinutes,LessonModality} from "./lib/review";
import {target,support,earlyPhases} from "./lib/early-island";
import {RoundAction} from "./RoundAction";
import {RuneIcon} from "./RuneIcon";
import type {TargetLocale} from "./lib/early-island";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {oralAvailable} from "./lib/oral-review";
const phaseOf=new Map(earlyPhases.flatMap(p=>p.chunks.map(c=>[c.id,p.id] as const)));
export function Review({adventure}:{adventure:Adventure}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [history,setHistory]=useState<ReviewHistory|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0),[query,setQuery]=useState(""),[selected,setSelected]=useState<string|null>(null),[needsOnly,setNeedsOnly]=useState(false),[category,setCategory]=useState("all"),[session,setSession]=useState<{minutes:LessonMinutes;only?:string}|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle");
 const player=useRef(createCourseAudioPlayer()),[blocks,setBlocks]=useState(false);
 useEffect(()=>{let alive=true;setHistory(null);setError(false);void loadLessonHistory(adventure).then(h=>{if(alive)setHistory(h);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;player.current.stop();};},[adventure.id,variant,retry]);
 function end(){setSession(null);setRetry(x=>x+1);}
 function begin(minutes:LessonMinutes,only?:string){player.current.stop();setSession({minutes,only});}
 if(blocks)return <div className="bag-session"><BlockPractice adventure={adventure} onExit={()=>{setBlocks(false);setRetry(x=>x+1);}}/></div>;
 if(session)return <div className="bag-session"><LessonReview adventure={adventure} minutes={session.minutes} only={session.only} quick={session.minutes===5&&!session.only} onDone={end} onExit={end}/></div>;
 if(!history)return <section><h2 id="heading">{l("Minha mochila","My bag")}</h2>{error?<><p role="alert">{l("Não foi possível carregar sua memória.","Could not load your memory.")}</p><button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:<p role="status">{l("Carregando…","Loading…")}</p>}</section>;
 const now=new Date(),memory=lessonMemory(history.events,now,history.seeds),due=planLessonReview(history.known,history.events,now,adventure.daily_minutes,history.seeds,oralAvailable(),undefined,{dueOnly:true,exclude:new Set(history.reviewAttempts.filter(e=>sameLocalDay(e.created_at,now)).map(lessonKey))});
 const modalities:LessonModality[]=["writing","recognition","listening","speaking"];
 const labels={writing:l("Escrita","Writing"),recognition:l("Reconhecimento","Recognition"),listening:l("Escuta","Listening"),speaking:l("Recuperação oral (não pronúncia)","Spoken recall (not pronunciation)")};
 const known=history.known.map(id=>reviewCatalogue.get(id)).filter((c):c is NonNullable<typeof c>=>!!c);
 const categories=earlyPhases.map(p=>({id:p.id,title:support(p.title,locale),count:known.filter(c=>phaseOf.get(c.id)===p.id).length})).filter(x=>x.count>0);
 const shown=known.filter(c=>(category==="all"||phaseOf.get(c.id)===category)&&(target(c,variant)+" "+support(c.meaning,locale)).toLowerCase().includes(query.toLowerCase()));
 const state=(id:string)=>{const rows=modalities.map(modality=>memory.get(lessonKey({item_id:id,modality})));return rows.some(r=>r&&Date.parse(r.due_at)<=now.getTime())?"due":rows.some(r=>r&&r.last_result==="incorrect")?"weak":"ok";};
 const desktopShown=shown.filter(c=>!needsOnly||state(c.id)!=="ok"),chosen=desktopShown.find(c=>c.id===selected)??desktopShown[0],practised=known.filter(c=>modalities.some(modality=>memory.has(lessonKey({item_id:c.id,modality})))).length;
 function detailStatus(id:string,modality:LessonModality){const r=memory.get(lessonKey({item_id:id,modality}));return !r?l("Não avaliada","Not assessed"):r.last_result==="incorrect"?l("Reforçar","Needs practice"):Date.parse(r.due_at)<=now.getTime()?l("Revisão devida","Review due"):r.consecutive_delayed>=2?l("Retenção observada","Retention observed"):l("Praticada","Practised");}
 return <section className="bag"><h2 id="heading">{l("Minha mochila","My bag")}</h2>
 {!known.length?<p>{l("Aprenda suas primeiras expressões para começar.","Learn your first phrases to begin.")}</p>:<>
 <div className="desktop-only bag-metrics">{[[known.length,l("Expressões","Expressions")],[due.length,l("Revisões sugeridas","Suggested reviews")],[practised,l("Com prática registrada","With recorded practice")]].map(([n,label])=><div key={label}><strong>{n}</strong><small>{label}</small></div>)}</div>
 <div className="map-actions bag-actions"><RoundAction icon="reviewagain" label={l("Revisar agora","Review now")} badge={due.length} onClick={()=>begin(adventure.daily_minutes)}/><RoundAction tone="secondary" icon="bolt" label={l("Missão de 5 min","5-minute mission")} onClick={()=>begin(5)}/></div>
 {grammarMemory(history.events).length>0&&<details className="notice"><summary><RuneIcon name="brain"/> {l("Padrões a reforçar","Patterns to practise")}</summary>{grammarMemory(history.events).map(g=><p key={g.kind}>{grammarLabel(g.kind,locale)} · {g.items.length} {l("expressão(ões)","phrase(s)")}{g.recurring?" · "+l("recorrente","recurring"):""}</p>)}</details>}
 <small className="hint">{Object.values(reviewTimingStats(history.events)).some(x=>x.source!=="default")?l("Revisão ajustada ao seu ritmo.","Review adjusted to your pace."):l("Ajustando a revisão conforme você pratica.","Adapting review as you practise.")}</small><button className="secondary" onClick={()=>{player.current.stop();setBlocks(true);}}><RuneIcon name="brain"/> {l("Combinar blocos","Combine chunks")}</button>
 <h3>{l("Biblioteca","Library")} · {known.length}</h3>
 <input type="search" aria-label={l("Buscar expressão","Find a phrase")} placeholder={l("Buscar…","Search…")} value={query} onChange={e=>setQuery(e.target.value)}/>
 {categories.length>1&&<div className="chip-row" role="group" aria-label={l("Categorias","Categories")}><button type="button" className={"chip "+(category==="all"?"on":"")} aria-pressed={category==="all"} onClick={()=>setCategory("all")}>{l("Todas","All")} · {known.length}</button>{categories.map(x=><button type="button" key={x.id} className={"chip "+(category===x.id?"on":"")} aria-pressed={category===x.id} onClick={()=>setCategory(x.id)}>{x.title} · {x.count}</button>)}</div>}
 <div className="desktop-only bag-inventory"><div className="bag-inventory-main"><button className={"chip "+(needsOnly?"on":"")} type="button" aria-pressed={needsOnly} onClick={()=>setNeedsOnly(x=>!x)}>{l("Precisa de reforço","Needs practice")}</button><div className="bag-card-grid">{desktopShown.map(c=><article key={c.id} className={"bag-card"+(chosen?.id===c.id?" selected":"")}><button type="button" className="bag-select" aria-pressed={chosen?.id===c.id} onClick={()=>setSelected(c.id)}><strong lang={variant}>{target(c,variant)}</strong><small>{support(c.meaning,locale)}</small>{state(c.id)!=="ok"&&<span className={"bag-state "+state(c.id)}>{state(c.id)==="due"?l("Revisar","Due"):l("Reforçar","Practise")}</span>}</button><button type="button" className="bag-card-audio" aria-label={l("Ouvir","Listen")+": "+target(c,variant)} disabled={audio==="playing"} onClick={()=>player.current.play(target(c,variant),variant,setAudio)}><RuneIcon name="sound"/></button></article>)}</div>{!desktopShown.length&&<p>{l("Nada encontrado.","Nothing found.")}</p>}</div>{chosen&&<aside className="bag-selected"><small>{categories.find(x=>x.id===phaseOf.get(chosen.id))?.title}</small><h3 lang={variant}>{target(chosen,variant)}</h3><p>{support(chosen.meaning,locale)}</p>{modalities.map(m=><div className="bag-skill" key={m}><RuneIcon name={m==="writing"?"edit":m==="listening"?"sound":m==="speaking"?"mic":"book"}/><div><strong>{labels[m]}</strong><small>{detailStatus(chosen.id,m)}</small></div></div>)}<button onClick={()=>begin(adventure.daily_minutes,chosen.id)}>{l("Revisar expressão","Review phrase")}</button></aside>}</div>
 <div className="mobile-library">{shown.map(c=>{const st=state(c.id);return <details className="bag-item" key={c.id}><summary><span className="bag-text"><strong lang={variant}>{target(c,variant)}</strong><small>{support(c.meaning,locale)}</small></span>{st!=="ok"&&<span className={"bag-state "+st}>{st==="due"?l("Revisar","Due"):l("Reforçar","Practise")}</span>}</summary>
  <div className="bag-detail">{modalities.map(modality=>{const r=memory.get(lessonKey({item_id:c.id,modality}));return <p className="hint" key={modality}>{labels[modality]}: {!r?l("Não avaliada","Not assessed"):r.last_result==="incorrect"?l("Reforçar","Needs practice"):r.consecutive_delayed>=2?l("Retenção observada","Retention observed"):l("Praticada","Practised")}{r&&Date.parse(r.due_at)<=now.getTime()?" · "+l("Revisão devida","Review due"):""}</p>;})}
  <button className="text-button" onClick={()=>begin(adventure.daily_minutes,c.id)}>{l("Revisar expressão","Review phrase")}</button></div>
  <button type="button" className="bag-listen" aria-label={l("Ouvir","Listen")+": "+target(c,variant)} disabled={audio==="playing"} onClick={()=>player.current.play(target(c,variant),variant,setAudio)}><RuneIcon name="sound"/></button></details>;})}
 {!shown.length&&<p className="hint">{l("Nada encontrado.","Nothing found.")}</p>}</div>
 </>}
 {audio==="fallback"&&<p role="status">{l("Áudio indisponível.","Audio unavailable.")}</p>}
</section>;
}
