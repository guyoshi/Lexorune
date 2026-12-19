import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
import {invokeStudio} from "./lib/studio-access";
import {StudioContentReports} from "./StudioContentReports";
import {Icon} from "./Icon";
import {feedbackFaces} from "./lib/feedback";
type Report={id:string;category:string;message:string;phase:string|null;variant:string|null;context?:string|null;rating?:number|null;created_at:string};
export function StudioProductFeedback(){
 const {locale}=useUi(),en=locale==="en-GB",[tab,setTab]=useState<"content"|"general">("content");
 return <section className="studio-card"><h3>{en?"Learner feedback":"Feedback dos alunos"}</h3><div className="studio-report-tabs"><button className="secondary" aria-pressed={tab==="content"} onClick={()=>setTab("content")}>{en?"Content reports":"Relatos de conteúdo"}</button><button className="secondary" aria-pressed={tab==="general"} onClick={()=>setTab("general")}>{en?"General feedback":"Feedback geral"}</button></div>{tab==="content"?<StudioContentReports/>:<GeneralFeedback/>}</section>;
}
function GeneralFeedback(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [rows,setRows]=useState<Report[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(false),[offset,setOffset]=useState(0);
 async function load(n:number){setBusy(true);setError(false);try{const r=await invokeStudio({action:"product_feedback_list",offset:n});if(r.error||r.data?.admin!==true||!Array.isArray(r.data.rows))throw Error();setRows(r.data.rows);setOffset(n);}catch{setError(true);setRows([]);}finally{setBusy(false);}}
 useEffect(()=>{void load(0);},[]);
 async function remove(id:string){if(busy||!window.confirm(l("Apagar este feedback?","Delete this feedback?")))return;setBusy(true);try{const r=await invokeStudio({action:"product_feedback_delete",id,confirm:true});if(r.error||r.data?.deleted!==true)throw Error();await load(offset);}catch{setError(true);}finally{setBusy(false);}}
 const names:Record<string,string>={bug:l("Problema técnico","Technical issue"),exercise:l("Exercício","Exercise"),grading:l("Correção","Grading"),suggestion:l("Sugestão","Suggestion"),praise:l("Gostei","Liked it"),other:l("Outro","Other")};
 const general=rows.filter(r=>r.context!=="content-report-v1");
 return <div><button className="secondary" disabled={busy} onClick={()=>void load(0)}>{l("Atualizar","Refresh")}</button>{error?<p role="status">{l("Serviço indisponível ou ainda não instalado.","Service unavailable or not installed yet.")}</p>:busy?<p role="status">{l("Carregando…","Loading…")}</p>:!general.length?<p>{l("Nenhum feedback geral nesta página.","No general feedback on this page.")}</p>:general.map(r=><article className="quality-sample" key={r.id}><strong>{r.rating?<><Icon name={feedbackFaces[r.rating-1]} size="inline"/> </>:""}{names[r.category]??r.category}</strong><small>{[r.context,r.phase,r.variant,new Date(r.created_at).toLocaleDateString(locale)].filter(Boolean).join(" · ")}</small>{r.message&&<p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{r.message}</p>}<button className="product-feedback-link" disabled={busy} onClick={()=>void remove(r.id)}>{l("Apagar","Delete")}</button></article>)}<div className="optional-pair"><button className="secondary" disabled={busy||offset===0} onClick={()=>void load(Math.max(0,offset-20))}>{l("Anterior","Previous")}</button><button className="secondary" disabled={busy||rows.length<20} onClick={()=>void load(offset+20)}>{l("Próxima","Next")}</button></div></div>;
}
