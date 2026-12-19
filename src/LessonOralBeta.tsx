import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import type {MeaningFeedback} from "./lib/audio-feedback";
import {playFeedback} from "./lib/sfx";
import {supabase} from "./lib/supabase";
import {recogniseRecordedSpeech} from "./lib/speech-recognition";
import type {SpeechRecognitionResult} from "./lib/speech-recognition";
import {createRecordingRecognitionGate} from "./lib/recording-recognition-gate";
const recogniseOnce=createRecordingRecognitionGate<SpeechRecognitionResult>();
import {spokenMatch} from "./lib/oral-review";
import type {TargetLocale} from "./lib/study/core";
import type {LessonOralBetaTask} from "./lib/lesson-oral-beta";
import {howToSeenAccount,markHowToSeenAccount} from "./lib/collections/game-howto-account";
type Result={kind:"correct"|"incorrect"|"uncertain"|"unavailable";text?:string;reason?:string};
// Reuse the local recording after one-time account consent (`oral-consent`, revocable in Settings).
export function LessonOralBeta({recording,task,expected,variant,onBefore,onState,disabled=false}:{recording:Blob;task?:LessonOralBetaTask;expected?:string;variant:TargetLocale;onBefore:()=>void;onState:(value:MeaningFeedback)=>void;disabled?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [consent,setConsent]=useState<boolean|null>(null),[busy,setBusy]=useState(false),[result,setResult]=useState<Result|null>(null);
 const generation=useRef(0),lock=useRef(false),autoRan=useRef(false);
 const stateSink=useRef(onState),reported=useRef<MeaningFeedback|null>(null);
 stateSink.current=onState;
 useEffect(()=>{let alive=true;void howToSeenAccount("oral-consent").then(v=>{if(!alive)return;setConsent(v);if(v&&!autoRan.current&&!disabled&&supabase){autoRan.current=true;void check();}});return()=>{alive=false;generation.current++;};},[]);
 async function check(retry=false){
  if(!supabase||lock.current||disabled)return;
  lock.current=true;setBusy(true);setResult(null);onBefore();const token=++generation.current;
  try{
   const requestId=crypto.randomUUID();
   const recognised=await recogniseOnce(recording,()=>recogniseRecordedSpeech(recording,variant,requestId,task,()=>generation.current===token),retry);if(generation.current!==token)return;
   const kind:Result["kind"]=recognised.verdict??(recognised.quality==="unavailable"?"unavailable":recognised.quality==="usable"&&recognised.text&&expected&&spokenMatch(recognised.text,[expected])?"correct":"uncertain");
   setResult({kind,text:recognised.text??undefined,reason:recognised.reason});if(kind==="correct"||kind==="incorrect")playFeedback(kind,"oral-"+requestId,"production");
  }catch{if(generation.current===token)setResult({kind:"unavailable"});}
  finally{if(generation.current===token){lock.current=false;setBusy(false);}}
 }
 async function authorizeAndCheck(){await markHowToSeenAccount("oral-consent");setConsent(true);void check();}
 // A parent render (including an inline callback) must not publish the same state again.
 useEffect(()=>{
  const next:MeaningFeedback=result??{kind:consent===null||busy?"pending":"idle"};
  const prev=reported.current;
  if(prev?.kind===next.kind&&prev.text===next.text&&prev.reason===next.reason)return;
  reported.current=next;stateSink.current(next);
 },[result,consent,busy]);
 if(consent===null)return null;
 return <div className="lesson-oral-beta">{!consent?<><small>{l("Para verificar se você foi compreendido, a gravação é enviada para análise do sentido. Não diga dados pessoais.","To check you were understood, the recording is sent for a meaning check. Do not say personal details.")} <a href="https://console.groq.com/docs/your-data" target="_blank" rel="noopener noreferrer">{l("Privacidade","Privacy")}</a></small><button type="button" className="secondary" disabled={disabled||busy||!supabase} onClick={authorizeAndCheck}>{l("Autorizar envio e verificar","Allow upload and check")}</button></>:<>
 {busy&&<small role="status">{l("Verificando…","Checking…")}</small>}
 {(result?.kind==="unavailable"||result?.kind==="uncertain"&&!result.text)&&!busy&&<button type="button" className="secondary text-button" disabled={disabled||!supabase} onClick={()=>void check(true)}>{l("Tentar novamente","Try again")}</button>}
</>}
 </div>;
}
