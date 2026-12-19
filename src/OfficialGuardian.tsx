import {SilentPause,useSilent} from "./SilentMode";
import {isSilent} from "./lib/silent-mode";
import {RoundAudioButton} from "./RoundAudioButton";
import {WAVE_BARS,channelWaveform,waveformFromBlob,playbackFraction} from "./lib/audio-waveform";
import {createSpeechPlayer} from "./lib/speech";
import {useEffect,useRef,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import type {Bilingual,TargetLocale} from "./lib/study/core";
import {support} from "./lib/study/core";
import {supabase} from "./lib/supabase";
import {useUi} from "./lib/i18n";
import {beginSpeechDucking,coursePlaybackContext} from "./lib/sfx";
import {GuardianIntentSpeech} from "./GuardianIntentSpeech";
import {IslandGuardianCinematic} from "./IslandGuardianCinematic";
import {GuardianVocabulary} from "./GuardianVocabulary";
import {GuardianResults} from "./GuardianResults";
import {PageHeader} from "./PageHeader";
import {ApplicationScene} from "./ApplicationScene";
import {useLearnerName} from "./LearnerVoice";
import {addressLearner} from "./lib/learner-voice";
import type {ComponentProps} from "react";
type Task={ordinal:number;modality:"speaking"|"listening"|"writing"|"reading";scene:ComponentProps<typeof ApplicationScene>["id"];prompt:Bilingual;passage:string|null;options:Bilingual[]};
type Status={state:"ready"|"calibrating"|"adult_only"|"preparation_required"|"unavailable"|"rescued"|"finished"|"task"|"retry"|"recorded";run?:string;task?:Task;results?:{ordinal:number;result:string;modality:string;phase:string}[]};
export function OfficialGuardian({adventure,onExit,onRescue,onReviewPhase,world="island"}:{world?:"island"|"village"|"forest";adventure:Adventure;onExit:()=>void;onRescue:()=>void;onReviewPhase?:(phase:string)=>void}){
 const learner=useLearnerName(),total=world==="island"?13:15;
 const silent=useSilent(adventure);
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [status,setStatus]=useState<Status|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false),[arrival,setArrival]=useState(false),[showResults,setShowResults]=useState(false),[registered,setRegistered]=useState(false),[vocab,setVocab]=useState(false),[won,setWon]=useState<NonNullable<Status["results"]>|null>(null),[answer,setAnswer]=useState(""),[audio,setAudio]=useState<"idle"|"playing"|"played"|"failed">("idle");
 const emptyWave=Array<number>(WAVE_BARS).fill(0),[modelLevels,setModelLevels]=useState<number[]>(emptyWave),[modelProgress,setModelProgress]=useState<number|null>(null);
 const modelTimer=useRef<ReturnType<typeof setInterval>|null>(null);
 const [deviceVoice,setDeviceVoice]=useState<string|null>(null),[rescueScene,setRescueScene]=useState(false);
 const tts=useRef(createSpeechPlayer(12000,true,setDeviceVoice));
 const rescueHandled=useRef(false),cancelPlayback=useRef<(()=>void)|null>(null);
 const live=useRef(false),lock=useRef(false),playId=useRef(0),source=useRef<AudioBufferSourceNode|null>(null),media=useRef<HTMLAudioElement|null>(null),mediaUrl=useRef<string|null>(null),release=useRef<(()=>void)|null>(null);
 async function api(body:Record<string,unknown>|FormData):Promise<Status&{clips?:string[];source?:"stored_audio"|"device_tts";phrases?:string[]}>{if(!supabase)throw Error("offline");const r=await supabase.functions.invoke(world==="forest"?"guardian-forest":world==="village"?"guardian-village":"guardian-official",{body:body instanceof FormData?body:{...body,adventure:adventure.id}});if(r.error||!r.data)throw Error("request");return r.data;}
 function stop(){if(modelTimer.current!==null)clearInterval(modelTimer.current);modelTimer.current=null;if(live.current)setModelProgress(null);playId.current++;const cancel=cancelPlayback.current;cancelPlayback.current=null;cancel?.();tts.current.stop();if(source.current){source.current.onended=null;try{source.current.stop();}catch{}source.current.disconnect();source.current=null;}if(media.current){media.current.onended=null;media.current.onerror=null;media.current.pause();media.current=null;}if(mediaUrl.current)URL.revokeObjectURL(mediaUrl.current);mediaUrl.current=null;release.current?.();release.current=null;}
 function apply(s:Status){if(!live.current)return;if(s.state==="rescued"){stop();if(s.results?.length){setWon(s.results);return;}if(!rescueHandled.current){rescueHandled.current=true;onRescue();}return;}stop();setStatus(s);setRegistered(s.state==="task");setAnswer("");setAudio("idle");setDeviceVoice(null);setModelLevels(emptyWave);}
 useEffect(()=>{let current=true;live.current=true;rescueHandled.current=false;setStatus(null);void api({action:"status"}).then(s=>{if(current)apply(s);}).catch(()=>{if(current&&live.current)setError(true);});return()=>{current=false;live.current=false;stop();};},[adventure.id,variant,world]);
 useEffect(()=>{const hidden=()=>{if(document.hidden){stop();setAudio("idle");}};document.addEventListener("visibilitychange",hidden);return()=>document.removeEventListener("visibilitychange",hidden);},[]);
 async function request(action:string){if(lock.current)return;lock.current=true;setBusy(true);setError(false);try{apply(await api({action,run:status?.run}));}catch{if(live.current)setError(true);}finally{lock.current=false;if(live.current)setBusy(false);}}
 async function play(){if(!status?.task||!status.run||audio==="playing"||busy)return;stop();const id=playId.current,context=coursePlaybackContext();release.current=beginSpeechDucking();setAudio("playing");setModelLevels(emptyWave);setError(false);document.querySelectorAll<HTMLAudioElement>("audio[data-round-local]").forEach(a=>a.pause());
 try{const res=await api({action:"audio",run:status.run,ordinal:status.task.ordinal});if(id!==playId.current||!live.current)return;if(res.source==="device_tts"){
  if(!Array.isArray(res.phrases)||!res.phrases.length||res.phrases.some(p=>typeof p!=="string"||!p.trim()))throw Error("missing stimulus");
  const phrases=res.phrases;
  const next=(i:number)=>{if(id!==playId.current||!live.current)return;tts.current.play(phrases[i],variant,state=>{if(id!==playId.current||!live.current)return;if(state==="played"){if(i+1<phrases.length)next(i+1);else{stop();setAudio("played");}}else if(state==="fallback"){stop();setAudio("failed");}});};
  next(0);return;
 }
 if(!Array.isArray(res.clips)||!res.clips.length)throw Error("missing audio");setDeviceVoice(null);
 for(const clip of res.clips){if(id!==playId.current)return;const bytes=Uint8Array.from(atob(clip),c=>c.charCodeAt(0));
  if(context&&context.state==="running"){const decoded=await context.decodeAudioData(bytes.buffer);if(id!==playId.current)return;setModelLevels(channelWaveform(decoded.getChannelData(0)));await new Promise<void>((resolve,reject)=>{const s=context.createBufferSource();source.current=s;cancelPlayback.current=resolve;s.buffer=decoded;s.connect(context.destination);s.onended=()=>{cancelPlayback.current=null;source.current=null;s.disconnect();resolve();};try{s.start();const start=context.currentTime;if(modelTimer.current!==null)clearInterval(modelTimer.current);modelTimer.current=setInterval(()=>{if(id===playId.current)setModelProgress(playbackFraction(context.currentTime-start,decoded.duration));},90);}catch(e){cancelPlayback.current=null;reject(e);}});}
  else{const blob=new Blob([bytes],{type:"audio/mpeg"});void waveformFromBlob(blob).then(peaks=>{if(id===playId.current&&peaks.length)setModelLevels(peaks);});await new Promise<void>((resolve,reject)=>{const u=URL.createObjectURL(blob),a=new Audio(u);media.current=a;mediaUrl.current=u;cancelPlayback.current=resolve;if(modelTimer.current!==null)clearInterval(modelTimer.current);modelTimer.current=setInterval(()=>{if(id===playId.current)setModelProgress(playbackFraction(a.currentTime,a.duration));},90);a.onended=()=>{cancelPlayback.current=null;URL.revokeObjectURL(u);mediaUrl.current=null;media.current=null;resolve();};a.onerror=()=>{cancelPlayback.current=null;reject(Error("audio"));};void a.play().catch(e=>{cancelPlayback.current=null;reject(e);});});}
 }
 if(id===playId.current){stop();setAudio("played");}
 }catch{if(id===playId.current){stop();setAudio("failed");}}
 }
 async function refresh(run:string){const s=await api({action:"task",run});apply(s);return s;}
 async function textAnswer(value:string|number){if(lock.current||!status?.task||!status.run||status.task.modality==="listening"&&audio!=="played")return;const run=status.run;lock.current=true;setBusy(true);setError(false);try{const s=await api({action:"text",run,ordinal:status.task.ordinal,answer:value});if(s.state==="rescued")apply(s);else await refresh(run);}catch{try{await refresh(run);}catch{if(live.current)setError(true);}}finally{lock.current=false;if(live.current)setBusy(false);}}
 async function speechAnswer(wav:Blob):Promise<"recorded"|"retry">{if(isSilent(adventure)||lock.current||!status?.task||!status.run||audio!=="played")return "retry";const run=status.run,ordinal=status.task.ordinal;lock.current=true;setBusy(true);setError(false);try{const body=new FormData();body.set("action","speech");body.set("adventure",adventure.id);body.set("run",run);body.set("ordinal",String(status.task.ordinal));body.set("request",crypto.randomUUID());body.set("confirm","true");body.set("audio",wav,"answer.wav");const s=await api(body);if(s.state==="retry")return "retry";if(s.state==="rescued"){apply(s);return "recorded";}if(s.state!=="recorded"){apply(s);return "retry";}await refresh(run);return "recorded";}catch{try{const recovered=await refresh(run);if(recovered.state==="rescued"||recovered.state==="finished"||recovered.state==="task"&&recovered.run===run&&!!recovered.task&&recovered.task.ordinal>ordinal)return "recorded";}catch{}if(live.current)setError(true);return "retry";}finally{lock.current=false;if(live.current)setBusy(false);}}
 function finishWin(){setWon(null);if(world!=="island"){setRescueScene(true);return;}if(!rescueHandled.current){rescueHandled.current=true;onRescue();}}
 function finishRescueScene(){setRescueScene(false);if(!rescueHandled.current){rescueHandled.current=true;onRescue();}}
 if(rescueScene)return <IslandGuardianCinematic world={world} variant={variant} kind="rescue" verifiedRescue onDone={finishRescueScene}/>;
 if(vocab)return <section className="practice official-guardian"><GuardianVocabulary variant={variant} onBack={()=>setVocab(false)}/></section>;
 if(won)return <section className="practice official-guardian guardian-win"><h2>{addressLearner(l("Você venceu o Guardião!","You beat the Guardian!"),learner)}</h2><p className="score">{won.filter(x=>x.result==="correct").length}/{total}</p><button type="button" className="secondary" onClick={()=>setVocab(true)}>{l("Ver vocabulário aprendido","See learned vocabulary")}</button><GuardianResults results={won} l={l} onBack={finishWin} backLabel={l("Continuar","Continue")} onReviewPhase={undefined}/></section>;
 if(arrival)return <IslandGuardianCinematic world={world} variant={variant} kind="arrival" officialArrival onDone={()=>{setArrival(false);void request("start");}}/>;
 const t=status?.task;
 return <section className="practice official-guardian"><PageHeader title={world==="forest"?l("Guardião do Relógio","Clock Keeper"):world==="village"?l("Guardião da Vila","Village Keeper"):l("Guardião do Porto","Harbour Guardian")} onBack={onExit} disabled={busy}/><small className="hint">{l("Avaliação beta · o resgate é real, a precisão oral ainda está em teste.","Beta assessment · rescue is real; speech accuracy is still being tested.")}</small>
 {error&&<><p role="alert">{l("Não conseguimos confirmar o estado. Seu progresso permanece salvo.","Could not confirm the state. Your progress remains saved.")}</p><button disabled={busy} className="secondary" onClick={()=>void request(status?.run?"task":"status")}>{l("Retomar","Resume")}</button></>}
 {!status&&!error&&<p role="status">{l("Verificando…","Checking…")}</p>}
 {status?.state==="calibrating"&&<p>{l("A avaliação oral oficial está em calibração. O resgate será liberado após a validação.","The official oral assessment is being calibrated. Rescue will be enabled after validation.")}</p>}
 {status?.state==="adult_only"&&<p>{l("A avaliação online ainda está limitada a adultos.","Online assessment is currently limited to adults.")}</p>}
 {status?.state==="unavailable"&&<p>{l("Avaliação temporariamente indisponível.","Assessment temporarily unavailable.")}</p>}
 {status?.state==="preparation_required"&&<p>{l("Conclua as fases anteriores antes de enfrentar o Guardião.","Complete the earlier stages before facing the Guardian.")}</p>}
 {status?.state==="ready"&&<p>{addressLearner(l("Respire fundo, você está pronto.","Take a deep breath, you are ready."),learner)}</p>}
 {status?.state==="ready"&&<button disabled={busy} onClick={()=>setArrival(true)}>{l("Iniciar desafio","Start challenge")}</button>}
 {status?.state==="finished"&&(showResults?<GuardianResults results={status.results??[]} l={l} onBack={()=>setShowResults(false)} onReviewPhase={onReviewPhase}/>:<><p>{addressLearner(l("Ainda não foi desta vez. Você chegou perto, e dá para tentar de novo.","Not this time. You got close, and you can try again."),learner)}</p><p className="score">{status.results?.filter(x=>x.result==="correct").length??0}/{total}</p><button className="secondary" onClick={()=>setShowResults(true)}>{l("Ver resultados","See results")}</button><button className="secondary" onClick={()=>setVocab(true)}>{l("Ver vocabulário","See vocabulary")}</button><button disabled={busy} onClick={()=>setArrival(true)}>{l("Tentar outra versão","Try another form")}</button></>)}
 {t&&status?.state==="task"&&<><p>{t.ordinal+1}/{total}{registered&&t.ordinal>0&&<span role="status" aria-label={l("Resposta anterior registrada","Previous answer recorded")}> · ●</span>}</p><ApplicationScene id={t.scene}/>{t.passage&&<blockquote lang={variant} style={{whiteSpace:"pre-line"}}>{t.passage}</blockquote>}<p>{support(t.prompt,locale)}</p>
 {t.modality==="listening"&&<><RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):audio==="played"?l("Ouvir novamente","Listen again"):l("Ouvir","Listen")} disabled={busy} onClick={()=>{if(audio==="playing"){stop();setAudio("idle");}else void play();}}/>{deviceVoice&&<small>{l("Voz do navegador","Browser voice")} · {deviceVoice}</small>}{audio==="failed"&&<p role="status">{l("Áudio indisponível. Tente novamente ou retome depois. Sem penalização.","Audio unavailable. Try again or resume later. No penalty.")}</p>}</>}
 {t.modality==="speaking"&&silent&&<SilentPause scope={adventure} onExit={onExit}/>}
 {t.modality==="speaking"&&!silent&&<><GuardianIntentSpeech modelLevels={modelLevels} modelProgress={modelProgress} modelActive={audio==="playing"} locked={audio!=="played"} lead={<RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):audio==="played"?l("Ouvir novamente","Listen again"):l("Ouvir","Listen")} disabled={busy} onClick={()=>{if(audio==="playing"){stop();setAudio("idle");}else void play();}}/>} key={status.run+":"+t.ordinal} variant={variant} form={0} ordinal={t.ordinal} onBefore={stop} onResult={()=>{}} officialSubmit={speechAnswer}/>{audio==="failed"&&<p role="status">{l("Áudio indisponível. Tente novamente ou retome depois. Sem penalização.","Audio unavailable. Try again or resume later. No penalty.")}</p>}</>}
 {t.modality==="listening"&&audio==="played"&&t.options.map((o,i)=><button className="secondary" key={i} disabled={busy} onClick={()=>void textAnswer(i)}>{support(o,locale)}</button>)}
 {(t.modality==="reading"||t.modality==="writing")&&<form onSubmit={e=>{e.preventDefault();void textAnswer(answer);}}><input aria-label={l("Sua resposta","Your answer")} lang={variant} autoComplete="off" maxLength={240} value={answer} disabled={busy} onChange={e=>setAnswer(e.target.value)}/><button disabled={busy||!answer.trim()}>{l("Responder","Answer")}</button></form>}
 <button type="button" className="text-button" disabled={busy} onClick={onExit}>{l("Retomar depois","Resume later")}</button></>}
 {status?.state==="preparation_required"&&<button type="button" disabled={busy} onClick={onExit}>{l("Voltar à aventura","Back to adventure")}</button>}
 </section>;
}
