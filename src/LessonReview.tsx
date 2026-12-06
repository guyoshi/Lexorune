import {useEffect,useRef,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {earlyPhases,studyActivities,support,target,gradeActivity} from "./lib/early-island";
import type {CoreChunk,StudyMode,TargetLocale} from "./lib/early-island";
import {lessonBudget,planLessonReview} from "./lib/review";
import type {LessonEvent,LessonMinutes,LessonReviewKey} from "./lib/review";
import {stableChoices} from "./lib/adaptive-study";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {RuneCompanion} from "./RuneCompanion";
const version="0.1.0";
const catalogue=new Map(earlyPhases.flatMap(p=>p.chunks.map(c=>[c.id,c] as const)));
const activities=new Map(earlyPhases.flatMap(p=>(["practice","transfer","retention"] as const).flatMap(mode=>studyActivities(p,mode).map(a=>[p.id+":"+mode+":"+a.id,a] as const))));
type History={id:string;phase_id:string;mode:StudyMode;step_id:string;result:"correct"|"incorrect"|"ungraded";feedback_note:string|null;created_at:string};
type Page<T>={data:T[]|null;error:unknown};
async function pages<T>(get:(from:number,to:number)=>PromiseLike<Page<T>>):Promise<T[]>{
 const all:T[]=[];for(let from=0;;from+=500){const r=await get(from,from+499);if(r.error||!r.data)throw Error("review history");all.push(...r.data);if(r.data.length<500)return all;}
}
export function LessonReview({adventure,minutes,onDone,onExit}:{adventure:Adventure;minutes:LessonMinutes;onDone:()=>void;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [known,setKnown]=useState<string[]>([]),[queue,setQueue]=useState<LessonReviewKey[]|null>(null),[index,setIndex]=useState(0),[answer,setAnswer]=useState(""),[result,setResult]=useState<"correct"|"incorrect"|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[error,setError]=useState(false),[retry,setRetry]=useState(0),[busy,setBusy]=useState(false);
 const player=useRef(createCourseAudioPlayer()),deadline=useRef(0),lock=useRef(false),attempt=useRef<{id:string;result:"correct"|"incorrect"}|null>(null);
 useEffect(()=>{let alive=true;const client=supabase;setQueue(null);setError(false);setIndex(0);setAnswer("");setResult(null);setAudio("idle");attempt.current=null;
 void(async()=>{try{if(!client)throw Error();
 const [history,attempts]=await Promise.all([
 pages<History>((from,to)=>client.rpc("lexorune_lesson_review_history",{p_adventure_id:adventure.id,p_target_locale:variant,p_route_version:version}).order("created_at").order("id").range(from,to)),
 pages<LessonEvent>((from,to)=>client.from("lesson_review_attempts").select("id,item_id,modality,result,created_at").eq("adventure_id",adventure.id).eq("target_locale",variant).eq("route_version",version).order("created_at").order("id").range(from,to))
 ]);
 const discovered=new Set<string>(),events:LessonEvent[]=[];
 for(const h of history){const a=activities.get(h.phase_id+":"+h.mode+":"+h.step_id);if(!a||!catalogue.has(a.chunk.id)||a.passage)continue;
 if(a.kind==="discover"||a.kind==="repeat"||h.result==="correct")discovered.add(a.chunk.id);
 if(h.result!=="ungraded"&&(a.kind==="recall"||a.kind==="choose"))events.push({id:h.id,item_id:a.chunk.id,modality:a.kind==="recall"?"writing":"recognition",result:h.feedback_note==="spelling"?"incorrect":h.result,created_at:h.created_at});
 // Historical listen receipts may be text fallback; never infer listening ability.
 }
 const ids=[...discovered];
 if(!alive)return;setKnown(ids);setQueue(planLessonReview(ids,[...events,...attempts.filter(x=>discovered.has(x.item_id))],new Date(),minutes));deadline.current=Date.now()+lessonBudget(minutes).seconds*1000;
 }catch{if(alive)setError(true);}})();return()=>{alive=false;player.current.stop();};},[adventure.id,variant,minutes,retry]);
 const current=queue?.[index],chunk=current?catalogue.get(current.item_id):undefined;
 const options=current&&chunk?stableChoices([chunk,...stableChoices(known.filter(id=>id!==chunk.id).map(id=>catalogue.get(id)).filter((c):c is CoreChunk=>!!c),chunk.id+":"+index).slice(0,3)],chunk.id+":"+current.modality+":"+index):[];
 function advance(){player.current.stop();setAudio("idle");setAnswer("");setResult(null);setError(false);attempt.current=null;if(!queue||index+1>=queue.length||Date.now()>=deadline.current)onDone();else setIndex(i=>i+1);}
 async function verify(unknown=false){if(!supabase||!current||!chunk||lock.current||result)return;lock.current=true;setBusy(true);setError(false);player.current.stop();
 const adjusted={...chunk,aliasesEn:[...chunk.aliasesEn,target(chunk,variant)],aliasesEs:[...chunk.aliasesEs,target(chunk,variant)]};
 const graded=unknown?"incorrect":current.modality==="writing"?gradeActivity({id:chunk.id,kind:"recall",chunk:adjusted,options:[]},variant,answer)==="correct"?"correct":"incorrect":answer===chunk.id?"correct":"incorrect";
 const record=attempt.current??{id:crypto.randomUUID(),result:graded};attempt.current=record;
 try{const payload={id:record.id,adventure_id:adventure.id,target_locale:variant,route_version:version,item_id:chunk.id,modality:current.modality,result:record.result};
 let r=await supabase.from("lesson_review_attempts").insert(payload).select("id,result").single();
 if(r.error)r=await supabase.from("lesson_review_attempts").select("id,result").eq("id",record.id).single();
 if(r.error||!r.data||r.data.id!==record.id||r.data.result!==record.result)throw Error();setResult(record.result);
 }catch{setError(true);}finally{lock.current=false;setBusy(false);}}
 if(!queue)return <div className="practice"><h2 id="heading">{l("Relembrar","Remember")}</h2>{error?<><p role="alert">{l("Não conseguimos carregar a revisão.","Could not load your review.")}</p><button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:<p role="status">{l("Preparando sua revisão…","Preparing your review…")}</p>}<button className="secondary" onClick={onExit}>{l("Voltar","Back")}</button></div>;
 if(!current||!chunk)return <div className="practice"><h2 id="heading">{l("Relembrar","Remember")}</h2><RuneCompanion><p>{l("Ainda não há expressões para revisar. Vamos aprender!","No expressions to review yet. Let’s learn!")}</p></RuneCompanion><button onClick={onDone}>{l("Começar aula","Start lesson")}</button></div>;
 const listening=current.modality==="listening",writing=current.modality==="writing";
 return <div className="practice"><h2 id="heading">{l("Relembrar","Remember")}</h2><progress value={index} max={queue.length} aria-label={l("Progresso da revisão","Review progress")}/><p className="hint">{index+1}/{queue.length}</p><RuneCompanion><p>{writing?l("Como você diria isto?","How would you say this?"):listening?l("Ouça e escolha o significado.","Listen and choose the meaning."):l("Escolha a expressão correta.","Choose the correct expression.")}</p>{!listening&&<p>{support(chunk.context,locale)} · {support(chunk.meaning,locale)}</p>}</RuneCompanion>
 {listening&&!result&&<><button className="secondary" disabled={busy||audio==="playing"} onClick={()=>player.current.play(target(chunk,variant),variant,setAudio)}>{l("Ouvir","Listen")}</button>{audio==="playing"&&<button className="text-button" disabled={busy} onClick={()=>{player.current.stop();setAudio("idle");}}>{l("Parar áudio","Stop audio")}</button>}{audio==="fallback"&&<p role="status">{l("Sem áudio. Pule sem avaliar.","Audio unavailable. Skip without assessment.")}</p>}</>}
 {writing?<input aria-label={l("Sua resposta","Your answer")} lang={variant} autoComplete="off" spellCheck={false} maxLength={120} value={answer} disabled={busy||!!result||!!attempt.current} onChange={e=>setAnswer(e.target.value)}/>:(!listening||audio==="played"||!!result)&&<div className="choices">{options.map(o=><button key={o.id} className={"choice "+(answer===o.id?"selected":"")} aria-pressed={answer===o.id} disabled={busy||!!result||!!attempt.current} onClick={()=>setAnswer(o.id)}>{listening?support(o.meaning,locale):target(o,variant)}</button>)}</div>}
 {result?<><div className={"adaptive-feedback "+result} role="status"><strong>{result==="correct"?l("Correto!","Correct!"):l("Vamos reforçar.","Let’s practise.")}</strong><p lang={variant}>{target(chunk,variant)}</p><p>{support(chunk.meaning,locale)}</p></div><button onClick={advance}>{l("Continuar","Continue")}</button></>:<><button disabled={busy||!answer.trim()||listening&&audio!=="played"} onClick={()=>void verify()}>{l("Verificar","Check")}</button><button className="secondary" disabled={busy||!!attempt.current||listening&&audio!=="played"} onClick={()=>void verify(true)}>{l("Não lembro","I don’t remember")}</button>{error&&attempt.current&&<><p role="alert">{l("Não foi possível salvar. Tente novamente.","Could not save. Try again.")}</p><button disabled={busy} onClick={()=>void verify()}>{l("Tentar salvar novamente","Retry saving")}</button></>}<button className="text-button" disabled={busy||!!attempt.current} onClick={advance}>{l("Pular sem avaliar","Skip without assessment")}</button></>}
 <button className="text-button" disabled={busy} onClick={onExit}>{l("Salvar e sair","Save and exit")}</button></div>;
}
