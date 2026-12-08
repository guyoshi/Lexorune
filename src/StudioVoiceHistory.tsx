import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
import {invokeStudio} from "./lib/studio-access";
import type {VoiceRow} from "./lib/studio-voice-types";
export function StudioVoiceHistory({revision,pending,failed,onRetry}:{revision:number;pending:number;failed:number;onRetry:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [open,setOpen]=useState(false),[page,setPage]=useState(0),[rows,setRows]=useState<VoiceRow[]>([]),[count,setCount]=useState(0),[refresh,setRefresh]=useState(0),[loading,setLoading]=useState(false),[error,setError]=useState(false),[busy,setBusy]=useState(false),[editing,setEditing]=useState<string|null>(null),[note,setNote]=useState("");
 const pageSize=20;
 useEffect(()=>{if(!open)return;let live=true;setLoading(true);setError(false);
  void invokeStudio({action:"voice_list",offset:page*pageSize}).then(r=>{
   if(!live)return;if(r.error||!Array.isArray(r.data?.rows))throw Error("history");
   setRows(r.data.rows);setCount(r.data.count);if(page>0&&!r.data.rows.length)setPage(0);
  }).catch(()=>{if(live)setError(true);}).finally(()=>{if(live)setLoading(false);});
  return()=>{live=false;};
 },[open,page,revision,refresh]);
 async function remove(scope:"one"|"session"|"all",id?:string){
  if(busy||pending||failed)return;
  const message=scope==="all"?l("Apagar TODO o histórico técnico do Studio?","Delete ALL Studio technical history?"):scope==="session"?l("Apagar todos os testes desta sessão?","Delete all tests in this session?"):l("Apagar este teste?","Delete this test?");
  if(!window.confirm(message+" "+l("Não pode ser desfeito.","This cannot be undone.")))return;
  setBusy(true);setError(false);try{const r=await invokeStudio({action:"voice_delete",scope,id,confirm:true});if(r.error||r.data?.deleted!==true)throw Error();setPage(0);setRefresh(n=>n+1);}catch{setError(true);}finally{setBusy(false);}
 }
 async function saveNote(id:string){if(busy)return;setBusy(true);setError(false);try{const r=await invokeStudio({action:"voice_note",id,note});if(r.error||r.data?.saved!==true)throw Error();setEditing(null);setRefresh(n=>n+1);}catch{setError(true);}finally{setBusy(false);}}
 return <section className="studio-card"><h3>{l("Histórico de testes de voz","Voice test history")}</h3>
 <small>{pending?l("Salvando","Saving")+" "+pending+"…":failed?l("Há testes ainda não salvos.","Some tests are not saved yet."):revision?l("Resultados técnicos enviados.","Technical results sent."):l("Registro automático ativo no Studio.","Automatic logging active in Studio.")}</small>
 {failed>0&&<><p role="alert">{failed} {l("testes aguardando envio. Não saia do laboratório antes de reenviar.","tests awaiting upload. Do not leave the lab before retrying.")}</p><button className="secondary" disabled={pending>0} onClick={onRetry}>{l("Reenviar resultados","Retry saving results")}</button></>}
 <button type="button" className="secondary" onClick={()=>setOpen(x=>!x)} aria-expanded={open}>{open?l("Fechar histórico","Close history"):l("Abrir histórico","Open history")}</button>
 {open&&<><small>{count} {l("testes registrados · somente administrador · sem áudio","saved tests · admin only · no audio")}</small>
 <button className="secondary" disabled={loading||busy} onClick={()=>setRefresh(n=>n+1)}>{l("Atualizar histórico","Refresh history")}</button>
 <button className="secondary" disabled={!count||busy||pending>0||failed>0||loading} onClick={()=>void remove("all")}>{l("Limpar todo o histórico","Clear all history")}</button>
 {error&&<p role="alert">{l("Não foi possível concluir a operação. Tente novamente.","Could not complete the operation. Try again.")}</p>}
 {loading&&<p role="status">{l("Carregando…","Loading…")}</p>}
 {!loading&&!rows.length&&!error&&<p>{l("Nenhum teste salvo ainda.","No saved tests yet.")}</p>}
 {rows.map(x=><article key={x.id} className="studio-card"><strong>{x.reference} · {x.variant}</strong><small>{new Date(x.created_at).toLocaleString(locale)} · {x.mode} · {x.status}</small><small>{l("Sessão","Session")}: {x.session_id.slice(0,8)} · {l("Gravação","Recording")}: {x.recording_id.slice(0,8)}</small><small>{l("Rigor","Strictness")} {Number(x.rigor).toFixed(2)} · {l("Limiar","Threshold")} {Number(x.threshold).toFixed(2)} · {(x.elapsed_ms/1000).toFixed(2)} s</small>
 {x.result&&<details><summary>{l("Resultado geral","Overall result")}: {x.result.prob.toFixed(3)}</summary>{x.result.words.map((w,i)=><div key={i}><strong>{w.text} {w.prob.toFixed(3)}</strong><small>{w.omitted?l("Possivelmente omitida","Possibly omitted"):w.presentProb!==undefined?l("Presença","Presence")+" "+w.presentProb.toFixed(3):""}</small>{w.phones?.map((q,j)=><small key={j}>{q.ipa}: {q.prob.toFixed(3)}{q.start!==undefined&&q.end!==undefined?" · "+q.start.toFixed(2)+"–"+q.end.toFixed(2)+" s":""}</small>)}</div>)}{x.result.warnings.length>0&&<small>{x.result.warnings.join(", ")}</small>}</details>}
 {editing===x.id?<><label>{l("O que você falou de verdade? (opcional)","What did you actually say? (optional)")}<textarea maxLength={300} value={note} onChange={e=>setNote(e.target.value)}/></label><button disabled={busy} onClick={()=>void saveNote(x.id)}>{l("Salvar observação","Save note")}</button><button className="secondary" onClick={()=>setEditing(null)}>{l("Cancelar","Cancel")}</button></>:<><p>{x.note||l("Sem observação.","No note.")}</p><button className="secondary" onClick={()=>{setEditing(x.id);setNote(x.note);}}>{l("Anotar o que falei","Note what I said")}</button></>}
 <button className="secondary" disabled={busy||pending>0||failed>0} onClick={()=>void remove("one",x.id)}>{l("Apagar teste","Delete test")}</button><button className="secondary" disabled={busy||pending>0||failed>0} onClick={()=>void remove("session",x.session_id)}>{l("Apagar sessão","Delete session")}</button></article>)}
 <div className="studio-header-actions"><button className="secondary" disabled={page===0||loading} onClick={()=>setPage(n=>n-1)}>{l("Anterior","Previous")}</button><button className="secondary" disabled={(page+1)*pageSize>=count||loading} onClick={()=>setPage(n=>n+1)}>{l("Próxima","Next")}</button></div></>}
 </section>;
}
