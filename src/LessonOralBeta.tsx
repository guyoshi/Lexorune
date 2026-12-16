import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {playFeedback} from "./lib/sfx";
import {supabase} from "./lib/supabase";
import {toGuardianWav} from "./lib/guardian-recording";
import type {TargetLocale} from "./lib/study/core";
import type {LessonOralBetaTask} from "./lib/lesson-oral-beta";
import {guardianIntentRevision} from "../supabase/functions/_shared/guardian-intent";
type Result={kind:"correct"|"incorrect"|"uncertain"|"unavailable";text?:string;reason?:string};
// Reuse the local recording only after an affirmative, per-recording send action.
export function LessonOralBeta({recording,task,variant,onBefore,disabled=false}:{recording:Blob;task:LessonOralBetaTask;variant:TargetLocale;onBefore:()=>void;disabled?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [busy,setBusy]=useState(false),[result,setResult]=useState<Result|null>(null);
 const generation=useRef(0),lock=useRef(false);
 useEffect(()=>()=>{generation.current++;},[]);
 async function check(){
  if(!supabase||lock.current||disabled)return;
  lock.current=true;setBusy(true);setResult(null);onBefore();const token=++generation.current;
  try{
   const audio=await toGuardianWav(recording);if(generation.current!==token)return;
   const body=new FormData();body.set("action","guardian-transcribe");body.set("confirm","true");body.set("requestId",crypto.randomUUID());body.set("guardianForm",String(task.form));body.set("guardianOrdinal",String(task.ordinal));body.set("guardianLocale",variant);body.set("audio",audio,"answer.wav");
   const r=await supabase.functions.invoke("guardian-audio-beta",{body});if(generation.current!==token)return;
   if(r.error){let reason="";try{const e=await r.error.context?.json();if(typeof e?.error==="string")reason=e.error;}catch{}if(generation.current===token)setResult({kind:"unavailable",reason});return;}
   const d=r.data;if(d?.official!==false||d?.rubric!==guardianIntentRevision||!["correct","incorrect","uncertain"].includes(d?.result))throw Error("invalid beta response");
   setResult({kind:d.result,text:typeof d.transcript==="string"?d.transcript:undefined,reason:d.reason});playFeedback(d.result==="correct"?"correct":d.result==="incorrect"?"incorrect":"note","oral-"+token,"production");
  }catch{if(generation.current===token)setResult({kind:"unavailable"});}
  finally{if(generation.current===token){lock.current=false;setBusy(false);}}
 }
 const icon=result?(result.kind==="correct"?"check":result.kind==="incorrect"?"reviewagain":"info"):null;
 return <div className="lesson-oral-beta"><small>{l("Para verificar se você foi compreendido, a gravação é enviada para análise do sentido. Não diga dados pessoais.","To check you were understood, the recording is sent for a meaning check. Do not say personal details.")} <a href="https://console.groq.com/docs/your-data" target="_blank" rel="noopener noreferrer">{l("Privacidade","Privacy")}</a></small><button type="button" className="secondary" disabled={disabled||busy||!supabase} onClick={()=>void check()}>{busy?l("Verificando…","Checking…"):l("Autorizar envio e verificar","Allow upload and check")}</button>
 {result&&<div role="status" className={"lesson-oral-result lesson-oral-"+result.kind}><strong>{icon&&<RuneIcon name={icon}/>} {result.kind==="correct"?l("Muito bem! Você foi compreendido.","Well done! You were understood."):result.kind==="incorrect"?l("O sentido parece diferente. Compare com o exemplo.","Meaning seems different. Compare with the example."):result.kind==="uncertain"?l("Não deu para confirmar. Isso não significa que você errou.","Could not confirm. That does not mean you were wrong."):result.reason==="daily_limit"||result.reason==="global_limit"?l("Limite de verificações atingido por hoje.","Check limit reached for today."):l("Verificação indisponível agora.","Check unavailable right now.")}</strong>{result.text&&<p><small>{l("O sistema ouviu:","System heard:")}</small> <span lang={variant}>{result.text}</span></p>}</div>}
 </div>;
}
