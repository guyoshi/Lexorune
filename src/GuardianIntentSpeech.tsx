import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {beginSpeechDucking} from "./lib/sfx";
import type {TargetLocale} from "./lib/study/core";
import {RuneIcon} from "./RuneIcon";
import {guardianIntentRevision} from "../supabase/functions/_shared/guardian-intent";
type Result="correct"|"incorrect"|"uncertain";
// Owner-only server transcription pilot. Audio is sent only after explicit consent.
export function GuardianIntentSpeech({variant,form,ordinal,onBefore,onResult}:{variant:TargetLocale;form:number;ordinal:number;onBefore:()=>void;onResult:(result:Result)=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [consent,setConsent]=useState(false),[state,setState]=useState<"idle"|"permission"|"recording"|"ready"|"checking"|"uncertain"|"unavailable">("idle");
 const recorder=useRef<MediaRecorder|null>(null),media=useRef<MediaStream|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),release=useRef<(()=>void)|null>(null),blob=useRef<Blob|null>(null),epoch=useRef(0),busy=useRef(false);
 function cleanup(){if(timer.current!==null)clearTimeout(timer.current);timer.current=null;media.current?.getTracks().forEach(t=>t.stop());media.current=null;release.current?.();release.current=null;}
 function discard(){epoch.current++;busy.current=false;const r=recorder.current;recorder.current=null;if(r&&r.state!=="inactive"){r.onstop=null;r.ondataavailable=null;r.onerror=null;try{r.stop();}catch{}}cleanup();blob.current=null;}
 useEffect(()=>{const hidden=()=>{if(document.hidden){discard();setState("idle");}};document.addEventListener("visibilitychange",hidden);return()=>{document.removeEventListener("visibilitychange",hidden);discard();};},[]);
 function stop(){if(recorder.current?.state==="recording")try{recorder.current.stop();}catch{discard();setState("unavailable");}}
 async function record(){if(!consent||busy.current||state==="permission"||state==="recording"||state==="checking")return;discard();onBefore();const mine=epoch.current;busy.current=true;setState("permission");
  try{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined")throw Error("unsupported");const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(mine!==epoch.current||document.hidden){stream.getTracks().forEach(t=>t.stop());return;}media.current=stream;release.current=beginSpeechDucking();const r=new MediaRecorder(stream),parts:Blob[]=[];recorder.current=r;
   r.ondataavailable=e=>{if(mine===epoch.current&&e.data.size)parts.push(e.data);};
   r.onerror=()=>{if(mine===epoch.current){discard();setState("unavailable");}};
   r.onstop=()=>{if(mine!==epoch.current)return;recorder.current=null;cleanup();busy.current=false;const audio=new Blob(parts,{type:r.mimeType||parts[0]?.type});if(audio.size<64||audio.size>1000000){setState("uncertain");return;}blob.current=audio;setState("ready");};
   r.start(250);timer.current=setTimeout(stop,12000);setState("recording");
  }catch{if(mine===epoch.current){discard();setState("unavailable");}}
 }
 async function check(){if(!consent||!blob.current||busy.current||!supabase)return;busy.current=true;const mine=epoch.current,audio=blob.current;blob.current=null;setState("checking");
  const body=new FormData();body.set("action","guardian-transcribe");body.set("confirm","true");body.set("requestId",crypto.randomUUID());body.set("guardianForm",String(form));body.set("guardianOrdinal",String(ordinal));body.set("guardianLocale",variant);body.set("audio",audio,"answer");
  try{const r=await supabase.functions.invoke("guardian-audio-pilot",{body});if(mine!==epoch.current)return;busy.current=false;if(r.error||r.data?.official!==false||r.data?.rubric!==guardianIntentRevision||!["correct","incorrect","uncertain"].includes(r.data?.result)){setState("unavailable");return;}if(r.data.result==="uncertain"){setState("uncertain");return;}setState("idle");onResult(r.data.result as Result);}catch{if(mine===epoch.current){busy.current=false;setState("unavailable");}}
 }
 return <div className="greeting-speech-check"><details onToggle={e=>{if(!e.currentTarget.open){discard();setConsent(false);setState("idle");}}}><summary>{l("Testar avaliação híbrida no servidor","Test hybrid server assessment")}</summary><p className="hint">{l("Somente laboratório. A gravação será enviada ao serviço de transcrição Groq se você escolher verificar. Lexorune não salva áudio nem transcrição. O piloto depende da conta gratuita configurada e não desbloqueia nada.","Lab only. Your recording is sent to Groq transcription if you choose to check it. Lexorune saves no audio or transcript. The pilot requires the configured free account and unlocks nothing.")}</p><label><input type="checkbox" checked={consent} disabled={state==="checking"} onChange={e=>{setConsent(e.target.checked);if(!e.target.checked){discard();setState("idle");}}}/>{l("Autorizo o envio desta gravação para avaliação","I consent to sending this recording for assessment")}</label>
 {state==="recording"?<button type="button" onClick={stop}>{l("Parar gravação","Stop recording")}</button>:state==="ready"?<><button type="button" onClick={()=>void check()}>{l("Verificar resposta","Check answer")}</button><button type="button" className="secondary" onClick={()=>{discard();setState("idle");}}>{l("Descartar","Discard")}</button></>:<button type="button" className="secondary" disabled={!consent||state==="permission"||state==="checking"||!supabase} onClick={()=>void record()}><RuneIcon name="mic"/>{l("Gravar resposta","Record answer")}</button>}
 {state==="checking"&&<p role="status">{l("Verificando…","Checking…")}</p>}{(state==="uncertain"||state==="unavailable")&&<p role="status">{l("Não conseguimos confirmar sua fala. Tente novamente, sem perder pontos.","We could not confirm your speech. Try again without losing points.")}</p>}</details></div>;
}
