import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import type {MeaningFeedback} from "./lib/audio-feedback";
import {playFeedback} from "./lib/sfx";
import {supabase} from "./lib/supabase";
import {toGuardianWav} from "./lib/guardian-recording";
import type {TargetLocale} from "./lib/study/core";
import type {LessonOralBetaTask} from "./lib/lesson-oral-beta";
import {howToSeenAccount,markHowToSeenAccount} from "./lib/collections/game-howto-account";
import {guardianIntentRevision} from "../supabase/functions/_shared/guardian-intent";
type Result={kind:"correct"|"incorrect"|"uncertain"|"unavailable";text?:string;reason?:string};
// Reuse the local recording after one-time account consent (`oral-consent`, revocable in Settings).
export function LessonOralBeta({recording,task,variant,onBefore,onState,disabled=false}:{recording:Blob;task:LessonOralBetaTask;variant:TargetLocale;onBefore:()=>void;onState:(value:MeaningFeedback)=>void;disabled?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [consent,setConsent]=useState<boolean|null>(null),[busy,setBusy]=useState(false),[result,setResult]=useState<Result|null>(null);
 const generation=useRef(0),lock=useRef(false),autoRan=useRef(false);
 useEffect(()=>{let alive=true;void howToSeenAccount("oral-consent").then(v=>{if(!alive)return;setConsent(v);if(v&&!autoRan.current&&!disabled&&supabase){autoRan.current=true;void check();}});return()=>{alive=false;generation.current++;};},[]);
 async function check(){
  if(!supabase||lock.current||disabled)return;
  lock.current=true;setBusy(true);setResult(null);onBefore();const token=++generation.current;
  try{
   const audio=await toGuardianWav(recording);if(generation.current!==token)return;
   const requestId=crypto.randomUUID();const body=new FormData();body.set("action","guardian-transcribe");body.set("confirm","true");body.set("requestId",requestId);body.set("guardianForm",String(task.form));body.set("guardianOrdinal",String(task.ordinal));body.set("guardianLocale",variant);body.set("audio",audio,"answer.wav");
   const r=await supabase.functions.invoke("guardian-audio-beta",{body});if(generation.current!==token)return;
   if(r.error){let reason="",text:string|undefined;try{const e=await r.error.context?.json();if(typeof e?.error==="string")reason=e.error;if(typeof e?.transcript==="string")text=e.transcript;}catch{}if(generation.current===token)setResult({kind:"unavailable",reason,text});return;}
   const d=r.data;if(d?.official!==false||d?.rubric!==guardianIntentRevision||!["correct","incorrect","uncertain"].includes(d?.result))throw Error("invalid beta response");
   setResult({kind:d.result,text:typeof d.transcript==="string"?d.transcript:undefined,reason:d.reason});playFeedback(d.result==="correct"?"correct":d.result==="incorrect"?"incorrect":"note","oral-"+requestId,"production");
  }catch{if(generation.current===token)setResult({kind:"unavailable"});}
  finally{if(generation.current===token){lock.current=false;setBusy(false);}}
 }
 function authorizeAndCheck(){setConsent(true);void markHowToSeenAccount("oral-consent");void check();}
 useEffect(()=>{onState(result??{kind:consent===null||busy?"pending":"idle"});},[result,consent,busy,onState]);
 if(consent===null)return null;
 return <div className="lesson-oral-beta">{!consent?<><small>{l("Para verificar se você foi compreendido, a gravação é enviada para análise do sentido. Não diga dados pessoais.","To check you were understood, the recording is sent for a meaning check. Do not say personal details.")} <a href="https://console.groq.com/docs/your-data" target="_blank" rel="noopener noreferrer">{l("Privacidade","Privacy")}</a></small><button type="button" className="secondary" disabled={disabled||busy||!supabase} onClick={authorizeAndCheck}>{l("Autorizar envio e verificar","Allow upload and check")}</button></>:<>
 {busy&&<small role="status">{l("Verificando…","Checking…")}</small>}
 {result?.kind==="unavailable"&&!busy&&<button type="button" className="secondary text-button" disabled={disabled||!supabase} onClick={()=>void check()}>{l("Tentar novamente","Try again")}</button>}
</>}
 </div>;
}
