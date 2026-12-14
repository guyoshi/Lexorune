import {RoundAudioButton} from "./RoundAudioButton";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {fixedGreetingLines} from "../supabase/functions/lexo-fixed-audio/catalogue";
import {support} from "./lib/study/core";
import type {Bilingual} from "./lib/study/core";
import {createSpeechPlayer} from "./lib/speech";
// Beta: use the device voice for authored guide lines. Recorded assets are
// preserved for the later voice-production milestone; no request to generate.
export function FixedLexoVoice({line,onBefore}:{line:Bilingual;onBefore:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,phrase=support(line,locale),asset=fixedGreetingLines.find(r=>r.locale===locale&&r.text===phrase);
 const [state,setState]=useState<"idle"|"playing"|"unavailable">("idle"),player=useRef(createSpeechPlayer(12000,true));
 useEffect(()=>{setState("idle");const hidden=()=>{if(document.hidden){player.current.stop();setState("idle");}};document.addEventListener("visibilitychange",hidden);return()=>{document.removeEventListener("visibilitychange",hidden);player.current.stop();};},[phrase,locale]);
 function play(){if(state==="playing"){player.current.stop();setState("idle");return;}onBefore();player.current.play(phrase,locale,s=>setState(s==="playing"?"playing":s==="played"?"idle":"unavailable"));}
 if(!asset)return null;
 return <><RoundAudioButton kind="play" active={state==="playing"} label={state==="playing"?l("Parar voz do Lexo","Stop Lexo voice"):l("Ouvir Lexo","Listen to Lexo")} onClick={play}/>{state==="unavailable"&&<small role="status">{l("Voz do navegador indisponível. A mensagem continua em texto.","Browser voice unavailable. The message remains in text.")}</small>}</>;
}
