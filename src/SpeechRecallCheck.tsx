import {useSpeechConsent} from "./useSpeechConsent";
import {SpeechTranscript} from "./SpeechTranscript";
import {RoundAudioButton} from "./RoundAudioButton";
import {AudioPracticeRows} from "./AudioPracticeRows";
import {LexoAudioFeedback} from "./LexoAudioFeedback";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {lexoVoice} from "./lib/lexo-voice";
import {createOralCapture,oralAvailable,spokenMatch} from "./lib/oral-review";
import {useHoldRecording} from "./lib/use-hold-recording";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {WAVE_BARS,waveformFromBlob,liveWaveLevel,playbackFraction} from "./lib/audio-waveform";
import {beginSpeechDucking,playFeedback} from "./lib/sfx";
const EMPTY=Array<number>(WAVE_BARS).fill(0);
type Model={levels:readonly number[];progress:number|null;active:boolean;label:string;onPlay:()=>void};
export function SpeechRecallCheck({variant,aliases,onAnswer,onBefore,disabled=false,evaluate,judge,compact=false,wrongCounts=false,reportUnmatched=false,model,recordEnabled=true,reviewBeforeAdvance=false}:{wrongCounts?:boolean;reportUnmatched?:boolean;variant:string;aliases:readonly string[];onAnswer:(answer:string)=>void;onBefore:()=>void;disabled?:boolean;evaluate?:(text:string)=>boolean;judge?:(text:string)=>"correct"|"incorrect"|"inconclusive"|"unassessed";compact?:boolean;model?:Model;recordEnabled?:boolean;reviewBeforeAdvance?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const {speechConsent,authorizeSpeech}=useSpeechConsent();
 const engine=useRef(createOralCapture()),[state,setState]=useState<"idle"|"recording"|"processing"|"uncertain"|"unavailable"|"ready">("idle");
 const active=useRef(true),[transcript,setTranscript]=useState<string|null|undefined>(undefined),[url,setUrl]=useState(""),[levels,setLevels]=useState<number[]>(EMPTY),[ownPlaying,setOwnPlaying]=useState(false),[progress,setProgress]=useState<number|null>(null),[pending,setPending]=useState<{answer:string;kind:"correct"|"incorrect"|"unassessed"}|null>(null);
 const objectUrl=useRef(""),element=useRef<HTMLAudioElement>(null),seconds=useRef(0),release=useRef<(()=>void)|null>(null),generation=useRef(0);
 function pause(){element.current?.pause();release.current?.();release.current=null;setOwnPlaying(false);setProgress(null);}
 function clearClip(){generation.current++;pause();if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);objectUrl.current="";setUrl("");setLevels(EMPTY);setPending(null);seconds.current=0;}
 useEffect(()=>{active.current=true;const hide=()=>{if(document.hidden)cancel();};document.addEventListener("visibilitychange",hide);return()=>{active.current=false;engine.current.stop();generation.current++;element.current?.pause();release.current?.();if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);document.removeEventListener("visibilitychange",hide);};},[]);
 useEffect(()=>{if(!ownPlaying)return;const tick=setInterval(()=>{const el=element.current;if(el)setProgress(playbackFraction(el.currentTime,el.duration,seconds.current));},90);return()=>clearInterval(tick);},[ownPlaying]);
 function cancel(){engine.current.stop();clearClip();setState("idle");setTranscript(undefined);}
 function submit(answer:string,kind:"correct"|"incorrect"|"unassessed"){if(reviewBeforeAdvance){playFeedback(kind==="unassessed"?"note":kind,"speech-recall:"+crypto.randomUUID(),"production");setPending({answer,kind});setState("ready");}else{setState("idle");onAnswer(answer);}}
 function begin(){if(disabled||!recordEnabled||state==="processing"||speechConsent!==true)return;onBefore();clearClip();setTranscript(undefined);setState("recording");const token=generation.current;engine.current.start(variant,(status,text)=>{if(!active.current||token!==generation.current)return;setTranscript(text||null);if(status==="unavailable"||!text){setState("unavailable");return;}const verdict=judge?.(text);if(verdict?verdict==="correct"||verdict==="incorrect":evaluate?evaluate(text):spokenMatch(text,aliases)){submit("speech:"+text,verdict==="incorrect"?"incorrect":"correct");}else if(reportUnmatched){submit("speech:"+text,"unassessed");}else if(wrongCounts){submit("speech:unknown","incorrect");}else setState("uncertain");},aliases,()=>setState("processing"),{recorded:(blob,duration)=>{if(!active.current||token!==generation.current)return;seconds.current=duration;objectUrl.current=URL.createObjectURL(blob);setUrl(objectUrl.current);void waveformFromBlob(blob).then(peaks=>{if(active.current&&token===generation.current&&peaks.length)setLevels(peaks);});},level:rms=>{if(active.current&&token===generation.current)setLevels(old=>[...old.slice(1),liveWaveLevel(rms)]);}});}
 const hold=useHoldRecording(begin,()=>engine.current.finishCapture(),state==="recording",disabled||state==="processing",cancel);
 const available=oralAvailable(),locked=disabled||state==="processing"||state==="recording";
 function listenOwn(){const el=element.current;if(!el)return;if(!el.paused){pause();return;}onBefore();void el.play().catch(()=>pause());}
 if(!available&&!model)return null;
 return <section className={"pronunciation-practice speech-recall-panel"+(compact?" compact":"")}>
 <div className="pronunciation-heading"><strong>{l("Sua vez de falar","Your turn to speak")}</strong><Tip>{l("Verifica se a expressão foi recuperada, não a pronúncia. Não reconhecer a fala não conta como erro. Com autorização, o áudio é enviado ao reconhecimento de fala Groq; o Lexorune não guarda áudio nem texto.","Checks phrase recall, not pronunciation. Unrecognised speech does not count as an error. With consent, audio is sent to Groq speech recognition; Lexorune keeps no audio or transcript.")}</Tip></div>
 <AudioPracticeRows model={{levels:model?.levels??EMPTY,progress:model?.progress,active:model?.active,button:model?<RoundAudioButton kind="play" label={model.label} active={model.active} disabled={locked} onClick={()=>{pause();model.onPlay();}}/>:undefined}} own={{levels,progress,active:ownPlaying||state==="recording",button:url?<RoundAudioButton kind="play" label={ownPlaying?l("Pausar gravação","Pause recording"):l("Ouvir minha gravação","Listen to my recording")} active={ownPlaying} disabled={locked} onClick={listenOwn}/>:undefined}} remove={url?<button type="button" className="secondary pronunciation-button pronunciation-delete" aria-label={l("Apagar gravação","Delete recording")} disabled={locked} onClick={cancel}><RuneIcon name="trash"/></button>:undefined} microphone={<RoundAudioButton kind="record" active={state==="recording"} label={state==="recording"?l("Solte para parar","Release to stop"):l("Segure para responder","Hold to answer")} disabled={!available||disabled||!recordEnabled||state==="processing"||speechConsent!==true} {...hold}/>}/>
 {speechConsent===false&&recordEnabled&&<button type="button" className="secondary text-button" onClick={()=>void authorizeSpeech()} disabled={disabled}>{l("Autorizar envio do áudio à Groq","Allow sending audio to Groq")}</button>}
 {state==="processing"&&<p role="status">{l("Analisando sua voz…","Analysing your voice…")}</p>}
 {(state==="uncertain"||state==="unavailable")&&<LexoAudioFeedback kind="unassessed">{l("Não consegui confirmar sua fala. Você pode tentar novamente.","I couldn't confirm your speech. You can try again.")}</LexoAudioFeedback>}
 {pending&&<LexoAudioFeedback kind={pending.kind} temporary={pending.kind==="correct"}>{pending.kind==="correct"?lexoVoice("answer.correct",locale).say:pending.kind==="incorrect"?l("Quase! Vamos ajustar.","Nearly there! Let's adjust."):l("Sem confirmação.","Unconfirmed.")}</LexoAudioFeedback>}
 {transcript!==undefined&&<SpeechTranscript text={transcript} variant={variant}/>}
 {url&&<audio key={url} ref={element} src={url} preload="metadata" onPlay={()=>{setOwnPlaying(true);release.current?.();release.current=beginSpeechDucking();}} onPause={pause} onEnded={pause} onError={pause}/>}
 {pending?<button className="lesson-primary" onClick={()=>{pause();onAnswer(pending.answer);}} disabled={locked}>{l("Continuar","Continue")}</button>:<button type="button" className="text-button speech-skip" disabled={locked||!recordEnabled} onClick={()=>{cancel();onAnswer("speech:unknown");}}>{l("Não lembro","I can't remember")}</button>}
 </section>;
}
