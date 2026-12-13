import {supabase} from "./lib/supabase";
import {lexoFixedLines} from "./lib/lexo-fixed-audio";
import {RoundAudioButton} from "./RoundAudioButton";
import {useEffect,useRef,useState} from "react";
import {createSpeechPlayer} from "./lib/speech";
import {beginSpeechDucking,coursePlaybackContext} from "./lib/sfx";
import {lexoFixedAsset} from "./lib/lexo-fixed-audio";
import {useUi} from "./lib/i18n";
export function LexoFixedVoice({text,variant,compact=false}:{text:string;variant:string;compact?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [state,setState]=useState<"idle"|"loading"|"playing"|"device"|"unavailable">("idle");
 const player=useRef(createSpeechPlayer(12000,true)),request=useRef<AbortController|null>(null),generation=useRef(0),source=useRef<AudioBufferSourceNode|null>(null),release=useRef<(()=>void)|null>(null);
 function stop(){generation.current++;request.current?.abort();request.current=null;player.current.stop();if(source.current){source.current.onended=null;try{source.current.stop();}catch{}source.current.disconnect();source.current=null;}release.current?.();release.current=null;}
 useEffect(()=>{setState("idle");return stop;},[text,variant]);
 useEffect(()=>{const hidden=()=>{if(document.hidden){stop();setState("idle");}};document.addEventListener("visibilitychange",hidden);return()=>document.removeEventListener("visibilitychange",hidden);},[]);
 async function listen(){
  if(["loading","playing","device"].includes(state)){stop();setState("idle");return;}
  stop();const mine=generation.current,controller=new AbortController();request.current=controller;setState("loading");
  const ctx=coursePlaybackContext(),timer=setTimeout(()=>controller.abort(),3000);
  const fallback=()=>{if(generation.current!==mine||document.hidden)return;player.current.play(text,variant,s=>{if(generation.current===mine)setState(s==="playing"?"device":s==="played"?"idle":"unavailable");});};
  try{const path=await lexoFixedAsset(variant,text);let response=await fetch(path,{signal:controller.signal,credentials:"same-origin"});if(!response.ok||!/^audio\//i.test(response.headers.get("content-type")??"")){const row=lexoFixedLines().find(r=>r.locale===variant&&r.text===text);if(row&&supabase){const r=await supabase.functions.invoke("lexo-fixed-audio",{body:{action:"play",line_id:row.id,locale:row.locale}});if(r.error||r.data?.status!=="ready")throw Error("missing fixed voice");const u=new URL(r.data.url);if(u.protocol!=="https:"||!u.hostname.endsWith(".supabase.co")||!u.pathname.startsWith("/storage/v1/object/sign/lexorune-fixed-lexo-audio/"))throw Error("invalid URL");response=await fetch(u.href,{signal:controller.signal});}}if(!response.ok||!/^audio\//i.test(response.headers.get("content-type")??"")||!ctx||ctx.state!=="running")throw Error("missing clip");const blob=await response.blob();if(!blob.size||blob.size>5242880)throw Error("invalid clip");const buffer=await ctx.decodeAudioData(await blob.arrayBuffer());if(generation.current!==mine||document.hidden)return;const s=ctx.createBufferSource();source.current=s;s.buffer=buffer;s.connect(ctx.destination);release.current=beginSpeechDucking();s.onended=()=>{if(generation.current===mine){stop();setState("idle");}};setState("playing");s.start();}catch{fallback();}finally{clearTimeout(timer);if(request.current===controller)request.current=null;}
 }
 const busy=["loading","playing","device"].includes(state);
 return <span className={"lexo-fixed-voice"+(compact?" lexo-fixed-voice--compact":"")}><RoundAudioButton kind="play" active={state==="playing"||state==="device"} pending={state==="loading"} label={busy?l("Parar áudio","Stop audio"):l("Ouvir fala do Lexo","Listen to Lexo's line")} onClick={()=>void listen()}/>{state==="device"&&<small role="status" className={compact?"lexo-voice-sr-only":undefined}>{l("Voz do navegador","Browser voice")}</small>}{state==="unavailable"&&<small role="status">{l("Áudio indisponível","Audio unavailable")}</small>}</span>;
}
