import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {toGuardianWav} from "./lib/guardian-recording";
import type {TargetLocale} from "./lib/study/core";
import type {LessonOralBetaTask} from "./lib/lesson-oral-beta";
import {guardianIntentRevision} from "../supabase/functions/_shared/guardian-intent";
type Result={kind:"correct"|"incorrect"|"uncertain"|"unavailable";text?:string;reason?:string};
// Reuse the local recording only after an affirmative, per-recording send action.
export function LessonOralBeta({recording,task,variant,onBefore,disabled=false}:{recording:Blob;task:LessonOralBetaTask;variant:TargetLocale;onBefore:()=>void;disabled?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[result,setResult]=useState<Result|null>(null);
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
   setResult({kind:d.result,text:typeof d.transcript==="string"?d.transcript:undefined,reason:d.reason});
  }catch{if(generation.current===token)setResult({kind:"unavailable"});}
  finally{if(generation.current===token){lock.current=false;setBusy(false);}}
 }
 return <div className="lesson-oral-beta"><button type="button" className="text-button" aria-expanded={open} disabled={disabled||busy} onClick={()=>setOpen(x=>!x)}>{l("Verificar se fui compreendido · Beta","Check if I was understood · Beta")}</button>
 {open&&<><small>{l("Opcional. Envia esta gravação à Groq para verificar o sentido, não a pronúncia. Não vale nota. Não diga dados pessoais reais.","Optional. Sends this recording to Groq to check meaning, not pronunciation. No score. Do not speak real personal details.")} <a href="https://console.groq.com/docs/your-data" target="_blank" rel="noopener noreferrer">{l("Privacidade","Privacy")}</a></small><button type="button" className="secondary" disabled={disabled||busy||!supabase} onClick={()=>void check()}>{busy?l("Verificando…","Checking…"):l("Autorizar envio e verificar","Allow upload and check")}</button>
 {result&&<div role="status"><strong>{result.kind==="correct"?l("Sentido reconhecido","Meaning recognised"):result.kind==="incorrect"?l("O sentido parece diferente","Meaning seems different"):result.kind==="uncertain"?l("Não conseguimos confirmar","Could not confirm"):result.reason==="daily_limit"||result.reason==="global_limit"?l("Cota da beta atingida","Beta quota reached"):l("Avaliação indisponível","Assessment unavailable")}</strong>{result.text&&<p><small>{l("O sistema ouviu:","System heard:")}</small> <span lang={variant}>{result.text}</span></p>}<small>{l("Você pode continuar normalmente.","You can continue as usual.")}</small></div>}</>}
 </div>;
}
