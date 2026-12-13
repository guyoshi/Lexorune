import {useState} from "react";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {GuardianIntentSpeech} from "./GuardianIntentSpeech";
import {GreetingContext} from "./GreetingContext";
import {contextualGreetingActivities,contextualGreetingPrompt,contextualGreetingRevision,greetingContext} from "./lib/worlds/island/greeting-context";
import type {TargetLocale} from "./lib/study/core";
type Result={verdict:"correct"|"inconclusive";ruleVerdict?:string;reason:string;quality?:string;elapsedMs?:number;official:false;pronunciation:"not-assessed"};
type RecordRow={step:string;mode:string;result:Result;expected:string};
export function StudioLessonOralPilot({variant}:{variant:TargetLocale}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[mode,setMode]=useState<"transfer"|"retention">("transfer"),[index,setIndex]=useState(0),[result,setResult]=useState<Result|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[rows,setRows]=useState<RecordRow[]>([]);
 const tasks=contextualGreetingActivities(variant,mode).filter(a=>a.kind==="repeat"),task=tasks[index]??tasks[0];
 async function send(wav:Blob):Promise<"recorded"|"retry">{
  if(!supabase||busy||!task)return "retry";setBusy(true);setError("");setResult(null);
  try{
   const form=new FormData();form.set("confirm","true");form.set("request",crypto.randomUUID());form.set("locale",variant);form.set("mode",mode);form.set("step",task.id);form.set("revision",contextualGreetingRevision);form.set("audio",wav,"recording.wav");
   const r=await supabase.functions.invoke("lesson-oral-pilot",{body:form});
   if(r.error){let reason="unavailable";try{const d=await r.error.context?.json();if(d?.error==="pilot_disabled")reason="pilot_disabled";if(d?.error==="quota_or_busy"||d?.error==="provider_rate_limit")reason="quota";}catch{}setError(reason);return "retry";}
   const d=r.data as Result;if(!d||d.official!==false||d.pronunciation!=="not-assessed"||!["correct","inconclusive"].includes(d.verdict))throw Error("invalid response");
   setResult(d);setRows(old=>[...old,{step:task.id,mode,result:d,expected:""}]);return d.verdict==="correct"?"recorded":"retry";
  }catch{setError("unavailable");return "retry";}finally{setBusy(false);}
 }
 function exportRows(){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify({variant,revision:contextualGreetingRevision,official:false,rows},null,2)],{type:"application/json"}));a.href=url;a.download="lexorune-greeting-oral-calibration.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <details className="studio-card"><summary>{l("Calibrar fala real de Cumprimentos","Calibrate real Greetings speech")}</summary><p className="hint">{l("Somente criador, sem progresso. Usa áudio real, uma transcrição Groq por tentativa quando o piloto gratuito estiver autorizado. Limite 12 por dia e 100 no total. Sem nota de pronúncia.","Creator only, no progress. Uses real audio, one Groq transcription per attempt when the free pilot is authorised. Limit 12 per day and 100 total. No pronunciation score.")}</p>
 <label>{l("Etapa","Stage")}<select disabled={busy} value={mode} onChange={e=>{setMode(e.target.value as typeof mode);setIndex(0);setResult(null);setError("");}}><option value="transfer">{l("Desafio","Challenge")}</option><option value="retention">{l("Revisão","Review")}</option></select></label>
 <label>{l("Tarefa oral","Speaking task")}<select disabled={busy} value={index} onChange={e=>{setIndex(Number(e.target.value));setResult(null);setError("");}}>{tasks.map((a,i)=><option key={a.id} value={i}>{i+1} · {contextualGreetingPrompt(variant,mode,a,locale)}</option>)}</select></label>
 {task&&<><GreetingContext cue={greetingContext(task.chunk.id,variant,mode,task.kind,task.id.endsWith(".extra"))}/><p>{contextualGreetingPrompt(variant,mode,task,locale)}</p><GuardianIntentSpeech key={task.id+":"+variant} variant={variant} form={0} ordinal={0} beta pilotSubmit={send} onBefore={()=>{setResult(null);setError("");}} onResult={()=>{}}/></>}
 {error&&<p role="alert">{error==="pilot_disabled"?l("Piloto de áudio ainda bloqueado no servidor.","Audio pilot still locked on the server."):error==="quota"?l("Limite ou serviço ocupado. Nenhuma aprovação.","Limit reached or service busy. No approval."):l("Não conseguimos confirmar o resultado.","Could not confirm the result.")}</p>}
 {result&&<p role="status">{result.verdict==="correct"?l("Intenção reconhecida","Intent recognised"):l("Inconclusiva","Inconclusive")} · {result.reason}{result.ruleVerdict?" · "+result.ruleVerdict:""}</p>}
 {rows.length>0&&<><p>{l("Compare cada tentativa com sua avaliação humana.","Compare each attempt with your human judgement.")}</p>{rows.map((r,i)=><label key={i}>{i+1} · {r.step.split(".").slice(-2).join(".")} · {r.result.verdict}<select value={r.expected} onChange={e=>setRows(old=>old.map((x,j)=>j===i?{...x,expected:e.target.value}:x))}><option value="">{l("Não revisada","Not reviewed")}</option><option value="correct">{l("Adequada","Appropriate")}</option><option value="incorrect">{l("Inadequada","Inappropriate")}</option><option value="inconclusive">{l("Inconclusiva","Inconclusive")}</option></select></label>)}<button className="secondary" onClick={exportRows}>{l("Exportar resultados sem áudio","Export results without audio")}</button></>}
 </details>;
}
