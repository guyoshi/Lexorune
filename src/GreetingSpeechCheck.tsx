import {RoundAudioButton} from "./RoundAudioButton";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {createOralCapture,oralAvailable,spokenMatch} from "./lib/oral-review";
import {useHoldRecording} from "./lib/use-hold-recording";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
export function GreetingSpeechCheck({variant,aliases,onAnswer,onBefore,disabled=false,evaluate,judge,compact=false}:{variant:string;aliases:readonly string[];onAnswer:(answer:string)=>void;onBefore:()=>void;disabled?:boolean;evaluate?:(text:string)=>boolean;judge?:(text:string)=>"correct"|"incorrect"|"inconclusive"|"unassessed";compact?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const engine=useRef(createOralCapture()),[state,setState]=useState<"idle"|"recording"|"uncertain"|"unavailable">("idle"),[opened,setOpened]=useState(false);
 const active=useRef(true);
 useEffect(()=>{active.current=true;return()=>{active.current=false;engine.current.stop();};},[]);
 function cancel(){engine.current.stop();setState("idle");}
 function begin(){if(disabled)return;onBefore();setState("recording");engine.current.start(variant,(status,text)=>{if(!active.current)return;if(status==="unavailable"||!text){setState("unavailable");return;}const verdict=judge?.(text);if(verdict?verdict==="correct"||verdict==="incorrect":evaluate?evaluate(text):spokenMatch(text,aliases)){setState("idle");onAnswer("speech:"+text);}else setState("uncertain");});}
 const hold=useHoldRecording(begin,()=>engine.current.finishCapture(),state==="recording",disabled,cancel);
 if(!oralAvailable())return null;
 return <div className="greeting-speech-check">{!opened?<button type="button" className={compact?"lesson-primary":"secondary text-button"} onClick={()=>setOpened(true)} disabled={disabled}>{compact?<><RuneIcon name="mic"/>{l("Responder por voz","Answer aloud")}</>:l("Verificar minha resposta oral","Check my spoken answer")}</button>:<><p className="hint">{l("O navegador pode enviar áudio ao seu serviço. Lexorune não guarda áudio nem texto.","Your browser may send audio to its service. Lexorune keeps no audio or transcript.")}</p><RoundAudioButton kind="record" active={state==="recording"} label={state==="recording"?l("Solte para parar","Release to stop"):l("Segure para responder","Hold to answer")} disabled={disabled} {...hold}/><small className="round-audio-hint" role="status">{state==="recording"?l("Solte para parar","Release to stop"):l("Segure para responder","Hold to answer")}</small>{state==="uncertain"||state==="unavailable"?<p role="status">{l("Não conseguimos confirmar sua fala. Tente novamente ou continue sem nota.","We could not confirm your speech. Try again or continue without a score.")}</p>:null}<Tip>{l("Verifica se a expressão foi recuperada, não a pronúncia. Não reconhecer a fala não conta como erro.","Checks phrase recall, not pronunciation. Unrecognised speech does not count as an error.")}</Tip><button className="text-button" disabled={disabled||state==="recording"} onClick={()=>{cancel();onAnswer("speech:unknown");}}>{l("Não lembro","I can't remember")}</button>{!compact&&<button className="text-button" onClick={()=>{cancel();setOpened(false);}}>{l("Voltar","Back")}</button>}</>}</div>;
}
