import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {RuneIcon} from "./RuneIcon";
import {beginSpeechDucking} from "./lib/sfx";
import {fixedGreetingLines} from "../supabase/functions/lexo-fixed-audio/catalogue";
import {support} from "./lib/study/core";
import type {Bilingual} from "./lib/study/core";
// Explicit click only; exact closed catalogue, no personal text in requests. Unavailable audio never blocks teaching.
export function FixedLexoVoice({line,onBefore}:{line:Bilingual;onBefore:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,asset=fixedGreetingLines.find(r=>r.locale===locale&&r.text===support(line,locale));
 const [state,setState]=useState<"idle"|"loading"|"playing"|"unavailable">("idle"),player=useRef<HTMLAudioElement|null>(null),release=useRef<(()=>void)|null>(null),serial=useRef(0);
 function stop(){serial.current++;if(player.current){player.current.onended=null;player.current.onerror=null;player.current.pause();player.current.removeAttribute("src");player.current=null;}release.current?.();release.current=null;}
 useEffect(()=>{const hidden=()=>{if(document.hidden){stop();setState("idle");}};document.addEventListener("visibilitychange",hidden);return()=>{document.removeEventListener("visibilitychange",hidden);stop();};},[asset?.id,locale]);
 async function play(){if(!asset||!supabase)return;if(state==="playing"||state==="loading"){stop();setState("idle");return;}onBefore();stop();const token=serial.current;setState("loading");
  try{const r=await supabase.functions.invoke("lexo-fixed-audio",{body:{action:"play",line_id:asset.id,locale:asset.locale}});if(token!==serial.current)return;if(r.error||r.data?.status!=="ready"||typeof r.data.url!=="string")throw Error();
   const url=new URL(r.data.url);if(url.protocol!=="https:"||!url.hostname.endsWith(".supabase.co")||!url.pathname.startsWith("/storage/v1/object/sign/lexorune-fixed-lexo-audio/"))throw Error();
   const audio=new Audio(url.href);player.current=audio;release.current=beginSpeechDucking();audio.onended=()=>{if(token===serial.current){stop();setState("idle");}};audio.onerror=()=>{if(token===serial.current){stop();setState("unavailable");}};await audio.play();if(token===serial.current)setState("playing");
  }catch{if(token===serial.current){stop();setState("unavailable");}}
 }
 if(!asset||!supabase)return null;
 return <><button type="button" className="text-button fixed-lexo-voice" aria-label={state==="playing"||state==="loading"?l("Parar voz do Lexo","Stop Lexo voice"):l("Ouvir Lexo","Listen to Lexo")} onClick={()=>void play()}><RuneIcon name={state==="playing"||state==="loading"?"stop":"sound"}/>{state==="loading"?l("Carregando…","Loading…"):null}</button>{state==="unavailable"&&<small role="status">{l("Voz indisponível. A mensagem continua em texto.","Voice unavailable. The message remains in text.")}</small>}</>;
}
