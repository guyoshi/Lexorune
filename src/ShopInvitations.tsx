import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {useUi} from "./lib/i18n";
import {useBackLayer} from "./lib/use-back-history";
import {RuneIcon} from "./RuneIcon";
import {ownerForShop} from "./lib/sanctuary/shop-owners";
import {local} from "./lib/npc/model";
import type {NpcLocale} from "./lib/npc/model";
import {invitationGreeting,invitationOptions,shopInvitations} from "./lib/sanctuary/shop-unlock";
import type {ShopId} from "./lib/sanctuary/shop-unlock";
import type {InvitationState} from "./lib/sanctuary/shop-invitations-account";
export function ShopInvitations({state,target,onAccept,onRetry}:{state:InvitationState|null;target:string;onAccept:(shop:ShopId)=>Promise<boolean>;onRetry:()=>Promise<void>}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,en:string)=>en?en:pt;
 const [open,setOpen]=useState(false),[selected,setSelected]=useState<ShopId|null>(null),[greeted,setGreeted]=useState(false),[wrong,setWrong]=useState(false),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false),[success,setSuccess]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),lock=useRef(false),trigger=useRef<HTMLButtonElement>(null);
 const owner=(shop:ShopId)=>ownerForShop(shop),name=(shop:ShopId)=>local(owner(shop).name,target as NpcLocale),species=(shop:ShopId)=>local(owner(shop).species,en?"en-GB":"pt-BR");
 const choices=state?invitationOptions(state.evidence,state.opened):[],candidate=shopInvitations.find(m=>m.shop===selected),label=l("Convidar moradores","Invite residents");
 function reset(){setSelected(null);setGreeted(false);setWrong(false);setFailed(false);setSuccess(false);}
 function dismiss(){if(lock.current)return;dialog.current?.close();setOpen(false);reset();trigger.current?.focus();}
 useEffect(()=>{if(open&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[open]);
 useBackLayer(open?1:0,()=>{dismiss();return true;},120);
 async function accept(){
  if(!candidate||!greeted||lock.current||!choices.some(x=>x.shop===candidate.shop))return;
  lock.current=true;setBusy(true);setFailed(false);
  try{if(await onAccept(candidate.shop))setSuccess(true);else setFailed(true);}catch{setFailed(true);}finally{lock.current=false;setBusy(false);}
 }
 async function retry(){if(lock.current)return;lock.current=true;setBusy(true);try{await onRetry();}finally{setBusy(false);lock.current=false;}}
 const greet=invitationGreeting(target),alternatives=selected&&shopInvitations.findIndex(x=>x.shop===selected)%2===0?[greet.correct,greet.other]:[greet.other,greet.correct];
 return <><button type="button" ref={trigger} className="shop-invite-trigger" aria-label={label+(choices.length?" · "+choices.length:"")} title={label} onClick={()=>{reset();setOpen(true);}}><RuneIcon name="chat"/>{choices.length>0&&<span className="shop-invite-badge" aria-hidden="true">{choices.length}</span>}</button>
 {open&&createPortal(<dialog className="shop-invite-dialog" ref={dialog} aria-labelledby="shop-invite-title" onCancel={ev=>{ev.preventDefault();ev.stopPropagation();dismiss();}}>
 <header><h2 id="shop-invite-title">{success?l("Novo morador!","New resident!"):candidate?(name(candidate.shop)+" · "+candidate.title[en?1:0]):label}</h2><button className="secondary shop-invite-close" type="button" aria-label={l("Fechar","Close")} disabled={busy} onClick={dismiss}><RuneIcon name="close"/></button></header>
 {success?<><p>{l("O estabelecimento já está na Lexovila. Passe por lá quando quiser.","The establishment is now in Lexoville. Visit whenever you like.")}</p><button type="button" onClick={dismiss}>{l("Voltar à Lexovila","Back to Lexoville")}</button></>:candidate?<><div className="shop-invite-selected"><img src={candidate.portrait??`/worlds/02-village/lexovila/buildings/${candidate.shop}.webp`} alt=""/><p>{greeted?l("Convide o morador para abrir seu estabelecimento.","Invite the resident to open their establishment."):l("Cumprimente o futuro morador no idioma que você está aprendendo.","Greet the future resident in the language you are learning.")}</p></div>
 {!greeted?<div className="shop-mission-choices">{alternatives.map(answer=><button type="button" key={answer} lang={target} onClick={()=>{setWrong(answer!==greet.correct);if(answer===greet.correct)setGreeted(true);}}>{answer}</button>)}{wrong&&<p role="status">{l("Tente um cumprimento.","Try a greeting.")}</p>}</div>:<button type="button" disabled={busy} onClick={()=>void accept()}>{busy?l("Convidando…","Inviting…"):l("Convidar","Invite")}</button>}
 {failed&&<p role="alert">{l("Não conseguimos confirmar o convite. Tente novamente.","We could not confirm the invitation. Please try again.")}</p>}<button type="button" className="secondary" disabled={busy} onClick={reset}>{l("Voltar à lista","Back to list")}</button></>:<>
 {!state?<><p role="status">{l("Não conseguimos consultar os convites.","We could not check invitations.")}</p><button type="button" disabled={busy} onClick={()=>void retry()}>{l("Tentar novamente","Try again")}</button></>:<><p>{choices.length?l("Escolha quem você quer convidar primeiro.","Choose whom to invite first."):l("Novos convites aparecem conforme você aprende.","New invitations appear as you learn.")}</p><div className="shop-invitation-grid">{shopInvitations.map(m=>{const done=state.opened.includes(m.shop),enabled=choices.some(x=>x.shop===m.shop),eligible=state.available.includes(m.shop);return <button key={m.shop} className="secondary" type="button" disabled={!enabled} data-state={done?"opened":enabled?"available":"locked"} onClick={()=>{setSelected(m.shop);setWrong(false);setGreeted(false);}}><img src={m.portrait??`/worlds/02-village/lexovila/buildings/${m.shop}.webp`} alt="" loading="lazy"/><strong>{name(m.shop)}</strong><small>{species(m.shop)} · {m.title[en?1:0]}</small><span><RuneIcon name={done?"check":enabled?"play":"lock"}/>{done?l("Na vila","In town"):enabled?l("Convidar","Invite"):eligible?l("Em breve","Next invitation"):l("Bloqueado","Locked")}</span></button>;})}</div></>}</>}
 </dialog>,document.body)}</>;
}
