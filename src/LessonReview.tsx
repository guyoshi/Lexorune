import {completeDailyReview,sameLocalDay,skipDailyReview} from "./lib/daily-journey";
import {useActiveStudy} from "./lib/use-daily-journey";
import {lessonKey} from "./lib/review";
import {playFeedback,playSfxOnce} from "./lib/sfx";
import {useEffect,useRef,useState} from "react";
import {useConfirmExit} from "./ConfirmExit";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {support,target,gradeActivity} from "./lib/early-island";
import type {CoreChunk,TargetLocale} from "./lib/early-island";
import {lessonBudget,planLessonReview} from "./lib/review";
import type {LessonMinutes,LessonReviewKey} from "./lib/review";
import {stableChoices} from "./lib/adaptive-study";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {RuneCompanion} from "./RuneCompanion";
import {loadLessonHistory,reviewCatalogue as catalogue,reviewVersion as version} from "./lib/lesson-history";
import {createOralCapture,oralAvailable,spokenMatch} from "./lib/oral-review";
export function LessonReview({adventure,minutes,onDone,onExit,only,quick=false,automatic=false}:{adventure:Adventure;minutes:LessonMinutes;onDone:()=>void;onExit:()=>void;only?:string;quick?:boolean;automatic?:boolean}){
 const exit=useConfirmExit(onExit);
 const reviewSoundKey=useRef(crypto.randomUUID()),gradedCount=useRef(0);
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [known,setKnown]=useState<string[]>([]),[queue,setQueue]=useState<LessonReviewKey[]|null>(null),[index,setIndex]=useState(0),[answer,setAnswer]=useState(""),[result,setResult]=useState<"correct"|"incorrect"|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[error,setError]=useState(false),[retry,setRetry]=useState(0),[busy,setBusy]=useState(false);
 const player=useRef(createCourseAudioPlayer()),deadline=useRef(0),lock=useRef(false),attempt=useRef<{id:string;result:"correct"|"incorrect";elapsed_ms:number|null}|null>(null);
 const oral=useRef(createOralCapture()),started=useRef(0),interrupted=useRef(false),[mic,setMic]=useState<"idle"|"recording"|"uncertain"|"unavailable"|"matched">("idle");
 useEffect(()=>{const hide=()=>{if(document.hidden){interrupted.current=true;oral.current.stop();setMic(m=>m==="recording"?"unavailable":m);}};document.addEventListener("visibilitychange",hide);return()=>{document.removeEventListener("visibilitychange",hide);oral.current.stop();};},[]);
 useEffect(()=>{let alive=true;const client=supabase;setQueue(null);setError(false);setIndex(0);setAnswer("");setResult(null);setAudio("idle");attempt.current=null;
 void(async()=>{try{if(!client)throw Error();
 const h=await loadLessonHistory(adventure);
 if(!alive)return;setKnown(h.known);const now=new Date(),exclude=only?undefined:new Set(h.reviewAttempts.filter(e=>sameLocalDay(e.created_at,now)).map(lessonKey));setQueue(planLessonReview(h.known,h.events,now,minutes,h.seeds,oralAvailable(),only,{quick,dueOnly:automatic,exclude}));deadline.current=Date.now()+(quick?300:lessonBudget(minutes).seconds)*1000;started.current=Date.now();interrupted.current=false;
 }catch{if(alive)setError(true);}})();return()=>{alive=false;player.current.stop();};},[adventure.id,variant,minutes,retry,only,quick,automatic]);
 const current=queue?.[index],chunk=current?catalogue.get(current.item_id):undefined;
 useActiveStudy(adventure,!!current&&!busy&&!result);
 useEffect(()=>{if(automatic&&queue&&queue.length===0)onDone();},[automatic,queue]);
 const options=current&&chunk?stableChoices([chunk,...stableChoices(known.filter(id=>id!==chunk.id).map(id=>catalogue.get(id)).filter((c):c is CoreChunk=>!!c),chunk.id+":"+index).slice(0,3)],chunk.id+":"+current.modality+":"+index):[];
 function advance(){player.current.stop();oral.current.stop();setMic("idle");started.current=Date.now();interrupted.current=false;setAudio("idle");setAnswer("");setResult(null);setError(false);attempt.current=null;if(!queue||index+1>=queue.length||Date.now()>=deadline.current){if(gradedCount.current>0){if(!only)completeDailyReview(adventure,gradedCount.current,quick);playSfxOnce("reviewComplete",reviewSoundKey.current);}onDone();}else setIndex(i=>i+1);}
 async function verify(unknown=false,spoken=false){if(!supabase||!current||!chunk||lock.current||result)return;lock.current=true;setBusy(true);setError(false);player.current.stop();
 const adjusted={...chunk,aliasesEn:[...chunk.aliasesEn,target(chunk,variant)],aliasesEs:[...chunk.aliasesEs,target(chunk,variant)]};
 const graded=unknown?"incorrect":spoken?"correct":current.modality==="writing"?gradeActivity({id:chunk.id,kind:"recall",chunk:adjusted,options:[]},variant,answer)==="correct"?"correct":"incorrect":answer===chunk.id?"correct":"incorrect";
 const elapsed=Date.now()-started.current;const record=attempt.current??{id:crypto.randomUUID(),result:graded,elapsed_ms:!interrupted.current&&elapsed>=1000&&elapsed<=120000?elapsed:null};attempt.current=record;
 try{const payload={id:record.id,adventure_id:adventure.id,target_locale:variant,route_version:version,item_id:chunk.id,modality:current.modality,result:record.result,elapsed_ms:record.elapsed_ms};
 let r=await supabase.from("lesson_review_attempts").insert(payload).select("id,result").single();
 if(r.error)r=await supabase.from("lesson_review_attempts").select("id,result").eq("id",record.id).single();
 if(r.error||!r.data||r.data.id!==record.id||r.data.result!==record.result)throw Error();gradedCount.current++;playFeedback(record.result,record.id);setResult(record.result);
 }catch{setError(true);}finally{lock.current=false;setBusy(false);}}
 if(!queue)return <div className="practice"><h2 id="heading">{l("Relembrar","Remember")}</h2>{error?<><p role="alert">{l("Não conseguimos carregar a revisão.","Could not load your review.")}</p><button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:<p role="status">{l("Preparando sua revisão…","Preparing your review…")}</p>}<button className="secondary" onClick={onExit}>{l("Voltar","Back")}</button></div>;
 if(automatic&&queue.length===0)return <p role="status">{l("Preparando a fase…","Preparing the stage…")}</p>;
 if(!current||!chunk)return <div className="practice"><h2 id="heading">{l("Relembrar","Remember")}</h2><RuneCompanion><p>{l("Ainda não há expressões para revisar. Vamos aprender!","No expressions to review yet. Let’s learn!")}</p></RuneCompanion><button onClick={onDone}>{l("Continuar","Continue")}</button></div>;
 const listening=current.modality==="listening",writing=current.modality==="writing",speaking=current.modality==="speaking";
 function capture(){if(!chunk||busy||result||attempt.current)return;setMic("recording");oral.current.start(variant,(state,text)=>{if(state==="unavailable"||!text){setMic("unavailable");return;}const aliases=variant.startsWith("es")?chunk.aliasesEs:chunk.aliasesEn;if(spokenMatch(text,[...aliases,target(chunk,variant)])){setMic("matched");void verify(false,true);}else setMic("uncertain");});}
 return <div className="practice"><h2 id="heading">{l("Relembrar","Remember")}</h2><progress value={index} max={queue.length} aria-label={l("Progresso da revisão","Review progress")}/><p className="hint">{index+1}/{queue.length}</p><RuneCompanion><p>{speaking?l("Diga a expressão em voz alta, sem modelo.","Say the phrase aloud without a model."):writing?l("Como você diria isto?","How would you say this?"):listening?l("Ouça e escolha o significado.","Listen and choose the meaning."):l("Escolha a expressão correta.","Choose the correct expression.")}</p>{!listening&&<p>{support(chunk.context,locale)} · {support(chunk.meaning,locale)}</p>}</RuneCompanion>
 {listening&&!result&&<><button className="secondary" disabled={busy||audio==="playing"} onClick={()=>player.current.play(target(chunk,variant),variant,setAudio)}>{l("Ouvir","Listen")}</button>{audio==="playing"&&<button className="text-button" disabled={busy} onClick={()=>{player.current.stop();setAudio("idle");}}>{l("Parar áudio","Stop audio")}</button>}{audio==="fallback"&&<p role="status">{l("Sem áudio. Pule sem avaliar.","Audio unavailable. Skip without assessment.")}</p>}</>}
 {speaking?(!result?<><p className="hint">{l("O reconhecimento de fala do navegador pode enviar áudio ao seu serviço. Lexorune não grava nem guarda áudio ou transcrição. Isto verifica recuperação da expressão, não pronúncia.","Browser speech recognition may send audio to its service. Lexorune does not record or store audio or transcripts. This checks phrase recall, not pronunciation.")}</p><button disabled={busy||mic==="recording"||!!attempt.current} onClick={capture}>{l("Usar microfone","Use microphone")}</button>{mic==="recording"&&<button className="secondary" onClick={()=>{oral.current.stop();setMic("idle");}}>{l("Cancelar gravação","Cancel recording")}</button>}{(mic==="uncertain"||mic==="unavailable")&&<p role="status">{l("Não conseguimos confirmar o que você disse. Tente novamente ou pule sem avaliação.","We could not confirm what you said. Try again or skip without assessment.")}</p>}</>:null):writing?<input aria-label={l("Sua resposta","Your answer")} lang={variant} autoComplete="off" spellCheck={false} maxLength={120} value={answer} disabled={busy||!!result||!!attempt.current} onChange={e=>setAnswer(e.target.value)}/>:(!listening||audio==="played"||!!result)&&<div className="choices">{options.map(o=><button key={o.id} className={"choice "+(answer===o.id?"selected":"")} aria-pressed={answer===o.id} disabled={busy||!!result||!!attempt.current} onClick={()=>setAnswer(o.id)}>{listening?support(o.meaning,locale):target(o,variant)}</button>)}</div>}
 {result?<><div className={"adaptive-feedback "+result} role="status"><strong>{result==="correct"?speaking?l("Expressão reconhecida!","Phrase recognised!"):l("Correto!","Correct!"):l("Vamos reforçar.","Let’s practise.")}</strong><p lang={variant}>{target(chunk,variant)}</p><p>{support(chunk.meaning,locale)}</p></div><button onClick={advance}>{l("Continuar","Continue")}</button></>:<>{!speaking&&<button disabled={busy||!answer.trim()||listening&&audio!=="played"} onClick={()=>void verify()}>{l("Verificar","Check")}</button>}<button className="secondary" disabled={busy||mic==="recording"||!!attempt.current||listening&&audio!=="played"} onClick={()=>void verify(true)}>{l("Não lembro","I don’t remember")}</button>{error&&attempt.current&&<><p role="alert">{l("Não foi possível salvar. Tente novamente.","Could not save. Try again.")}</p><button disabled={busy} onClick={()=>void verify(false,speaking&&mic==="matched")}>{l("Tentar salvar novamente","Retry saving")}</button></>}<button className="text-button" disabled={busy||!!attempt.current} onClick={advance}>{l("Pular sem avaliar","Skip without assessment")}</button></>}
 <button className="text-button" disabled={busy} onClick={exit.ask}>{l("Salvar e sair","Save and exit")}</button>{automatic&&<button className="text-button" disabled={busy} onClick={()=>{player.current.stop();oral.current.stop();skipDailyReview(adventure);onDone();}}>{l("Pular revisão por hoje","Skip review for today")}</button>}{exit.dialog}</div>;
}
