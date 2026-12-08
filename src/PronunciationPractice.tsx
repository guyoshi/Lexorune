import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import type {TargetLocale} from "./lib/early-island";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {useAutoPlayback} from "./lib/use-auto-playback";
import {beginSpeechDucking} from "./lib/sfx";
import {recordingQuality,acousticFrame,pronunciationTip} from "./lib/pronunciation-practice";
export function PronunciationPractice({phrase,variant,itemId,onBefore,disabled=false,independent=false}:{phrase:string;variant:TargetLocale;itemId:string;onBefore?:()=>void;disabled?:boolean;independent?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [state,setState]=useState<"idle"|"permission"|"recording"|"ready"|"unavailable">("idle"),[url,setUrl]=useState(""),[quality,setQuality]=useState<ReturnType<typeof recordingQuality>>("unknown"),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle");
 const [ownPlaying,setOwnPlaying]=useState(false),[playError,setPlayError]=useState(false),[revealed,setRevealed]=useState(false);
 const modelVisible=!independent||revealed;
 const player=useRef(createCourseAudioPlayer()),rec=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),ctx=useRef<AudioContext|null>(null),tick=useRef<ReturnType<typeof setInterval>|null>(null),limit=useRef<ReturnType<typeof setTimeout>|null>(null),release=useRef<(()=>void)|null>(null),playRelease=useRef<(()=>void)|null>(null),objectUrl=useRef(""),epoch=useRef(0),element=useRef<HTMLAudioElement|null>(null);
 function stopPlayback(){element.current?.pause();playRelease.current?.();playRelease.current=null;setOwnPlaying(false);}
 function clearCapture(){if(tick.current!==null)clearInterval(tick.current);tick.current=null;if(limit.current!==null)clearTimeout(limit.current);limit.current=null;stream.current?.getTracks().forEach(x=>x.stop());stream.current=null;const c=ctx.current;ctx.current=null;if(c)void c.close().catch(()=>{});release.current?.();release.current=null;}
 function discard(){epoch.current++;const r=rec.current;rec.current=null;if(r&&r.state!=="inactive"){r.onstop=null;r.ondataavailable=null;r.onerror=null;try{r.stop();}catch{}}clearCapture();player.current.stop();stopPlayback();if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);objectUrl.current="";}
 useEffect(()=>{const hidden=()=>{if(document.hidden){discard();setUrl("");setState("idle");setAudio("idle");}};document.addEventListener("visibilitychange",hidden);return()=>{document.removeEventListener("visibilitychange",hidden);discard();};},[phrase,variant]);
 function stop(){const r=rec.current;if(r&&r.state==="recording")try{r.stop();}catch{discard();setState("unavailable");}}
 async function record(){if(disabled||state==="permission"||state==="recording")return;cancelAuto();onBefore?.();discard();setUrl("");setAudio("idle");setQuality("unknown");setPlayError(false);const token=epoch.current;setState("permission");
 try{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined")throw Error("unsupported");const media=await navigator.mediaDevices.getUserMedia({audio:true});if(token!==epoch.current||document.hidden){media.getTracks().forEach(x=>x.stop());return;}stream.current=media;release.current=beginSpeechDucking();
 const r=new MediaRecorder(media),parts:Blob[]=[],frames:{rms:number;clipped:number}[]=[];rec.current=r;
 try{const c=new AudioContext(),source=c.createMediaStreamSource(media),analyser=c.createAnalyser();ctx.current=c;analyser.fftSize=1024;source.connect(analyser);const buffer=new Float32Array(analyser.fftSize);void c.resume().catch(()=>{});tick.current=setInterval(()=>{analyser.getFloatTimeDomainData(buffer);frames.push(acousticFrame(buffer));},120);}catch{/* Recording remains available without acoustic diagnostics. */}
 r.ondataavailable=e=>{if(token===epoch.current&&e.data.size)parts.push(e.data);};
 r.onerror=()=>{if(token!==epoch.current)return;discard();setState("unavailable");};
 r.onstop=()=>{if(token!==epoch.current)return;rec.current=null;clearCapture();const blob=new Blob(parts,{type:r.mimeType||parts[0]?.type});if(!blob.size){setState("unavailable");return;}objectUrl.current=URL.createObjectURL(blob);setUrl(objectUrl.current);setQuality(recordingQuality(frames));setState("ready");if(independent)setRevealed(true);};
 r.start(250);limit.current=setTimeout(stop,12000);setState("recording");
 }catch{if(token===epoch.current){discard();setState("unavailable");}}}
 function listenModel(){if(!modelVisible)return;cancelAuto();if(audio==="playing"){player.current.stop();setAudio("idle");return;}onBefore?.();stopPlayback();setPlayError(false);player.current.play(phrase,variant,setAudio);}
 function listenOwn(){cancelAuto();const el=element.current;if(!el)return;if(!el.paused){el.pause();return;}onBefore?.();player.current.stop();setAudio("idle");setPlayError(false);void el.play().catch(()=>{setOwnPlaying(false);setPlayError(true);});}
 useEffect(()=>{if(disabled){discard();setUrl("");setState("idle");setAudio("idle");}},[disabled]);
 const locked=state==="permission"||state==="recording";
 const cancelAuto=useAutoPlayback(independent?null:variant+":"+itemId+":"+phrase,!disabled&&!locked&&!independent,()=>{onBefore?.();stopPlayback();player.current.play(phrase,variant,state=>setAudio(state==="fallback"?"idle":state));},()=>{player.current.stop();setAudio(state=>state==="playing"?"idle":state);});
 const modelLabel=audio==="playing"?l("Pausar modelo","Pause model"):l("Ouvir modelo","Listen to model"),recordLabel=state==="recording"?l("Parar gravação","Stop recording"):state==="permission"?l("Cancelar pedido de microfone","Cancel microphone request"):url?l("Gravar novamente","Record again"):l("Gravar minha voz","Record my voice"),ownLabel=ownPlaying?l("Pausar gravação","Pause recording"):l("Ouvir minha gravação","Listen to my recording"),deleteLabel=l("Apagar gravação","Delete recording");
 return <section className="notice pronunciation-practice" aria-label={l("Praticar pronúncia","Practise pronunciation")}>
 <div className="pronunciation-heading"><strong>{independent?l("Sua vez de falar","Your turn to speak"):l("Pronúncia","Pronunciation")}</strong><span className="tip-pair">{modelVisible&&<Tip kind="note" key={variant+":"+itemId}>{pronunciationTip(itemId,variant,locale)}</Tip>}<Tip>{independent?l("Tente responder antes de ouvir. Depois compare sua voz com uma resposta possível. Gravação temporária, sem envio nem nota automática.","Try answering before listening. Then compare your voice with one possible answer. Temporary recording, no upload or automatic grade."):l("Ouça o modelo, grave e compare. Gravação temporária neste aparelho, sem envio ou nota automática de fonemas.","Listen, record and compare. Temporary recording on this device, no upload or automatic phoneme score.")}</Tip></span></div>
 <div className={"desktop-only pronunciation-activity"+(audio==="playing"||ownPlaying||state==="recording"?" active":"")} aria-hidden="true">{Array.from({length:25},(_,i)=><i key={i} style={{height:8+(i*17%23),animationDelay:(i%7)*-.09+"s"}}/>)}</div>
 <div className="pronunciation-actions" role="group" aria-label={l("Controles de áudio","Audio controls")}>
 {modelVisible&&<button type="button" className="secondary pronunciation-button" disabled={disabled||locked} aria-label={modelLabel} title={modelLabel} aria-pressed={audio==="playing"} onClick={listenModel}><RuneIcon name={audio==="playing"?"pause":"sound"}/><span>{l("Modelo","Model")}</span></button>}
 <button type="button" className={"pronunciation-button"+(state==="recording"?" recording":"")} disabled={disabled} aria-label={recordLabel} title={recordLabel} onClick={state==="recording"?stop:state==="permission"?()=>{discard();setState("idle");}:()=>void record()}><RuneIcon name={state==="recording"?"stop":state==="permission"?"exit":"mic"}/><span>{state==="recording"?l("Parar","Stop"):state==="permission"?l("Cancelar","Cancel"):l("Gravar","Record")}</span></button>
 {url&&<><button type="button" className="secondary pronunciation-button" disabled={disabled||locked} aria-label={ownLabel} title={ownLabel} aria-pressed={ownPlaying} onClick={listenOwn}><RuneIcon name={ownPlaying?"pause":"play"}/><span>{l("Minha voz","My voice")}</span></button><button type="button" className="secondary pronunciation-button pronunciation-delete" disabled={disabled} aria-label={deleteLabel} title={deleteLabel} onClick={()=>{discard();setUrl("");setState("idle");setAudio("idle");setPlayError(false);}}><RuneIcon name="trash"/></button></>}
 </div>
 {independent&&!revealed&&!locked&&<button className="text-button" type="button" onClick={()=>setRevealed(true)}>{l("Não posso gravar agora · ver exemplo","I cannot record now · see example")}</button>}
 {independent&&revealed&&<p className="phrase" lang={variant}>{phrase}</p>}
 {state==="permission"&&<p className="hint" role="status">{l("Aguardando microfone…","Waiting for microphone…")}</p>}
 {state==="recording"&&<p className="pronunciation-recording" role="status"><span aria-hidden="true"/> {l("Gravando…","Recording…")}</p>}
 {url&&<audio ref={element} preload="metadata" src={url} onPlay={()=>{onBefore?.();player.current.stop();setAudio("idle");setOwnPlaying(true);playRelease.current?.();playRelease.current=beginSpeechDucking();}} onPause={()=>{setOwnPlaying(false);playRelease.current?.();playRelease.current=null;}} onEnded={()=>{setOwnPlaying(false);playRelease.current?.();playRelease.current=null;}} onError={()=>{setOwnPlaying(false);setPlayError(true);playRelease.current?.();playRelease.current=null;}}/>}
 {url&&(quality==="quiet"||quality==="clipped")&&<p className="hint" role="status"><RuneIcon name="alert"/> {quality==="quiet"?l("Áudio baixo. Aproxime o microfone.","Quiet recording. Move closer to the microphone."):l("Áudio distorcido. Afaste o microfone.","Distorted recording. Move away from the microphone.")}</p>}
 {audio==="fallback"&&<p role="status" className="hint">{l("Modelo indisponível. Tente novamente.","Model unavailable. Try again.")}</p>}
 {playError&&<p role="status" className="hint">{l("Não foi possível reproduzir a gravação.","Could not play the recording.")}</p>}
 {state==="unavailable"&&<p role="status" className="hint">{l("Microfone indisponível. Você pode continuar.","Microphone unavailable. You can continue.")}</p>}
 </section>;
}
