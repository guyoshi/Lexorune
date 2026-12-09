import {useBackLayer} from "./lib/use-back-history";
import {writingFeedback} from "./lib/writing-feedback";
import {playFeedback,playSfxOnce} from "./lib/sfx";
import {useEffect,useRef,useState} from "react";
import {useConfirmExit} from "./ConfirmExit";
import {RuneMedal} from "./WorldArt";
import {RuneCompanion} from "./RuneCompanion";
import {supabase} from "./lib/supabase";
import type {Adventure} from "./lib/onboarding";
import {PHASE_ID,CONTENT_VERSION,emptySnapshot,validSnapshot,advance,phrase,meaning,supportLanguage,lessonText} from "./lib/practice";
import type {Snapshot,Outcome} from "./lib/practice";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {useAutoPlayback} from "./lib/use-auto-playback";
import {automaticAudioKind} from "./lib/auto-playback";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {phaseContent} from "./lib/phase-content";
export function Practice({adventure,onExit,onMission,onPersonalise}:{adventure:Adventure;onExit:()=>void;onMission?:()=>void;onPersonalise:()=>void}){
 const {t,locale}=useUi(),text=lessonText[supportLanguage(locale)];
 const content=phaseContent(PHASE_ID,CONTENT_VERSION)!;
 const [snapshot,setSnapshot]=useState<Snapshot>(emptySnapshot),[revision,setRevision]=useState(0),[loading,setLoading]=useState(true),[loadFailed,setLoadFailed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[retry,setRetry]=useState(0);
 const [answer,setAnswer]=useState(""),[feedback,setFeedback]=useState<Outcome|null>(null),[audioPlayed,setAudioPlayed]=useState(false),[fallback,setFallback]=useState(false),[voiceLabel,setVoiceLabel]=useState(""),[speaking,setSpeaking]=useState(false);
 const mounted=useRef(true),speech=useRef(createCourseAudioPlayer());
 const receipt=useRef<{id:string;step:string;answer:string}|null>(null);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;speech.current.stop();};},[]);
 useEffect(()=>{let active=true;setLoading(true);setLoadFailed(false);setError("");async function load(){try{
  if(!supabase)throw Error();
  const r=await supabase.from("practice_checkpoints").select("snapshot,revision,content_version").eq("adventure_id",adventure.id).eq("phase_id",content.id).maybeSingle();
  if(r.error)throw r.error;
  if(!active)return;
  if(r.data){if(r.data.content_version!==content.version||!validSnapshot(r.data.snapshot,content.steps))throw Error("incompatible");setSnapshot(r.data.snapshot);setRevision(r.data.revision);}
  else{setSnapshot(emptySnapshot());setRevision(0);}
  setAnswer("");setFeedback(null);setAudioPlayed(false);setFallback(false);
 }catch{if(active){setLoadFailed(true);setError(t("Não conseguimos carregar a prática."));}}finally{if(active)setLoading(false);}}
 void load();return()=>{active=false;};},[adventure.id,retry]);
 useEffect(()=>{receipt.current=null;setAnswer("");setFeedback(null);setAudioPlayed(false);setFallback(false);setVoiceLabel("");setSpeaking(false);speech.current.stop();},[snapshot.cursor]);
 const step=content.steps[snapshot.cursor];
 function play(automatic=false){
  if(!step||speaking||busy)return;
  if(!automatic)cancelAuto();
  setAudioPlayed(false);setFallback(false);setVoiceLabel("");
  speech.current.play(phrase(step.chunk,adventure.target_locale),adventure.target_locale,state=>{
   if(!mounted.current)return;
   setSpeaking(state==="playing");setAudioPlayed(state==="played");setFallback(!automatic&&state==="fallback");
  });
 }
 function useText(){cancelAuto();speech.current.stop();setFallback(true);setSpeaking(false);}
 function pauseAudio(){cancelAuto();speech.current.stop();setSpeaking(false);}
 const cancelAuto=useAutoPlayback(step&&automaticAudioKind(step.kind)?adventure.id+":"+snapshot.cursor:null,!loading&&!loadFailed&&!busy&&!feedback,()=>play(true),()=>{speech.current.stop();setSpeaking(false);});
 async function persist(next:Snapshot){
  if(!supabase||busy)return;
  cancelAuto();speech.current.stop();setSpeaking(false);setBusy(true);setError("");
  try{
   const payload={snapshot:next,revision:revision+1};
   const r=revision===0?await supabase.from("practice_checkpoints").insert({adventure_id:adventure.id,phase_id:content.id,content_version:content.version,...payload}).select("revision").single():await supabase.from("practice_checkpoints").update(payload).eq("adventure_id",adventure.id).eq("phase_id",content.id).eq("revision",revision).select("revision").maybeSingle();
   if(r.error||!r.data)throw Error("save failed or conflict");
   if(mounted.current){setRevision(r.data.revision);setSnapshot(next);}
  }catch{if(mounted.current)setError(t("Não conseguimos salvar. Tente novamente ou recarregue o progresso."));}finally{if(mounted.current)setBusy(false);}
 }
 function record(o:Outcome){void persist(advance(snapshot,o,content.steps));}
 async function check(){
  if(!step||feedback||!answer.trim()||busy||!supabase)return;
  if(!receipt.current||receipt.current.step!==step.id||receipt.current.answer!==answer)receipt.current={id:crypto.randomUUID(),step:step.id,answer};
  const key=receipt.current;
  setBusy(true);setError("");
  try{
   const payload={id:key.id,adventure_id:adventure.id,mission_id:"island.greet.core",content_version:content.version,step_id:step.id,answer};
   let r=await supabase.from("practice_attempts").insert(payload).select("id,adventure_id,mission_id,content_version,step_id,result").single();
   if(r.error?.code==="23505")r=await supabase.from("practice_attempts").select("id,adventure_id,mission_id,content_version,step_id,result").eq("id",key.id).single();
   if(r.error||!r.data||r.data.id!==key.id||r.data.adventure_id!==adventure.id||r.data.mission_id!==payload.mission_id||r.data.content_version!==content.version||r.data.step_id!==step.id||!["correct","incorrect"].includes(r.data.result))throw Error("invalid receipt");
   if(mounted.current){playFeedback(r.data.result as "correct"|"incorrect",key.id,step.kind==="recall"?"production":"recognition");setFeedback({id:step.id,modality:step.kind==="recall"?"writing":step.kind==="listen"&&!fallback?"listening":"reading",result:r.data.result as Outcome["result"],assisted:fallback});}
  }catch{if(mounted.current)setError(t("Não conseguimos salvar. Tente novamente ou recarregue o progresso."));}finally{if(mounted.current)setBusy(false);}
 }
 const leave=()=>{speech.current.stop();onExit();},exit=useConfirmExit(leave);
 useBackLayer(!loading&&!loadFailed&&step?1:0,()=>{if(!busy){if(exit.open)exit.dismiss();else exit.ask();}return false;},50);
 const wasActive=useRef(false);useEffect(()=>{if(loading||loadFailed)return;if(step){wasActive.current=true;}else if(wasActive.current){wasActive.current=false;playSfxOnce("complete","legacy:"+adventure.id+":"+revision);}},[loading,loadFailed,step,revision,adventure.id]);
 if(loading)return <h2 id="heading" role="status">{t("Carregando prática…")}</h2>;
 if(loadFailed)return <><p role="alert">{error}</p><button onClick={()=>setRetry(x=>x+1)}>{t("Recarregar progresso")}</button><button className="secondary" onClick={leave}>{t("Voltar")}</button></>;
 if(!step)return <><div className="completion-art"><RuneMedal/><span className="eyebrow">{t("Primeira descoberta")}</span></div><h2 id="heading">{text.finished}</h2><RuneCompanion mood="encourage"><p>{text.finishNote}</p><p>{text.reviewNote}</p></RuneCompanion><p>{t("Respostas corretas")}: {snapshot.outcomes.filter(o=>o.result==="correct").length}/{snapshot.outcomes.filter(o=>["correct","incorrect"].includes(o.result)).length}</p>{onMission&&<button onClick={onMission}>WhatsLexo</button>}<button className="secondary" onClick={onPersonalise}>{t("Continuar aventura")}</button><button className="text-button" onClick={leave}>{t("Voltar à aventura")}</button></>;
 const target=phrase(step.chunk,adventure.target_locale),translation=meaning(step.chunk,locale,adventure.target_locale);
 return <div className="practice">
 <div className="progress-label"><span>{snapshot.cursor+1}/{content.steps.length}</span><progress max={content.steps.length} value={snapshot.cursor+1}/></div>
 <RuneCompanion><h2 id="heading">{step.kind==="listen"&&fallback?text.read:text[step.kind]}</h2>{step.situation&&<p>{text[step.situation]}</p>}
 {(step.kind==="discover"||step.kind==="repeat")&&<><div className="phrase" lang={adventure.target_locale}>{target}</div><p>{translation}</p><p className="hint">{step.kind==="repeat"?text.repeatNote:[text.noteHello,text.noteMorning,text.noteBye][step.chunk]}</p></>}
 </RuneCompanion>
 {(step.kind==="discover"||step.kind==="repeat"||step.kind==="listen")&&<><button className="secondary icon-action" disabled={speaking||busy} onClick={()=>play()}><RuneIcon name="sound"/>{speaking?t("Reproduzindo…"):t("Ouvir")}</button>{speaking&&<button className="text-button" onClick={pauseAudio}>{locale==="en-GB"?"Stop audio":"Parar áudio"}</button>}{voiceLabel&&<p className="hint">{t("Voz alternativa")}: {voiceLabel}</p>}{fallback&&<p role="status" className="hint">{text.listenUnavailable}</p>}</>}
 {step.kind==="listen"&&fallback&&<p className="phrase" lang={adventure.target_locale}>{target}</p>}
 {step.options&&(step.kind!=="listen"||audioPlayed||fallback)&&<div className="choices">{step.options.map(n=><button key={n} className={"choice "+(answer===String(n)?"selected":"")} aria-pressed={answer===String(n)} disabled={!!feedback||busy} onClick={()=>setAnswer(String(n))}>{step.kind==="listen"?meaning(n,locale,adventure.target_locale):phrase(n,adventure.target_locale)}</button>)}</div>}
 {step.kind==="listen"&&!audioPlayed&&!fallback&&<button className="text-button" onClick={useText}>{t("Usar alternativa em texto")}</button>}
 {step.kind==="recall"&&<input autoComplete="off" autoCapitalize="off" spellCheck={false} lang={adventure.target_locale} aria-label={text.recall} maxLength={100} disabled={!!feedback||busy} value={answer} onChange={e=>setAnswer(e.target.value)}/>}
 {feedback&&<div role="status" className={feedback.result==="incorrect"&&step.kind==="recall"&&writingFeedback(answer,[target],adventure.target_locale)==="note"?"adaptive-feedback note":undefined}><RuneCompanion mood={feedback.result==="correct"?"encourage":"correct"}>{feedback.result==="correct"?text.correct:step.kind==="recall"&&writingFeedback(answer,[target],adventure.target_locale)==="note"?<><span>{locale.startsWith("en")?"Nearly right! Check the spelling.":"Quase certo! Revise a grafia."}</span> <strong lang={adventure.target_locale}>{target}</strong></>:<>{text.incorrect} <strong lang={adventure.target_locale}>{target}</strong></>}</RuneCompanion></div>}
 {step.kind==="discover"?<button disabled={busy} onClick={()=>record({id:step.id,modality:"exposure",result:"observed",assisted:true})}>{t("Continuar")}</button>:step.kind==="repeat"?<><button disabled={busy} onClick={()=>record({id:step.id,modality:"speaking-self-report",result:"self-reported",assisted:true})}>{t("Já pratiquei")}</button><button className="text-button" disabled={busy} onClick={()=>record({id:step.id,modality:"speaking-self-report",result:"skipped",assisted:true})}>{t("Pular fala por agora")}</button></>:feedback?<button disabled={busy} onClick={()=>record(feedback)}>{busy?t("Salvando…"):t("Continuar")}</button>:<button disabled={busy||!answer.trim()||(step.kind==="listen"&&!audioPlayed&&!fallback)} onClick={check}>{t("Verificar")}</button>}
 {error&&<><p role="alert" className="notice">{error}</p><button className="secondary" disabled={busy} onClick={()=>setRetry(x=>x+1)}>{t("Recarregar progresso")}</button></>}
 <button className="text-button icon-action" disabled={busy} onClick={exit.ask}><RuneIcon name="exit"/>{t("Salvar e sair")}</button><small>{t("Prática inicial, não avaliação de domínio.")}</small>{exit.dialog}
 </div>;
}
