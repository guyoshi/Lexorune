import {useEffect,useRef,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {LessonReview} from "./LessonReview";
import {loadLessonHistory,reviewCatalogue} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {lessonMemory,lessonKey,planLessonReview} from "./lib/review";
import type {LessonMinutes,LessonModality} from "./lib/review";
import {target,support} from "./lib/early-island";
import type {TargetLocale} from "./lib/early-island";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {oralAvailable} from "./lib/oral-review";
export function Review({adventure,onExit}:{adventure:Adventure;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [history,setHistory]=useState<ReviewHistory|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0),[query,setQuery]=useState(""),[session,setSession]=useState<{minutes:LessonMinutes;only?:string}|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle");
 const player=useRef(createCourseAudioPlayer());
 useEffect(()=>{let alive=true;setHistory(null);setError(false);void loadLessonHistory(adventure).then(h=>{if(alive)setHistory(h);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;player.current.stop();};},[adventure.id,variant,retry]);
 function end(){setSession(null);setRetry(x=>x+1);}
 function begin(minutes:LessonMinutes,only?:string){player.current.stop();setSession({minutes,only});}
 if(session)return <LessonReview adventure={adventure} minutes={session.minutes} only={session.only} onDone={end} onExit={end}/>;
 if(!history)return <section><h2 id="heading">{l("Minha mochila","My bag")}</h2>{error?<><p role="alert">{l("Não foi possível carregar sua memória.","Could not load your memory.")}</p><button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:<p role="status">{l("Carregando…","Loading…")}</p>}<button onClick={onExit}>{l("Voltar","Back")}</button></section>;
 const now=new Date(),memory=lessonMemory(history.events,now,history.seeds),due=planLessonReview(history.known,history.events,now,adventure.daily_minutes,history.seeds,oralAvailable());
 const modalities:LessonModality[]=["writing","recognition","listening","speaking"];
 const labels={writing:l("Escrita","Writing"),recognition:l("Reconhecimento","Recognition"),listening:l("Escuta","Listening"),speaking:l("Recuperação oral (não pronúncia)","Spoken recall (not pronunciation)")};
 return <section><h2 id="heading">{l("Minha mochila","My bag")}</h2><p className="hint">{l("Sua memória de aprendizagem é a mesma usada no início das aulas. Indicadores de prática, não certificação.","Your learning memory is the same one used at the start of lessons. Practice indicators, not certification.")}</p>{!history.known.length?<p>{l("Aprenda suas primeiras expressões para começar.","Learn your first phrases to begin.")}</p>:<><button onClick={()=>begin(adventure.daily_minutes)}>{l("Revisar agora","Review now")} · {due.length}</button><button className="secondary" onClick={()=>begin(5)}>{l("Missão de 5 minutos","5-minute mission")}</button><h3>{l("Biblioteca de expressões","Phrase library")} · {history.known.length}</h3><input aria-label={l("Buscar expressão","Find a phrase")} value={query} onChange={e=>setQuery(e.target.value)}/>{history.known.map(id=>reviewCatalogue.get(id)).filter(c=>!!c).filter(c=>(target(c,variant)+" "+support(c.meaning,locale)).toLowerCase().includes(query.toLowerCase())).map(c=><div className="review-item" key={c.id}><strong lang={variant}>{target(c,variant)}</strong><p>{support(c.meaning,locale)}</p><button className="secondary" disabled={audio==="playing"} onClick={()=>player.current.play(target(c,variant),variant,setAudio)}>{l("Ouvir","Listen")}</button>{modalities.map(modality=>{const r=memory.get(lessonKey({item_id:c.id,modality}));return <p className="hint" key={modality}>{labels[modality]}: {!r?l("Não avaliada","Not assessed"):r.last_result==="incorrect"?l("Reforçar","Needs practice"):r.consecutive_delayed>=2?l("Retenção observada","Retention observed"):l("Praticada","Practised")}{r&&Date.parse(r.due_at)<=now.getTime()?" · "+l("Revisão devida","Review due"):""}</p>;})}<button className="text-button" onClick={()=>begin(adventure.daily_minutes,c.id)}>{l("Revisar expressão","Review phrase")}</button></div>)}</>}{audio==="fallback"&&<p role="status">{l("Áudio indisponível.","Audio unavailable.")}</p>}<button className="secondary" onClick={onExit}>{l("Voltar à aventura","Back to adventure")}</button></section>;
}
