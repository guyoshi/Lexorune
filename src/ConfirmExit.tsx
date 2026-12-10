import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
// Toda saída no meio de uma aula passa por esta confirmação. Uso: const exit=useConfirmExit(onExit); onClick={exit.ask} ... {exit.dialog}
export function useConfirmExit(onExit:()=>void,sessionOnly=false){
 const [open,setOpen]=useState(false);
 return {open,ask:()=>setOpen(true),dismiss:()=>setOpen(false),dialog:open?<ConfirmExit sessionOnly={sessionOnly} onStay={()=>setOpen(false)} onLeave={()=>{setOpen(false);onExit();}}/>:null};
}
function ConfirmExit({onStay,onLeave,sessionOnly}:{onStay:()=>void;onLeave:()=>void;sessionOnly:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==="Escape")onStay();};window.addEventListener("keydown",k);return()=>window.removeEventListener("keydown",k);},[onStay]);
 return <div className="confirm-backdrop" onClick={onStay}><div className="confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onClick={e=>e.stopPropagation()}>
  <h3 id="confirm-title">{l("Sair da aula?","Leave the lesson?")}</h3><p>{sessionOnly?l("Seu progresso fica salvo nesta sessão de teste.","Progress is kept in this test session."):l("Seu progresso até aqui fica salvo.","Your progress so far is saved.")}</p>
  <button type="button" autoFocus onClick={onStay}>{l("Continuar aula","Keep going")}</button><button type="button" className="secondary" onClick={onLeave}>{l("Sair","Leave")}</button></div></div>;
}
