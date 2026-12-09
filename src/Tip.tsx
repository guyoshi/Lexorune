import {useBackLayer} from "./lib/use-back-history";
import {useEffect,useId,useRef,useState} from "react";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
// ? = ajuda; i = informação; i pulsante = alerta. kind="note" permanece alias compatível.
const seen=(key:string)=>{try{return localStorage.getItem("lexorune:tip:"+key)==="1";}catch{return false;}};
const markSeen=(key:string)=>{try{localStorage.setItem("lexorune:tip:"+key,"1");}catch{/* sem armazenamento */}};
export function Tip({children,kind="help",important=false,seenKey,label}:{children:ReactNode;kind?:"help"|"note"|"info";important?:boolean;seenKey?:string;label?:string}){
 const {locale}=useUi(),[open,setOpen]=useState(false),[done,setDone]=useState(()=>!important||!!seenKey&&seen(seenKey)),id=useId();
 const root=useRef<HTMLSpanElement>(null);
 useBackLayer(open?1:0,()=>{setOpen(false);return true;},95);
 useEffect(()=>{
  if(!open)return;
  // Capture outside taps/clicks without consuming the intended action.
  const dismissOutside=(event:Event)=>{
   if(root.current&&event.target instanceof Node&&!root.current.contains(event.target))setOpen(false);
  };
  const dismissOnEscape=(event:KeyboardEvent)=>{
   if(event.key!=="Escape")return;
   event.preventDefault();
   const element=root.current;
   if(element?.contains(document.activeElement))element.querySelector("button")?.focus();
   setOpen(false);
  };
  document.addEventListener("pointerdown",dismissOutside,true);
  document.addEventListener("click",dismissOutside,true);
  document.addEventListener("keydown",dismissOnEscape);
  return()=>{
   document.removeEventListener("pointerdown",dismissOutside,true);
   document.removeEventListener("click",dismissOutside,true);
   document.removeEventListener("keydown",dismissOnEscape);
  };
 },[open]);
 const note=kind!=="help",en=locale==="en-GB";
 function toggle(){setOpen(x=>!x);if(!done){setDone(true);if(seenKey)markSeen(seenKey);}}
 return <span className="tip" ref={root}><button type="button" className={"tip-button"+(note?" tip-note":"")+(note&&important&&!done?" tip-blink":"")} data-sfx={!note?"help":important&&!open?"tip":undefined} aria-expanded={open} aria-controls={id} aria-label={label??(note?(important?(en?"Important information":"Informação importante"):(en?"Information":"Informação")):(en?"Help":"Ajuda"))} onClick={toggle}><RuneIcon name={note?"info":"help"}/></button>{open&&<span id={id} role="note" className="tip-box">{children}</span>}</span>;
}
