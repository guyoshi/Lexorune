import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
import {invokeStudio} from "./lib/studio-access";
import {contentReportStatuses,reportReasonLabel} from "./lib/content-report";
import type {ContentReport,ReportKind,ContentReportStatus} from "./lib/content-report";
type Group={kind:ReportKind;asset:string;count:number;last_at:string;status:ContentReportStatus};
type Detail={id:string;report_data:ContentReport;message:string;created_at:string;review_status:ContentReportStatus};
export function StudioContentReports(){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,eng:string)=>en?eng:pt;
 const [groups,setGroups]=useState<Group[]>([]),[total,setTotal]=useState(0),[offset,setOffset]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState(false),[selected,setSelected]=useState<Group|null>(null),[details,setDetails]=useState<Detail[]>([]),[detailTotal,setDetailTotal]=useState(0),[detailOffset,setDetailOffset]=useState(0);
 const states:Record<ContentReportStatus,string>={pending:l("Pendente","Pending"),reviewing:l("Em análise","In review"),resolved:l("Resolvido","Resolved")};
 const kinds:Record<ReportKind,string>={video:l("Vídeo","Video"),image:l("Imagem","Image"),exercise:l("Exercício / correção","Exercise / grading")};
 async function load(n:number){setBusy(true);setError(false);try{const r=await invokeStudio({action:"content_feedback_groups",offset:n});if(r.error||r.data?.admin!==true||!Array.isArray(r.data.report?.groups))throw Error();setGroups(r.data.report.groups);setTotal(r.data.report.total);setOffset(n);}catch{setError(true);}finally{setBusy(false);}}
 async function show(g:Group,n=0){setBusy(true);setError(false);setSelected(g);setDetails([]);setDetailTotal(0);try{const r=await invokeStudio({action:"content_feedback_details",kind:g.kind,asset:g.asset,offset:n});if(r.error||r.data?.admin!==true||!Array.isArray(r.data.report?.rows))throw Error();setDetails(r.data.report.rows);setDetailTotal(r.data.report.total);setDetailOffset(n);}catch{setError(true);}finally{setBusy(false);}}
 async function change(g:Group,status:ContentReportStatus){setBusy(true);setError(false);try{const r=await invokeStudio({action:"content_feedback_status",kind:g.kind,asset:g.asset,status,through:g.last_at});if(r.error||r.data?.saved!==true)throw Error();setSelected(null);await load(offset);}catch{setError(true);setBusy(false);}}
 async function remove(id:string){if(!selected||!window.confirm(l("Apagar este relato?","Delete this report?")))return;setBusy(true);setError(false);try{const r=await invokeStudio({action:"product_feedback_delete",id,confirm:true});if(r.error||r.data?.deleted!==true)throw Error();setSelected(null);await load(0);}catch{setError(true);setBusy(false);}}
 useEffect(()=>{void load(0);},[]);
 return <div className="studio-report-group"><button className="secondary" disabled={busy} onClick={()=>{setSelected(null);void load(0);}}>{l("Atualizar","Refresh")}</button>
 {error&&<p role="alert">{l("Não foi possível consultar ou salvar os relatos.","Could not load or save reports.")}</p>}
 {busy&&<p role="status">{l("Carregando…","Loading…")}</p>}
 {!busy&&!error&&!selected&&!groups.length&&<p>{l("Nenhum relato de conteúdo.","No content reports.")}</p>}
 {!selected?<>
 {groups.map(g=><article className="quality-sample studio-report-group" key={g.kind+":"+g.asset}><strong>{kinds[g.kind]} · {g.count} {l("relato(s)","report(s)")}</strong><small>{g.asset} · {states[g.status]} · {new Date(g.last_at).toLocaleString(locale)}</small><button className="secondary" disabled={busy} onClick={()=>void show(g)}>{l("Ver relatos","View reports")}</button></article>)}
 <div className="optional-pair"><button className="secondary" disabled={busy||offset===0} onClick={()=>void load(Math.max(0,offset-20))}>{l("Anterior","Previous")}</button><button className="secondary" disabled={busy||offset+20>=total} onClick={()=>void load(offset+20)}>{l("Próxima","Next")}</button></div>
 </>:<><button className="secondary" disabled={busy} onClick={()=>{setSelected(null);void load(offset);}}>{l("Voltar aos grupos","Back to groups")}</button><strong>{kinds[selected.kind]} · {selected.asset}</strong><div className="studio-report-tabs">{contentReportStatuses.map(s=><button type="button" key={s} className="secondary" disabled={busy||s===selected.status} onClick={()=>void change(selected,s)}>{states[s]}</button>)}</div><small>{detailTotal} {l("relatos; novos relatos reabrem o grupo.","reports; new reports reopen the group.")}</small>
 {details.map(r=><article className="quality-sample studio-report-detail" key={r.id}><strong>{reportReasonLabel(r.report_data.kind,r.report_data.reason,en)}</strong><small>{[r.report_data.phase,r.report_data.lesson,r.report_data.item,r.report_data.variant,new Date(r.created_at).toLocaleString(locale),states[r.review_status]].filter(Boolean).join(" · ")}</small>{r.report_data.phrase&&<p lang={r.report_data.variant}>{r.report_data.phrase}</p>}{r.message&&<p>{r.message}</p>}<button className="product-feedback-link" disabled={busy} onClick={()=>void remove(r.id)}>{l("Apagar relato","Delete report")}</button></article>)}
 <div className="optional-pair"><button className="secondary" disabled={busy||detailOffset===0} onClick={()=>void show(selected,Math.max(0,detailOffset-20))}>{l("Anterior","Previous")}</button><button className="secondary" disabled={busy||detailOffset+20>=detailTotal} onClick={()=>void show(selected,detailOffset+20)}>{l("Próxima","Next")}</button></div>
 </>}
 </div>;
}
