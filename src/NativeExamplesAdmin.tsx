import {useState} from "react";
import {useUi} from "./lib/i18n";
import {earlyPhases} from "./lib/early-island";
import {nativeVariants,researchQueries,youGlishIntegration,approvedNativeClips,nativeClipFor} from "./lib/native-examples";
import {sourceLeads,greetingMediaQueue,createEditorialDraft} from "./lib/native-media-research";
import type {EditorialDraft} from "./lib/native-media-research";
import type {TargetLocale} from "./lib/study/core";
export function NativeExamplesAdmin(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<TargetLocale>("es-ES"),[phase,setPhase]=useState("island.greet"),[candidate,setCandidate]=useState(true);
 const [selected,setSelected]=useState(""),[url,setUrl]=useState(""),[notes,setNotes]=useState(""),[drafts,setDrafts]=useState<EditorialDraft[]>([]),[error,setError]=useState(false);
 const rows=researchQueries(variant,phase,candidate&&phase==="island.greet"?"candidate":"legacy");
 const queue=greetingMediaQueue(),ready=queue.filter(q=>!!nativeClipFor(q)).length;
 const chosen=rows.find(r=>r.chunk===selected)??rows[0];
 function addDraft(){if(!chosen)return;const draft=createEditorialDraft(chosen,url,notes);if(!draft){setError(true);return;}setDrafts(old=>old.some(x=>x.variant===draft.variant&&x.phase===draft.phase&&x.chunk===draft.chunk&&x.revision===draft.revision&&x.sourceUrl===draft.sourceUrl)?old:[...old,draft]);setUrl("");setNotes("");setError(false);}
 function exportQueue(){const data={schema:"lexorune-native-editorial-v1",status:"research-only",queue,drafts};const link=document.createElement("a");const blobUrl=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));link.href=blobUrl;link.download="lexorune-vozes-do-mundo-revisao.json";link.click();setTimeout(()=>URL.revokeObjectURL(blobUrl),1000);}
 return <section className="studio-card"><h3>{l("Vozes do Mundo","Voices of the World")}</h3>
 <p className="hint">{l("Aula-modelo: Cumprimentos. Pesquise e catalogue uma vez; reaproveite exemplos revisados em outras aulas. Sem chamadas automáticas a serviços externos.","Reference lesson: Greetings. Research and catalogue once; reuse reviewed examples in other lessons. No automatic external service calls.")}</p>
 <p><strong>{ready}/{queue.length}</strong> {l("expressões/variantes com vídeo aprovado na aula candidata","candidate lesson expression/variety pairs with approved video")}</p>
 <p className="hint">{l("YouGlish: autorização comercial e mobile pendente. Filmot: pesquisa externa; termos e custos da API ainda a verificar. Acervos abertos exigem revisão do material individual.","YouGlish: commercial and mobile permission pending. Filmot: external research; API terms and costs still to verify. Open collections require individual media review.")}</p>
 <p><a href={youGlishIntegration.contact} target="_blank" rel="noopener noreferrer">{l("Solicitar autorização","Request permission")}</a> · <a href={youGlishIntegration.docs} target="_blank" rel="noopener noreferrer">API</a></p>
 <div className="optional-pair"><label>{l("Fase","Stage")}<select value={phase} onChange={e=>{setPhase(e.target.value);setCandidate(e.target.value==="island.greet");setSelected("");}}>{earlyPhases.map(p=><option key={p.id} value={p.id}>{p.title[locale==="en-GB"?"en":"pt"]}</option>)}</select></label><label>{l("Variante","Variety")}<select value={variant} onChange={e=>{setVariant(e.target.value as TargetLocale);setSelected("");}}>{nativeVariants.map(v=><option key={v}>{v}</option>)}</select></label></div>
 {phase==="island.greet"&&<label className="toggle"><input type="checkbox" checked={candidate} onChange={e=>{setCandidate(e.target.checked);setSelected("");}}/>{l("Currículo candidato (não publicado)","Candidate curriculum (unreleased)")}</label>}
 {rows.map(r=><div className="media-admin-row" key={r.chunk}><strong lang={variant}>{r.phrase}</strong><small>{r.variant} · {r.accent.toUpperCase()} · {nativeClipFor(r)?l("Aprovado","Approved"):phase==="island.greet"&&["hello","bye"].includes(r.chunk)?l("Prioridade inicial","Initial priority"):l("A pesquisar","To research")}</small><details><summary>{l("Fontes para pesquisar","Research sources")}</summary>{sourceLeads(r).map(s=><p key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> · <a href={s.rightsUrl} target="_blank" rel="noopener noreferrer">{l("Direitos","Rights")}</a><br/>{locale==="en-GB"?s.noteEn:s.notePt}</p>)}</details></div>)}
 <h4>{l("Cadastrar candidato","Register a candidate")}</h4>
 <label>{l("Expressão","Expression")}<select value={chosen?.chunk??""} onChange={e=>setSelected(e.target.value)}>{rows.map(r=><option key={r.chunk} value={r.chunk}>{r.phrase}</option>)}</select></label>
 <label>{l("Link do vídeo ou fonte","Video or source link")}<input type="url" maxLength={2048} value={url} onChange={e=>setUrl(e.target.value)}/></label>
 <label>{l("Notas: licença, falante, trecho e transcrição","Notes: licence, speaker, segment and transcript")}<textarea rows={2} maxLength={500} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
 <p className="hint">{l("Não inclua dados pessoais ou links privados. Rascunhos só nesta sessão; exporte antes de sair. Nenhum cadastro publica um vídeo.","Do not include personal data or private links. Drafts are session-only; export before leaving. Registration does not publish a video.")}</p>
 <button type="button" className="secondary" disabled={!chosen||!url.trim()} onClick={addDraft}>{l("Adicionar à lista de revisão","Add to review list")}</button>{error&&<p role="alert">{l("Use um endereço HTTPS público válido.","Use a valid public HTTPS address.")}</p>}
 {drafts.map((d,i)=><div className="media-admin-row" key={d.variant+":"+d.phase+":"+d.chunk+":"+d.revision+":"+d.sourceUrl}><strong>{d.phrase} · {d.variant}</strong><small>{d.sourceUrl}</small><button type="button" className="secondary" onClick={()=>setDrafts(old=>old.filter((_,j)=>i!==j))}>{l("Remover rascunho","Remove draft")}</button></div>)}
 <button type="button" onClick={exportQueue}>{l("Exportar fila de curadoria (JSON)","Export editorial queue (JSON)")} · {drafts.length} {l("rascunhos","drafts")}</button>
 <p className="hint">{approvedNativeClips.length} {l("vídeos aprovados no catálogo local","approved videos in local catalogue")}</p></section>;
}
