import {createContext,useContext,useEffect,useLayoutEffect,useRef,useState} from "react";
import type {ContentReportContext,ReportKind,ContentReportTarget} from "./lib/content-report";
import {contentReport,contentReportReasons,validReportAsset} from "./lib/content-report";
import {sendContentReport,useFeedbackAvailable} from "./lib/feedback";
import {useUi} from "./lib/i18n";
import {IconButton} from "./Icon";
import {useBackLayer} from "./lib/use-back-history";
import {RuneIcon} from "./RuneIcon";
export const ContentReportScope=createContext<ContentReportContext|undefined>(undefined);
export function ReportFlag({kind,asset,where,className="",unavailable=false,onOpen,label=false}:{kind:ReportKind;asset:string;where?:ContentReportContext;className?:string;unavailable?:boolean;onOpen?:()=>void;label?:boolean}){
 const inherited=useContext(ContentReportScope),{locale}=useUi(),en=locale==="en-GB";
 const [available,setAvailable]=useState(false),[open,setOpen]=useState(false);
 const trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>useFeedbackAvailable(setAvailable),[]);
 if(!available||!validReportAsset(asset)||!where&&!inherited)return null;
 const title=unavailable?(kind==="video"?(en?"Report unavailable video":"Reportar vídeo indisponível"):(en?"Report unavailable image":"Reportar imagem indisponível")):kind==="video"?(en?"Report video problem":"Reportar problema no vídeo"):kind==="image"?(en?"Report image problem":"Reportar problema na imagem"):(en?"Report an exercise problem":"Reportar problema no exercício");
 return <><button ref={trigger} className={"content-report-flag "+className+(label?" report-with-label":"")} data-sfx="none" data-no-page-swipe type="button" aria-label={title} title={title} onClick={e=>{e.stopPropagation();onOpen?.();setOpen(true);}}><RuneIcon name="flag"/>{label&&<span>{title}</span>}</button>{open&&<ReportDialog key={kind+":"+asset} target={{...inherited,...where,kind,asset}} initialReason={unavailable?"unavailable":""} title={title} onClose={()=>{setOpen(false);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));}}/>}</>;
}
function ReportDialog({target,initialReason,title,onClose}:{target:ContentReportTarget;initialReason:string;title:string;onClose:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [reason,setReason]=useState(initialReason),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[status,setStatus]=useState<"idle"|"sent"|"error">("idle");
 const dialog=useRef<HTMLDialogElement>(null),request=useRef<string|null>(null),lock=useRef(false),close=useRef(onClose);close.current=onClose;
 useLayoutEffect(()=>{const el=dialog.current;if(!el)return;el.showModal();return()=>{if(el.open)el.close();};},[]);
 useBackLayer(1,()=>{if(lock.current)return false;close.current();return true;},100);
 useEffect(()=>{if(status!=="sent")return;const t=setTimeout(()=>close.current(),1400);return()=>clearTimeout(t);},[status]);
 async function send(){const data=contentReport(target,reason);if(!data||lock.current)return;lock.current=true;setBusy(true);setStatus("idle");request.current??=crypto.randomUUID();try{if(!await sendContentReport(request.current,data,message))throw Error();setStatus("sent");}catch{setStatus("error");}finally{lock.current=false;setBusy(false);}}
 return <dialog ref={dialog} className="feedback-sheet content-report-dialog" data-no-page-swipe aria-label={title} onCancel={e=>{e.preventDefault();if(!busy)onClose();}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget&&!busy){const b=e.currentTarget.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)onClose();}}}>
 {status==="sent"?<p className="feedback-thanks" role="status">{l("Obrigado pelo aviso!","Thanks for letting us know!")}</p>:<>
 <div className="feedback-head"><strong>{l("Qual é o problema?","What's the problem?")}</strong><IconButton icon="close" variant="ghost" className="feedback-x" disabled={busy} label={l("Fechar","Close")} onClick={onClose}/></div>
 <div className="content-report-reasons" role="group" aria-label={l("Motivo","Reason")}>{contentReportReasons[target.kind].map(([id,pt,en])=><button type="button" key={id} disabled={busy} aria-pressed={reason===id} className={reason===id?"on":""} onClick={()=>{setReason(id);request.current=null;}}>{l(pt,en)}</button>)}</div>
 <textarea rows={2} maxLength={500} value={message} disabled={busy} aria-label={l("Comentário opcional","Optional comment")} placeholder={l("Comentário (opcional)","Comment (optional)")} onChange={e=>{setMessage(e.currentTarget.value);request.current=null;}}/>
 <small>{l("Enviado à equipe. Não inclua dados pessoais.","Sent to the team. Avoid personal details.")}</small>
 {status==="error"&&<p role="alert">{l("Não foi enviado. Tente novamente.","Not sent. Please try again.")}</p>}
 <button type="button" className="feedback-send" disabled={busy||!reason} onClick={()=>void send()}>{busy?l("Enviando…","Sending…"):l("Enviar","Send")}</button>
 </>}
 </dialog>;
}
