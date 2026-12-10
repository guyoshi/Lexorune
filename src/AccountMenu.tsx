import {useBackLayer} from "./lib/use-back-history";
import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {TargetDisplay} from "./TargetDisplay";
import {RuneIcon} from "./RuneIcon";
import {StudioEntry} from "./StudioEntry";
// Fixed account button in the header (slot #header-actions, rendered by App): switch/new adventure and sign out.
export function AccountMenu({adventures,activeId,onSelect,onNew,onLogout,onStudio,onSettings,settingsCurrent=false}:{adventures:Adventure[];activeId?:string;onSelect:(id:string)=>void;onNew:()=>void;onLogout:()=>void;onStudio?:()=>void;onSettings?:()=>void;settingsCurrent?:boolean}){
 const {t}=useUi();
 const [open,setOpen]=useState(false),[slot,setSlot]=useState<HTMLElement|null>(null),ref=useRef<HTMLDivElement>(null);
 useBackLayer(open?1:0,()=>{setOpen(false);return true;},90);
 useEffect(()=>{setSlot(document.getElementById("header-actions"));},[]);
 useEffect(()=>{if(!open)return;
  const down=(e:PointerEvent)=>{if(ref.current&&!ref.current.contains(e.target as Node))setOpen(false);};
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
  document.addEventListener("pointerdown",down);document.addEventListener("keydown",key);
  return()=>{document.removeEventListener("pointerdown",down);document.removeEventListener("keydown",key);};
 },[open]);
 if(!slot)return null;
 const others=adventures.filter(a=>a.id!==activeId),run=(fn:()=>void)=>()=>{setOpen(false);fn();};
 return createPortal(<div className="account-menu" ref={ref}>
  {onSettings&&<button type="button" className="menu-button header-settings" aria-label={t("Configurações")} title={t("Configurações")} aria-current={settingsCurrent?"page":undefined} onClick={run(onSettings)}><RuneIcon name="settings"/></button>}
  <button type="button" className="menu-button" aria-haspopup="menu" aria-expanded={open} aria-label={t("Menu da conta")} title={t("Menu da conta")} onClick={()=>setOpen(o=>!o)}><RuneIcon name="menu"/></button>
  {open&&<div className="menu-panel" role="menu">
   {others.map(a=><button key={a.id} type="button" role="menuitem" className="secondary" onClick={run(()=>onSelect(a.id))}>{t("Trocar para")} <TargetDisplay code={a.target_locale}/></button>)}
   {adventures.length<2&&<button type="button" role="menuitem" className="secondary icon-action" onClick={run(onNew)}><RuneIcon name="plus"/>{t("Nova aventura")}</button>}
   {onStudio&&<StudioEntry menu onOpen={run(onStudio)}/>}
   <button type="button" role="menuitem" className="secondary icon-action" onClick={run(onLogout)}><RuneIcon name="exit"/>{t("Sair")}</button>
  </div>}
 </div>,slot);
}
