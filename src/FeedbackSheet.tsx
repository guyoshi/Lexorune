import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {useBackLayer} from "./lib/use-back-history";
import {feedbackAvailable,feedbackCategories,feedbackFaces,sendFeedback,useFeedbackAvailable} from "./lib/feedback";
import type {FeedbackCategory} from "./lib/feedback";
type Where={context?:string;phase?:string;variant?:string};
/** Small bottom sheet: optional 1-5 face rating, category chips and an optional note. */
export function FeedbackSheet({context,phase,variant,initialRating=null,onClose}:Where&{initialRating?:number|null;onClose:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [rating,setRating]=useState<number|null>(initialRating),[category,setCategory]=useState<FeedbackCategory>("suggestion"),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[status,setStatus]=useState<"idle"|"sent"|"error">("idle");
 const lock=useRef(false),request=useRef<string|null>(null),close=useRef(onClose);close.current=onClose;
 useBackLayer(1,()=>{if(busy)return false;close.current();return true;},95);
 useEffect(()=>{if(status!=="sent")return;const t=setTimeout(()=>close.current(),1400);return()=>clearTimeout(t);},[status]);
 const names:Record<FeedbackCategory,string>={suggestion:l("Sugestão","Suggestion"),bug:l("Problema","Problem"),exercise:l("Exercício","Exercise"),grading:l("Correção","Grading"),praise:l("Gostei","Liked it"),other:l("Outro","Other")};
 const ready=!!message.trim()||rating!==null;
 async function send(){if(lock.current||!ready)return;lock.current=true;setBusy(true);setStatus("idle");request.current??=crypto.randomUUID();
  try{const ok=await sendFeedback({id:request.current,category,message,rating,phase,variant,context});if(!ok)throw Error();setStatus("sent");}catch{setStatus("error");}finally{lock.current=false;setBusy(false);}}
 return <div className="feedback-overlay" data-no-page-swipe role="presentation" onClick={e=>{if(e.target===e.currentTarget&&!busy)onClose();}}>
  <section className="feedback-sheet" role="dialog" aria-modal="true" aria-label={l("Feedback para a equipe","Feedback for the team")}>
   {status==="sent"?<p className="feedback-thanks" role="status">{l("Obrigado! Isso ajuda a melhorar o Lexorune.","Thank you! This helps improve Lexorune.")}</p>:<>
    <div className="feedback-head"><strong>{l("Como está sendo?","How is it going?")}</strong><button type="button" className="feedback-x" disabled={busy} aria-label={l("Fechar","Close")} onClick={onClose}>✕</button></div>
    <div className="feedback-faces" role="radiogroup" aria-label={l("Sua nota","Your rating")}>{feedbackFaces.map((f,i)=><button key={f} type="button" role="radio" aria-checked={rating===i+1} aria-label={String(i+1)} className={rating===i+1?"on":""} disabled={busy} onClick={()=>{setRating(rating===i+1?null:i+1);request.current=null;}}>{f}</button>)}</div>
    <div className="feedback-chips" role="group" aria-label={l("Sobre o quê?","What about?")}>{feedbackCategories.map(c=><button key={c} type="button" aria-pressed={category===c} className={category===c?"on":""} disabled={busy} onClick={()=>{setCategory(c);request.current=null;}}>{names[c]}</button>)}</div>
    <textarea rows={3} maxLength={500} value={message} disabled={busy} aria-label={l("Seu feedback","Your feedback")} placeholder={l("Conte o que achou, o que travou ou o que melhorar (opcional)","Tell us what you thought, what got stuck or what to improve (optional)")} onChange={e=>{setMessage(e.currentTarget.value);request.current=null;}}/>
    <small>{l("Vai para a equipe, não para a IA. Não inclua dados pessoais.","Goes to the team, not AI. Avoid personal details.")}</small>
    {status==="error"&&<p role="alert">{l("Não foi enviado. Tente novamente.","Not sent. Please try again.")}</p>}
    <button type="button" className="feedback-send" disabled={busy||!ready} onClick={()=>void send()}>{busy?l("Enviando…","Sending…"):l("Enviar","Send")}</button>
   </>}
  </section></div>;
}
/** Very quiet round button; hidden until the feedback service is available. */
export function FeedbackDot({context,phase,variant,className=""}:Where&{className?:string}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [available,setAvailable]=useState(false),[open,setOpen]=useState(false);
 useEffect(()=>useFeedbackAvailable(setAvailable),[]);
 if(!available)return null;
 return <>{<button type="button" data-sfx="none" className={"feedback-dot "+className} aria-label={l("Enviar feedback","Send feedback")} title={l("Enviar feedback","Send feedback")} onClick={e=>{e.stopPropagation();setOpen(true);}}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg></button>}{open&&<FeedbackSheet context={context} phase={phase} variant={variant} onClose={()=>setOpen(false)}/>}</>;
}
/** End-of-lesson prompt: tap a face to rate in one tap, then optionally add a note. */
export function LessonRating({phase,variant}:{phase?:string;variant?:string}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [available,setAvailable]=useState(false),[sent,setSent]=useState<number|null>(null),[more,setMore]=useState(false);
 useEffect(()=>useFeedbackAvailable(setAvailable),[]);
 if(!available)return null;
 async function rate(n:number){setSent(n);try{await sendFeedback({id:crypto.randomUUID(),category:"praise",message:"",rating:n,phase,variant,context:"lesson-end"});}catch{}}
 return <div className="lesson-rating" data-no-page-swipe>{sent===null?<><span>{l("Como foi esta aula?","How was this lesson?")}</span><div className="feedback-faces small">{feedbackFaces.map((f,i)=><button key={f} type="button" aria-label={String(i+1)} onClick={()=>void rate(i+1)}>{f}</button>)}</div></>:<span role="status">{l("Obrigado!","Thank you!")} <button type="button" className="product-feedback-link" onClick={()=>setMore(true)}>{l("Quer contar mais?","Want to tell us more?")}</button></span>}{more&&<FeedbackSheet context="lesson-end" phase={phase} variant={variant} initialRating={sent} onClose={()=>setMore(false)}/>}</div>;
}
export {feedbackAvailable};
