import {useSpeechConsent} from "./useSpeechConsent";
import {SpeechTranscript} from "./SpeechTranscript";
import {RoundAudioButton} from "./RoundAudioButton";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {createOralCapture,oralAvailable,spokenMatch} from "./lib/oral-review";
import {useHoldRecording} from "./lib/use-hold-recording";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
export function GreetingSpeechCheck({variant,aliases,onAnswer,onBefore,disabled=false,evaluate,judge,compact=false,wrongCounts=false,reportUnmatched=false}:{wrongCounts?:boolean;reportUnmatched?:boolean;variant:string;aliases:readonly string[];onAnswer:(answer:string)=>void;onBefore:()=>void;disabled?:boolean;evaluate?:(text:string)=>boolean;judge?:(text:string)=>"correct"|"incorrect"|"inconclusive"|"unassessed";compact?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const {speechConsent,authorizeSpeech}=useSpeechConsent();
 const engine=useRef(createOralCapture()),[state,setState]=useState<"idle"|"recording"|"processing"|"uncertain"|"unavailable">("idle"),[opened,setOpened]=useState(false);
 const active=useRef(true),[transcript,setTranscript]=useState<string|null|undefined>(undefined);
 useEffect(()=>{active.current=true;return()=>{active.current=false;engine.current.stop();};},[]);
 function cancel(){engine.current.stop();setState("idle");setTranscript(undefined);}
 function begin(){if(disabled||state==="processing"||speechConsent!==true)return;onBefore();setTranscript(undefined);setState("recording");engine.current.start(variant,(status,text)=>{if(!active.current)return;setTranscript(text||null);if(status==="unavailable"||!text){setState("unavailable");return;}const verdict=judge?.(text);if(verdict?verdict==="correct"||verdict==="incorrect":evaluate?evaluate(text):spokenMatch(text,aliases)){setState("idle");onAnswer("speech:"+text);}else if(reportUnmatched){setState("idle");onAnswer("speech:"+text);}else if(wrongCounts){setState("idle");onAnswer("speech:unknown");}else setState("uncertain");},aliases,()=>setState("processing"));}
 const hold=useHoldRecording(begin,()=>engine.current.finishCapture(),state==="recording",disabled||state==="processing",cancel);
 if(!oralAvailable())return null;
 const bad=state==="uncertain"||state==="unavailable";
 return <div className={"greeting-speech-check speech-row"+(compact?" compact":"")}>{speechConsent===false?<button type="button" className="secondary text-button" onClick={()=>void authorizeSpeech()} disabled={disabled}>{l("Autorizar envio do áudio à Groq","Allow sending audio to Groq")}</button>:<RoundAudioButton kind="record" active={state==="recording"} pending={false} label={state==="recording"?l("Solte para parar","Release to stop"):l("Segure para responder","Hold to answer")} disabled={disabled||state==="processing"||speechConsent!==true} {...hold}/>}<Tip key={bad?"bad":"ok"} kind={bad?"info":"help"} important={bad}>{bad?<>{l("Não conseguimos confirmar sua fala. Tente novamente ou continue sem nota.","We could not confirm your speech. Try again or continue without a score.")}<br/></>:null}{l("Verifica se a expressão foi recuperada, não a pronúncia. Não reconhecer a fala não conta como erro. Com autorização, o áudio é enviado ao reconhecimento de fala Groq; o Lexorune não guarda áudio nem texto.","Checks phrase recall, not pronunciation. Unrecognised speech does not count as an error. With consent, audio is sent to Groq speech recognition; Lexorune keeps no audio or transcript.")}</Tip><button type="button" className="text-button speech-skip" disabled={disabled||state==="recording"||state==="processing"} onClick={()=>{cancel();onAnswer("speech:unknown");}}>{l("Não lembro","I can't remember")}</button>{transcript!==undefined&&<SpeechTranscript text={transcript} variant={variant}/>}</div>;
}
