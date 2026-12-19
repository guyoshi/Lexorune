import {SpeechTranscript} from "./SpeechTranscript";
import {RoundAudioButton} from "./RoundAudioButton";
import {LessonOralBeta} from "./LessonOralBeta";
import {LexoAudioFeedback} from "./LexoAudioFeedback";
import {audioFeedbackKind} from "./lib/audio-feedback";
import {localFirstSpeechRoute} from "./lib/local-first-speech";
import type {LocalFeedback,MeaningFeedback} from "./lib/audio-feedback";
import type {LessonOralBetaTask} from "./lib/lesson-oral-beta";
import {createPronunciationEngine,localPronunciationSupported,pronunciationFeedback} from "./lib/local-pronunciation";
import type {LocalPronunciationResult} from "./lib/local-pronunciation";
import type {VoiceHistorySink,VoiceMode} from "./lib/studio-voice-types";
import {useEffect,useRef,useState} from "react";
import {recordingLimitMs} from "./lib/recording-preference";
import {useHoldRecording} from "./lib/use-hold-recording";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import type {TargetLocale} from "./lib/early-island";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {useAutoPlayback} from "./lib/use-auto-playback";
import {beginSpeechDucking,playSfx} from "./lib/sfx";
import {recordingQuality,acousticFrame,pronunciationTip,recordingAttemptReady} from "./lib/pronunciation-practice";
import {AudioWaveform} from "./AudioWaveform";
import {WAVE_BARS,phraseWaveform,waveformFromBlob,liveWaveLevel,playbackFraction} from "./lib/audio-waveform";
const EMPTY_WAVE=Array<number>(WAVE_BARS).fill(0);
export function PronunciationPractice({phrase,variant,itemId,onBefore,disabled=false,independent=false,assessmentTask=false,lab,onRecordingReady,oralBetaTask}:{phrase:string;variant:TargetLocale;itemId:string;onBefore?:()=>void;disabled?:boolean;independent?:boolean;assessmentTask?:boolean;oralBetaTask?:LessonOralBetaTask;onRecordingReady?:(ready:boolean)=>void;lab?:{strictness:number;threshold:number;references?:readonly string[];onTest?:VoiceHistorySink}}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [state,setState]=useState<"idle"|"permission"|"recording"|"processing"|"ready"|"unavailable">("idle"),[url,setUrl]=useState(""),[quality,setQuality]=useState<ReturnType<typeof recordingQuality>>("unknown"),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle");
 const [recordedMs,setRecordedMs]=useState(0);
 const recordingReadyCallback=useRef(onRecordingReady);recordingReadyCallback.current=onRecordingReady;
 useEffect(()=>{recordingReadyCallback.current?.(recordingAttemptReady(state,!!url,recordedMs,quality));},[state,url,recordedMs,quality]);
 const [ownPlaying,setOwnPlaying]=useState(false),[playError,setPlayError]=useState(false),[revealed,setRevealed]=useState(false);
 const [modelProgress,setModelProgress]=useState<number|null>(null),[modelPeaks,setModelPeaks]=useState<number[]|null>(null);
 const [ownLevels,setOwnLevels]=useState<number[]>(EMPTY_WAVE),[ownPeaks,setOwnPeaks]=useState<number[]>([]),[ownProgress,setOwnProgress]=useState<number|null>(null);
 const liveWave=useRef<number[]>(EMPTY_WAVE);
 const waveHooks={onProgress:setModelProgress,onWaveform:setModelPeaks};
 const modelBars=modelPeaks??phraseWaveform(phrase),ownBars=state==="recording"||!ownPeaks.length?ownLevels:ownPeaks;
 const [modelPractice,setModelPractice]=useState(false),[assessment,setAssessment]=useState<"idle"|"loading"|"scoring"|"ready"|"unavailable"|"reference"|"quiet">("idle"),[assessmentProgress,setAssessmentProgress]=useState<number|undefined>(),[report,setReport]=useState<LocalPronunciationResult|null>(null);
 
 const feedback=report?pronunciationFeedback(report,phrase,lab?.threshold):null;
 const [meaning,setMeaning]=useState<MeaningFeedback|null>(null),[transcriptRequested,setTranscriptRequested]=useState(false);
 const [softFeedback,setSoftFeedback]=useState(()=>Array.from(itemId).reduce((n,c)=>n+c.charCodeAt(0),0)%2===0);
 const focus=feedback?.focus??null;
 const [comparisons,setComparisons]=useState<{phrase:string;rigor:number;result:LocalPronunciationResult;ms:number}[]>([]),[comparing,setComparing]=useState(false),[compareError,setCompareError]=useState(false),[alternative,setAlternative]=useState(""),[scoredRigor,setScoredRigor]=useState<number|null>(null);
 const modelVisible=!independent||revealed,canAssess=(!independent||modelPractice)&&localPronunciationSupported();
 const [elapsed,setElapsed]=useState<number|null>(null),[assessmentError,setAssessmentError]=useState("");
 const engine=useRef<ReturnType<typeof createPronunciationEngine>|null>(null);
 if(!engine.current)engine.current=createPronunciationEngine();
 const permissionPending=useRef(false),captured=useRef<Blob|null>(null),assessmentAbort=useRef<AbortController|null>(null),recordingId=useRef("");
 function logTest(id:string,reference:string,rigor:number,mode:VoiceMode,status:string,result:LocalPronunciationResult|null,ms:number){
  if(!lab?.onTest||!id)return;
  lab.onTest({id:crypto.randomUUID(),recording_id:id,variant,reference,rigor,threshold:lab.threshold,mode,status,result,elapsed_ms:Math.min(300000,Math.max(0,Math.round(ms)))});
 }
 function cancelAssessment(){assessmentAbort.current?.abort();assessmentAbort.current=null;captured.current=null;setAssessment("idle");setAssessmentError("");setAssessmentProgress(undefined);setReport(null);setComparisons([]);setComparing(false);setCompareError(false);setScoredRigor(null);}
 async function assess(blob:Blob|null=captured.current,recordQuality=quality,mode:VoiceMode="retry"){
  if(!blob||!canAssess||assessmentAbort.current||disabled||recordQuality==="quiet"||recordQuality==="clipped")return;
  cancelAuto();player.current.stop();setAudio("idle");stopPlayback();const controller=new AbortController();assessmentAbort.current=controller;setReport(null);setAssessment("loading");setAssessmentProgress(undefined);setElapsed(null);setAssessmentError("");const started=performance.now();
  const id=recordingId.current,rigor=lab?.strictness??.3;
  try{const result=await engine.current!.assess(blob,phrase,variant,controller.signal,(status,progress)=>{if(!controller.signal.aborted){setAssessment(status);setAssessmentProgress(progress);}},rigor);if(!controller.signal.aborted){logTest(id,phrase,rigor,mode,"ready",result,performance.now()-started);setReport(result);setScoredRigor(lab?.strictness??.3);setElapsed(performance.now()-started);setAssessment("ready");}}
  catch(e){if(!controller.signal.aborted){const code=e instanceof Error?e.message:"unavailable";const safe=["recording","assets","runtime","scoring","result","timeout","quiet","reference"].includes(code)?code:"unavailable";logTest(id,phrase,rigor,mode,safe,null,performance.now()-started);setAssessmentError(safe);setAssessment(code==="reference"?"reference":code==="quiet"?"quiet":"unavailable");}else logTest(id,phrase,rigor,mode,"cancelled",null,performance.now()-started);}
  finally{if(assessmentAbort.current===controller)assessmentAbort.current=null;}
 }
 // Studio only: bounded serial runs on the same captured recording; never persist or upload it.
 async function compare(mode:"rigor"|"reference"){
  const blob=captured.current;
  if(!lab||!blob||!report||disabled||assessmentAbort.current||state!=="ready")return;
  const alt=lab.references?.includes(alternative)&&alternative!==phrase?alternative:null;
  if(mode==="reference"&&!alt)return;
  const jobs=mode==="rigor"?[.3,.5,.7,.9].map(rigor=>({phrase,rigor})):[{phrase,rigor:lab.strictness},{phrase:alt!,rigor:lab.strictness}];
  cancelAuto();player.current.stop();stopPlayback();setAudio("idle");
  const controller=new AbortController();assessmentAbort.current=controller;setComparisons([]);setComparing(true);setCompareError(false);
  const id=recordingId.current;
  try{for(const job of jobs){
   if(controller.signal.aborted)break;
   const start=performance.now();
   try{const result=await engine.current!.assess(blob,job.phrase,variant,controller.signal,()=>{},job.rigor);
    if(!controller.signal.aborted){logTest(id,job.phrase,job.rigor,mode,"ready",result,performance.now()-start);setComparisons(prev=>[...prev,{...job,result,ms:performance.now()-start}]);}
   }catch(e){const code=e instanceof Error?e.message:"unavailable";logTest(id,job.phrase,job.rigor,mode,controller.signal.aborted?"cancelled":["recording","assets","runtime","scoring","result","timeout","quiet","reference"].includes(code)?code:"unavailable",null,performance.now()-start);throw e;}
  }}catch{if(!controller.signal.aborted)setCompareError(true);}
  finally{if(assessmentAbort.current===controller){assessmentAbort.current=null;setComparing(false);}}
 }
 const player=useRef(createCourseAudioPlayer()),rec=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),ctx=useRef<AudioContext|null>(null),tick=useRef<ReturnType<typeof setInterval>|null>(null),limit=useRef<ReturnType<typeof setTimeout>|null>(null),release=useRef<(()=>void)|null>(null),playRelease=useRef<(()=>void)|null>(null),objectUrl=useRef(""),epoch=useRef(0),element=useRef<HTMLAudioElement|null>(null),ownSeconds=useRef(0);
 function stopPlayback(){element.current?.pause();playRelease.current?.();playRelease.current=null;setOwnPlaying(false);setOwnProgress(null);}
 function clearCapture(){if(tick.current!==null)clearInterval(tick.current);tick.current=null;if(limit.current!==null)clearTimeout(limit.current);limit.current=null;stream.current?.getTracks().forEach(x=>x.stop());stream.current=null;const c=ctx.current;ctx.current=null;if(c)void c.close().catch(()=>{});release.current?.();release.current=null;}
 function discard(){cancelAssessment();setMeaning(null);setTranscriptRequested(false);permissionPending.current=false;epoch.current++;const r=rec.current;rec.current=null;if(r&&r.state!=="inactive")engine.current?.dispose();if(r&&r.state!=="inactive"){r.onstop=null;r.ondataavailable=null;r.onerror=null;try{r.stop();}catch{}}clearCapture();player.current.stop();stopPlayback();liveWave.current=EMPTY_WAVE;setOwnLevels(EMPTY_WAVE);setOwnPeaks([]);setOwnProgress(null);ownSeconds.current=0;setModelProgress(null);if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);objectUrl.current="";}
 useEffect(()=>{setModelPractice(false);setRevealed(false);setModelPeaks(null);setModelProgress(null);liveWave.current=EMPTY_WAVE;setOwnLevels(EMPTY_WAVE);setOwnPeaks([]);setOwnProgress(null);const hidden=()=>{if(document.hidden){discard();engine.current?.dispose();setUrl("");setState("idle");setAudio("idle");}};document.addEventListener("visibilitychange",hidden);return()=>{document.removeEventListener("visibilitychange",hidden);discard();engine.current?.dispose();};},[phrase,variant]);
 function stop(){const r=rec.current;if(r&&r.state==="recording")try{setState("processing");r.stop();clearCapture();}catch{discard();setState("unavailable");}}
 async function record(){if(disabled||permissionPending.current||rec.current?.state==="recording"||state==="permission"||state==="recording"||state==="processing")return;setSoftFeedback(x=>!x);cancelAuto();onBefore?.();discard();setUrl("");setAudio("idle");setQuality("unknown");setPlayError(false);const token=epoch.current;recordingId.current=lab?.onTest?crypto.randomUUID():"";permissionPending.current=true;setState("permission");
 try{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined")throw Error("unsupported");const media=await navigator.mediaDevices.getUserMedia({audio:true});if(token!==epoch.current||document.hidden||!permissionPending.current){media.getTracks().forEach(x=>x.stop());return;}permissionPending.current=false;stream.current=media;release.current=beginSpeechDucking();
 const startedRecordingAt=performance.now();
 const r=new MediaRecorder(media),parts:Blob[]=[],frames:{rms:number;clipped:number}[]=[];rec.current=r;
 try{const c=new AudioContext(),source=c.createMediaStreamSource(media),analyser=c.createAnalyser();ctx.current=c;analyser.fftSize=1024;source.connect(analyser);const buffer=new Float32Array(analyser.fftSize);void c.resume().catch(()=>{});tick.current=setInterval(()=>{if(token!==epoch.current)return;analyser.getFloatTimeDomainData(buffer);const frame=acousticFrame(buffer);frames.push(frame);liveWave.current=[...liveWave.current.slice(1),liveWaveLevel(frame.rms)];setOwnLevels(liveWave.current);},120);}catch{/* Recording remains available without acoustic diagnostics. */}
 r.ondataavailable=e=>{if(token===epoch.current&&e.data.size)parts.push(e.data);};
 r.onerror=()=>{if(token!==epoch.current)return;logTest(recordingId.current,phrase,lab?.strictness??.3,"recording","recording",null,0);discard();setState("unavailable");};
 r.onstop=()=>{if(token!==epoch.current)return;rec.current=null;clearCapture();const blob=new Blob(parts,{type:r.mimeType||parts[0]?.type});if(!blob.size){engine.current?.dispose();logTest(recordingId.current,phrase,lab?.strictness??.3,"recording","recording",null,0);setState("unavailable");return;}captured.current=blob;objectUrl.current=URL.createObjectURL(blob);setUrl(objectUrl.current);const q=recordingQuality(frames),ms=performance.now()-startedRecordingAt;ownSeconds.current=ms/1000;setRecordedMs(ms);setQuality(q);setState("ready");setOwnPeaks([]);void waveformFromBlob(blob).then(peaks=>{if(token===epoch.current&&peaks.length)setOwnPeaks(peaks);});if(independent&&!assessmentTask)setRevealed(true);if(canAssess&&q!=="quiet"&&q!=="clipped")void assess(blob,q,"recording");else engine.current?.dispose();if(lab?.onTest&&(!canAssess||q==="quiet"||q==="clipped"))logTest(recordingId.current,phrase,lab.strictness,"recording",q==="quiet"||q==="clipped"?q:"unavailable",null,0);};
 r.start(250);limit.current=setTimeout(stop,recordingLimitMs(phrase));setState("recording");if(canAssess)void engine.current?.warm(variant);
 }catch{if(token===epoch.current){logTest(recordingId.current,phrase,lab?.strictness??.3,"recording","recording",null,0);discard();setState("unavailable");}}}
 function listenModel(){if(!modelVisible)return;cancelAuto();if(audio==="playing"){player.current.stop();setAudio("idle");return;}onBefore?.();stopPlayback();setPlayError(false);player.current.play(phrase,variant,setAudio,1,undefined,waveHooks);}
 function listenOwn(){cancelAuto();const el=element.current;if(!el)return;if(!el.paused){el.pause();return;}onBefore?.();player.current.stop();setAudio("idle");setPlayError(false);void el.play().catch(()=>{setOwnPlaying(false);setOwnProgress(null);setPlayError(true);});}
 useEffect(()=>{if(!ownPlaying){setOwnProgress(null);return;}setOwnProgress(0);const timer=setInterval(()=>{const el=element.current;if(!el)return;const fraction=playbackFraction(el.currentTime,el.duration,ownSeconds.current);if(fraction!==null)setOwnProgress(fraction);},90);return()=>clearInterval(timer);},[ownPlaying]);
 useEffect(()=>{if(disabled){discard();engine.current?.dispose();setUrl("");setState("idle");setAudio("idle");}},[disabled]);
 const locked=state==="permission"||state==="recording"||state==="processing";
 const hold=useHoldRecording(()=>void record(),()=>{if(rec.current?.state==="recording")stop();else if(permissionPending.current){discard();setState("idle");}},state==="permission"||state==="recording",disabled||state==="processing",()=>{discard();setUrl("");setState("idle");setAudio("idle");});
 const cancelAuto=useAutoPlayback(independent?null:variant+":"+itemId+":"+phrase,!disabled&&!locked&&!independent,()=>{onBefore?.();stopPlayback();player.current.play(phrase,variant,state=>setAudio(state==="fallback"?"idle":state),1,undefined,waveHooks);},()=>{player.current.stop();setAudio(state=>state==="playing"?"idle":state);});
 const localKind:LocalFeedback=assessment==="ready"&&feedback?feedback.kind:assessment==="loading"||assessment==="scoring"?"pending":assessment==="unavailable"&&assessmentError==="recording"?"recording":url&&!independent&&!localPronunciationSupported()?"unavailable":assessment==="ready"?"idle":assessment;
 const speechRoute=localFirstSpeechRoute({localAvailable:canAssess&&!assessmentTask,localKind,quality,requested:transcriptRequested});
 const oralBetaActive=!!(!lab&&state==="ready"&&url&&captured.current&&speechRoute==="remote");
 // Latch the cloud path for this recording so a late local result cannot remount it.
 useEffect(()=>{if(oralBetaActive&&!transcriptRequested)setTranscriptRequested(true);},[oralBetaActive,transcriptRequested]);
 const resultKind=audioFeedbackKind(localKind,oralBetaActive&&!assessmentTask?meaning:undefined);
 useEffect(()=>{if(!lab&&resultKind==="no-signal")playSfx("correctAlt");},[resultKind,url,!!lab]);
 const localRetry=(!oralBetaActive||meaning?.kind==="idle")||!!lab;
 const modelLabel=audio==="playing"?l("Pausar modelo","Pause model"):l("Ouvir modelo","Listen to model"),recordLabel=state==="recording"?l("Solte para parar","Release to stop"):state==="permission"?l("Solte para cancelar","Release to cancel"):url?l("Segure para gravar novamente","Hold to record again"):l("Segure para gravar minha voz","Hold to record my voice"),ownLabel=ownPlaying?l("Pausar gravação","Pause recording"):l("Ouvir minha gravação","Listen to my recording"),deleteLabel=l("Apagar gravação","Delete recording");
 return <section className="notice pronunciation-practice" aria-label={l("Praticar pronúncia","Practise pronunciation")}>
 <div className="pronunciation-heading"><strong>{independent?l("Sua vez de falar","Your turn to speak"):l("Pronúncia","Pronunciation")}</strong><span className="tip-pair">{modelVisible&&pronunciationTip(itemId,variant,locale)&&<Tip kind="note" key={variant+":"+itemId}>{pronunciationTip(itemId,variant,locale)}</Tip>}<Tip>{l("Avaliação de pronúncia em desenvolvimento (beta).","Pronunciation assessment is in development (beta).")}</Tip></span></div>
 <div className="pronunciation-rows" role="group" aria-label={l("Controles de áudio","Audio controls")}>
 <div className="pronunciation-row pronunciation-row-model">
 {modelVisible?<RoundAudioButton kind="play" label={modelLabel} active={audio==="playing"} disabled={disabled||locked} onClick={listenModel}/>:<span className="record-slot record-slot-model" aria-hidden="true"/>}
 <AudioWaveform levels={modelVisible?modelBars:EMPTY_WAVE} progress={audio==="playing"?modelProgress:null} active={audio==="playing"}/>
 </div>
 <div className="pronunciation-row pronunciation-row-own">
 {url?<RoundAudioButton kind="play" label={ownLabel} active={ownPlaying} disabled={disabled||locked} onClick={listenOwn}/>:<span className="record-slot record-slot-own" aria-hidden="true"/>}
 <AudioWaveform levels={ownBars} progress={ownPlaying?ownProgress:null} active={state==="recording"}/>
 {url?<button type="button" className="secondary pronunciation-button pronunciation-delete" disabled={disabled} aria-label={deleteLabel} title={deleteLabel} onClick={()=>{discard();setUrl("");setState("idle");setAudio("idle");setPlayError(false);}}><RuneIcon name="trash"/></button>:<span className="record-slot record-slot-delete" aria-hidden="true"/>}
 <RoundAudioButton kind="record" label={recordLabel} active={state==="recording"} pending={state==="permission"} disabled={disabled||state==="processing"} {...hold}/>
 </div>
 </div><span className="lexo-voice-sr-only" role="status">{state==="recording"?l("Gravando","Recording"):state==="permission"?l("Aguardando microfone","Waiting for microphone"):""}</span>
 {independent&&!assessmentTask&&!revealed&&!locked&&<button className="text-button" type="button" onClick={()=>setRevealed(true)}>{l("Não posso gravar agora · ver exemplo","I cannot record now · see example")}</button>}
 {independent&&revealed&&<p className="phrase" lang={variant}>{phrase}</p>}
 {independent&&revealed&&!modelPractice&&localPronunciationSupported()&&<button type="button" className="secondary text-button" disabled={disabled||locked} onClick={()=>{discard();setUrl("");setState("idle");setAudio("idle");setQuality("unknown");setModelPractice(true);}}>{l("Praticar a pronúncia do modelo","Practise pronunciation of the model")}</button>}
 {independent&&modelPractice&&<p className="hint">{l("Agora repita exatamente o modelo para receber uma sugestão de pronúncia.","Now repeat the exact model to receive a pronunciation suggestion.")}</p>}
 
 {canAssess&&url&&<div className="pronunciation-assessment">{localRetry&&(assessment==="idle"||assessment==="unavailable"||assessment==="reference")&&<button type="button" className="secondary text-button" disabled={disabled||locked||quality==="quiet"||quality==="clipped"} onClick={()=>{engine.current?.dispose();void assess();}}>{l("Tentar avaliar novamente","Retry assessment")}</button>}
 {(assessment==="loading"||assessment==="scoring")&&(!oralBetaActive||meaning?.kind==="idle"||meaning?.kind==="pending"||meaning===null)&&<><div className="pronunciation-loading" role="status"><span className="pronunciation-spinner" aria-hidden="true"/><div><strong>{assessment==="loading"?l("Carregando…","Loading…"):l("Analisando sua voz…","Analysing your voice…")}</strong>{assessment==="loading"&&assessmentProgress!==undefined&&<><progress max={100} value={assessmentProgress} aria-label={l("Progresso do carregamento","Loading progress")}/><small>{assessmentProgress}%</small></>}</div></div><button className="text-button" type="button" onClick={()=>{assessmentAbort.current?.abort();assessmentAbort.current=null;engine.current?.dispose();setAssessment("idle");setAssessmentProgress(undefined);}}>{l("Cancelar","Cancel")}</button></>}
 {lab&&assessment==="unavailable"&&assessmentError&&<div className="studio-card"><small>{l("Código do diagnóstico local","Local diagnostic code")}: {assessmentError}</small><small>{l("A gravação foi preservada. Tentar novamente reinicia o motor sem apagar seu áudio.","The recording is retained. Retry restarts the engine without deleting your audio.")}</small></div>}
 {lab&&assessment==="ready"&&report&&<div className="studio-card"><strong>{l("Diagnóstico técnico local","Local technical diagnostics")}</strong><small>{l("Tempo total","Total time")}: {elapsed===null?"—":(elapsed/1000).toFixed(2)+" s"} · {l("Probabilidade bruta","Raw probability")}: {report.prob.toFixed(3)}</small>{report.words.map((w,i)=><div className="studio-word" key={i}><span>{w.text}</span><progress max={1} value={w.prob}/><small>{w.prob.toFixed(3)}{w.omitted?" · "+l("Omitida","Omitted"):w.prob<lab.threshold?" · "+l("Abaixo do limiar","Below threshold"):""}</small></div>)}{report.warnings.length>0&&<small>{report.warnings.join(", ")}</small>}
 <small>{l("Rigor desta avaliação","Strictness of this assessment")}: {scoredRigor?.toFixed(2)??"—"} · {l("Limiar atual","Current threshold")}: {lab.threshold.toFixed(2)}</small>
 <details><summary>{l("Presença e sons individuais","Presence and individual sounds")}</summary><p className="hint">{l("Evidência do alinhamento à referência, não transcrição. Os sons são hipóteses do motor; não constituem correções fonéticas validadas.","Evidence from reference alignment, not a transcript. Sounds are engine hypotheses, not validated phonetic corrections.")}</p>
 {report.words.map((w,i)=><div className="studio-card" key={i}><strong>{w.text}</strong><small>{l("Presença","Presence")}: {w.presentProb?.toFixed(3)??"—"} · {l("Sons","Sounds")}: {w.soundsProb?.toFixed(3)??"—"}{w.start!==undefined&&w.end!==undefined?" · "+w.start.toFixed(2)+"–"+w.end.toFixed(2)+" s":""}</small>{w.phones?.map((q,j)=><div className="studio-word" key={j}><span>{q.ipa}</span><progress max={1} value={q.prob}/><small>{q.prob.toFixed(3)}{q.start!==undefined&&q.end!==undefined?" · "+q.start.toFixed(2)+"–"+q.end.toFixed(2)+" s":""}</small></div>)??<small>{l("Sons não retornados nesta avaliação.","No sounds returned for this assessment.")}</small>}</div>)}</details>
 <details><summary>{l("Comparar a mesma gravação","Compare the same recording")}</summary>
 <p className="hint">{l("Compare rigores ou duas referências. Os valores não indicam o que foi dito de forma independente.","Compare strictness values or two references. Values do not independently identify what was said.")}</p>
 <button type="button" className="secondary" disabled={disabled||locked||comparing} onClick={()=>void compare("rigor")}>{l("Comparar rigores 0,30 / 0,50 / 0,70 / 0,90","Compare strictness 0.30 / 0.50 / 0.70 / 0.90")}</button>
 <label>{l("Outra referência","Another reference")}<select value={alternative} disabled={comparing} onChange={e=>setAlternative(e.target.value)}><option value="">{l("Escolher","Choose")}</option>{lab.references?.filter(x=>x!==phrase).map(x=><option key={x} value={x}>{x}</option>)}</select></label>
 <button type="button" className="secondary" disabled={disabled||locked||comparing||!alternative||alternative===phrase} onClick={()=>void compare("reference")}>{l("Comparar referências","Compare references")}</button>
 {comparing&&<><p role="status">{l("Comparando localmente…","Comparing locally…")}</p><button type="button" className="text-button" onClick={()=>{assessmentAbort.current?.abort();assessmentAbort.current=null;setComparing(false);}}>{l("Cancelar comparação","Cancel comparison")}</button></>}
 {compareError&&<p role="status">{l("Comparação interrompida. A gravação permanece disponível.","Comparison interrupted. Recording remains available.")}</p>}
 {comparisons.map((x,i)=><div className="studio-card" key={i}><strong>{x.phrase} · {x.rigor.toFixed(2)}</strong><small>{l("Geral","Overall")}: {x.result.prob.toFixed(3)} · {(x.ms/1000).toFixed(2)} s</small>{x.result.words.map((w,j)=><small key={j}>{w.text}: {w.prob.toFixed(3)}{w.omitted?" · "+l("Omitida","Omitted"):""}{w.presentProb!==undefined?" · "+l("Presença","Presence")+" "+w.presentProb.toFixed(3):""}</small>)}</div>)}
 </details></div>}
 </div>}
 {oralBetaActive&&captured.current&&<LessonOralBeta key={"recognition:"+url} recording={captured.current} task={assessmentTask?undefined:oralBetaTask} expected={assessmentTask?undefined:phrase} variant={variant} disabled={disabled} onState={setMeaning} onBefore={()=>{cancelAuto();player.current.stop();stopPlayback();setAudio("idle");}}/>}
 {resultKind&&(resultKind==="understood"||quality!=="quiet"&&quality!=="clipped")&&<LexoAudioFeedback key={"feedback:"+url+":"+resultKind} kind={resultKind==="understood"||resultKind==="no-signal"?"correct":resultKind==="practice"||resultKind==="natural-variation"||resultKind==="coverage"||resultKind==="meaning-different"?"note":"unassessed"} temporary={!lab&&(resultKind==="no-signal"||resultKind==="understood"&&!(feedback&&["practice","natural-variation","coverage"].includes(feedback.kind)))}>
 {resultKind==="understood"?(meaning?.reason==="transcript_match"?l("Muito bem! Reconheci a frase.","Well done! I recognised the phrase."):l("Muito bem! Você foi compreendido.","Well done! You were understood.")):resultKind==="no-signal"?(softFeedback?l("Boa prática!","Good practice!"):l("Muito bem!","Well done!")):resultKind==="practice"&&focus!==null&&report?<>{l("Quase lá! Pratique: ","Nearly there! Practise: ")}<strong className="pronunciation-focus" lang={variant}>{report.words[focus].text}</strong></>:resultKind==="natural-variation"?l("Ouça e compare o ritmo.","Listen and compare the rhythm."):resultKind==="coverage"?l("Repita a frase completa.","Repeat the whole phrase."):resultKind==="quiet"?l("A gravação ficou baixa. Tente novamente.","The recording was quiet. Try again."):resultKind==="recording"?l("Grave novamente, falando por pelo menos um segundo.","Record again, speaking for at least one second."):resultKind==="meaning-different"?l("O sentido parece diferente. Compare com o exemplo.","The meaning seems different. Compare with the example."):resultKind==="pronunciation-only"?l("A pronúncia soou bem, mas não consegui confirmar o sentido.","Your pronunciation sounded good, but I couldn't confirm the meaning."):resultKind==="meaning-uncertain"?l("Não consegui confirmar sua fala. Isso não significa que você errou.","I couldn't confirm your speech. That doesn't mean you were wrong."):resultKind==="meaning-unavailable"&&(meaning?.reason==="daily_limit"||meaning?.reason==="global_limit")?l("Limite de verificações atingido por hoje.","Check limit reached for today."):l("Não consegui avaliar o áudio agora. Você pode tentar novamente.","I couldn't assess the audio right now. You can try again.")}
 {resultKind==="understood"&&feedback?.kind==="practice"&&focus!==null&&report&&<p>{l("Para melhorar a pronúncia, pratique: ","To improve your pronunciation, practise: ")}<strong lang={variant}>{report.words[focus].text}</strong></p>}
 {resultKind==="understood"&&feedback?.kind==="natural-variation"&&<p>{l("Ouça e compare o ritmo.","Listen and compare the rhythm.")}</p>}
 </LexoAudioFeedback>}
 {url&&state==="ready"&&<SpeechTranscript key={"transcript:"+url} pending={oralBetaActive&&(meaning===null||meaning.kind==="pending")} text={meaning?.text} variant={variant} localOnly={!oralBetaActive||meaning?.kind==="idle"} onRequest={!lab&&!oralBetaActive&&!disabled?()=>setTranscriptRequested(true):undefined}/> }
 {state==="recording"&&<p className="pronunciation-recording" role="status"><span aria-hidden="true"/> {l("Gravando…","Recording…")}</p>}
 {url&&<audio ref={element} preload="metadata" src={url} onPlay={()=>{onBefore?.();player.current.stop();setAudio("idle");setOwnPlaying(true);playRelease.current?.();playRelease.current=beginSpeechDucking();}} onPause={()=>{setOwnPlaying(false);setOwnProgress(null);playRelease.current?.();playRelease.current=null;}} onEnded={()=>{setOwnPlaying(false);setOwnProgress(null);playRelease.current?.();playRelease.current=null;}} onError={()=>{setOwnPlaying(false);setOwnProgress(null);setPlayError(true);playRelease.current?.();playRelease.current=null;}}/>}
 {url&&resultKind!=="understood"&&(quality==="quiet"||quality==="clipped")&&<LexoAudioFeedback kind="unassessed">{quality==="quiet"?l("Áudio baixo. Aproxime o microfone.","Quiet recording. Move closer to the microphone."):l("Áudio distorcido. Afaste o microfone.","Distorted recording. Move away from the microphone.")}</LexoAudioFeedback>}
 {audio==="fallback"&&<p role="status" className="hint">{l("Modelo indisponível. Tente novamente.","Model unavailable. Try again.")}</p>}
 {playError&&<p role="status" className="hint">{l("Não foi possível reproduzir a gravação.","Could not play the recording.")}</p>}
 {onRecordingReady&&state==="ready"&&url&&recordedMs<300&&<p role="status" className="hint">{l("Grave um pouco mais.","Record a little longer.")}</p>}
 {state==="unavailable"&&<p role="status" className="hint">{onRecordingReady?l("Microfone indisponível. Use a opção de continuar sem gravar.","Microphone unavailable. Use the option to continue without recording."):l("Microfone indisponível.","Microphone unavailable.")}</p>}
 </section>;
}
