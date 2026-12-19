import {useBackLayer} from "./lib/use-back-history";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {TargetDisplay} from "./TargetDisplay";
import {targetDisplay} from "./lib/target-display";
const flagFiles:Record<string,string>={"en-GB":"gb","en-US":"us","es-ES":"es","es-MX":"mx"};
import {RuneIcon} from "./RuneIcon";
import {SilentToggle} from "./SilentMode";
// Single settings/account menu in the header (slot #header-actions, rendered by App).
export function AccountMenu({adventures,activeId,onSelect,onNew,onLogout,onStudio,onSettings,settingsCurrent=false,showSilent=false}:{adventures:Adventure[];activeId?:string;onSelect:(id:string)=>void;onNew:()=>void;onLogout:()=>void;onStudio?:()=>void;onSettings?:()=>void;settingsCurrent?:boolean;showSilent?:boolean}){
 const {t}=useUi();
 const [open,setOpen]=useState(false),[slot,setSlot]=useState<HTMLElement|null>(null),ref=useRef<HTMLDivElement>(null);
 useBackLayer(open?1:0,()=>{setOpen(false);return true;},90);
 useLayoutEffect(()=>{setSlot(document.getElementById("header-actions"));},[]);
 useEffect(()=>{if(!open)return;
  const down=(e:PointerEvent)=>{if(ref.current&&!ref.current.contains(e.target as Node))setOpen(false);};
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
  document.addEventListener("pointerdown",down);document.addEventListener("keydown",key);
  return()=>{document.removeEventListener("pointerdown",down);document.removeEventListener("keydown",key);};
 },[open]);
 if(!slot)return null;
 const others=adventures.filter(a=>a.id!==activeId),run=(fn:()=>void)=>()=>{setOpen(false);fn();};
 const active=adventures.find(a=>a.id===activeId),activeTarget=active?.target_locale;
 return createPortal(<div className="account-menu" ref={ref}>
  {activeTarget&&<span className="header-flag" role="img" aria-label={targetDisplay(activeTarget).name}>{Object.hasOwn(flagFiles,activeTarget)?<img src={"/flags/"+flagFiles[activeTarget]+".svg"} alt="" width={24} height={18}/>:targetDisplay(activeTarget).flag}</span>}
  {showSilent&&active&&<SilentToggle key={active.id+":"+active.target_locale} scope={active}/>}
  <button type="button" className="menu-button header-settings" aria-haspopup="menu" aria-expanded={open} aria-label={t("Configurações")} title={t("Configurações")} data-settings-current={settingsCurrent} onClick={()=>setOpen(o=>!o)}><RuneIcon name="settings"/></button>
  {open&&<div className="menu-panel" role="menu">
   {onSettings&&<button type="button" role="menuitem" className="secondary icon-action" aria-current={settingsCurrent?"page":undefined} onClick={run(onSettings)}><RuneIcon name="settings"/>{t("Configurações")}</button>}
   {others.map(a=><button key={a.id} type="button" role="menuitem" className="secondary" onClick={run(()=>onSelect(a.id))}>{t("Trocar para")} <TargetDisplay code={a.target_locale}/></button>)}
   {adventures.length<2&&<button type="button" role="menuitem" className="secondary icon-action" onClick={run(onNew)}><RuneIcon name="plus"/>{t("Nova aventura")}</button>}
   {onStudio&&<button type="button" role="menuitem" className="secondary settings-item" onClick={run(onStudio)}><RuneIcon name="shield"/>Lexorune Studio</button>}
   <button type="button" role="menuitem" className="secondary icon-action" onClick={run(onLogout)}><RuneIcon name="exit"/>{t("Sair")}</button>
  </div>}
 </div>,slot);
}
