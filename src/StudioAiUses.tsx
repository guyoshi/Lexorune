import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
import {Tip} from "./Tip";
import {invokeNativeAi} from "./StudioNativeAi";
import {aiModels,purposeLabel,purposeModel} from "./lib/ai-uses";
type Row={purpose:string;model?:string|null;created_at:string;reserved_tokens:number;input_tokens:number|null;output_tokens:number|null;status:string;elapsed_ms:number|null};
export function StudioAiUses(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [rows,setRows]=useState<Row[]|null>(null),[error,setError]=useState(false),[busy,setBusy]=useState(false);
 async function load(){setBusy(true);setError(false);try{const r=await invokeNativeAi({action:"status"});setRows(Array.isArray(r.recent)?r.recent:[]);}catch{setError(true);}finally{setBusy(false);}}
 useEffect(()=>{void load();},[]);
 const today=new Date().toISOString().slice(0,10),count=(p:string)=>rows?.filter(r=>r.purpose===p&&r.created_at.slice(0,10)===today).length??0;
 return <section className="studio-card"><h4>{l("Onde cada IA é usada","Where each AI is used")} <Tip kind="info">{l("Uma mensagem escrita no chat gasta 3 chamadas: 1 do GPT-OSS 20B e 2 do Safeguard (antes e depois). Mensagem de voz soma 1 transcrição do Whisper Turbo. Resposta em voz soma 1 geração do Fish. Mensagem que falha por espera ou limite não chega à Groq.","A written chat message costs 3 calls: 1 GPT-OSS 20B and 2 Safeguard (before and after). A voice message adds 1 Whisper Turbo transcription. A voice reply adds 1 Fish generation. A message that fails on wait or limit never reaches Groq.")}</Tip></h4>
 {aiModels.map(m=><div className="studio-card" key={m.id}><strong>{m.name}</strong> <small>{m.provider}</small>{m.uses.map(u=><p key={u.purpose}><small>{l(u.pt,u.en)}{rows&&["chat","daily_greeting","memory_question","lesson_help","phrase_feedback","oral_feedback","prepare_world","question","real_life","create","moderation_input","moderation_output","transcription"].includes(u.purpose)?" · "+count(u.purpose)+" "+l("hoje","today"):""}</small></p>)}</div>)}
 <details><summary>{l("Últimas chamadas registradas","Latest recorded calls")}</summary>{error&&<small role="status">{l("Leitura indisponível. Tente novamente.","Reading unavailable. Try again.")}</small>}{rows&&rows.length===0&&<small>{l("Nenhuma chamada registrada.","No calls recorded.")}</small>}{rows?.map((r,i)=><p key={i}><strong>{purposeLabel(r.purpose,locale)}</strong> <small>{r.model||purposeModel(r.purpose)} · {new Date(r.created_at).toLocaleString(locale)} · {r.status} · {(r.input_tokens??0)+(r.output_tokens??0)||r.reserved_tokens} tokens{r.elapsed_ms!=null?" · "+r.elapsed_ms+" ms":""}</small></p>)}</details>
 <button type="button" className="secondary" disabled={busy} onClick={()=>void load()}>{busy?l("Atualizando…","Refreshing…"):l("Atualizar","Refresh")}</button></section>;
}
