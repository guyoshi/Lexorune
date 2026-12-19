import {useBackLayer} from "./lib/use-back-history";
import {useEffect,useId,useLayoutEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
import {createPortal} from "react-dom";
import {useUi} from "./lib/i18n";
import {Icon} from "./Icon";
import {playTipClose} from "./lib/sfx";
// Padrão único ?/i/!: ? = ajuda (kind help), i estático = informação (kind info/note),
// i pulsante = alerta importante (kind alert, ou info/note com important). Não criar botões ?/!/i fora do Tip.
const seen=(key:string)=>{try{return localStorage.getItem("lexorune:tip:"+key)==="1";}catch{return false;}};
const markSeen=(key:string)=>{try{localStorage.setItem("lexorune:tip:"+key,"1");}catch{/* sem armazenamento */}};
export function Tip({children,kind="help",important=false,seenKey,label}:{children:ReactNode;kind?:"help"|"note"|"info"|"alert"|"translate";important?:boolean;seenKey?:string;label?:string}){
 const {locale}=useUi(),[open,setOpen]=useState(false),[done,setDone]=useState(()=>!important||!!seenKey&&seen(seenKey)),id=useId();
 const root=useRef<HTMLSpanElement>(null),box=useRef<HTMLSpanElement>(null),[pos,setPos]=useState<{left:number;top:number;width:number}|null>(null);
 // O balde nunca sai da tela: posição fixa calculada a partir do botão, com margem de 8 px.
 useLayoutEffect(()=>{
  if(!open){setPos(null);return;}
  const place=()=>{const b=root.current?.querySelector("button")?.getBoundingClientRect(),el=box.current;if(!b||!el)return;const vw=window.innerWidth,vh=window.innerHeight,width=Math.min(300,vw-16),h=el.offsetHeight;let left=b.left+b.width/2-width/2;left=Math.max(8,Math.min(left,vw-width-8));let top=b.bottom+8;if(top+h>vh-8&&b.top-8-h>=8)top=b.top-8-h;top=Math.max(8,Math.min(top,vh-h-8));setPos({left,top,width});};
  place();window.addEventListener("resize",place);window.addEventListener("scroll",place,true);
  return()=>{window.removeEventListener("resize",place);window.removeEventListener("scroll",place,true);};
 },[open,children]);
 useBackLayer(open?1:0,()=>{setOpen(false);return true;},95);
 useEffect(()=>{
  if(!open)return;
  // Capture outside taps/clicks without consuming the intended action.
  const dismissOutside=(event:Event)=>{
   if(root.current&&event.target instanceof Node&&!root.current.contains(event.target)&&!box.current?.contains(event.target)){playTipClose(!!note);setOpen(false);}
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
 const note=kind!=="help"&&kind!=="translate",alert=kind==="alert"||note&&important,en=locale==="en-GB";
 function toggle(){if(open){root.current?.querySelector("button")?.blur();}setOpen(x=>!x);if(!done){setDone(true);if(seenKey)markSeen(seenKey);}}
 if(important&&done&&!open&&seenKey&&seen(seenKey))return null;
 return <span className="tip" ref={root}><button type="button" data-tip-kind={kind==="note"?"info":kind} className={"tip-button"+(note?" tip-note":"")+(kind==="translate"?" tip-translate":"")+(alert&&!done?" tip-blink":"")} data-sfx={!note?"help":"tip"} aria-expanded={open} aria-controls={id} aria-label={label??(kind==="translate"?(en?"Translation":"Tradução"):note?(alert?(en?"Important information":"Informação importante"):(en?"Information":"Informação")):(en?"Help":"Ajuda"))} onClick={toggle}><Icon name={kind==="translate"?"translate":note?"info":"help"} size="button"/></button>{open&&createPortal(<span id={id} role="note" ref={box} className="tip-box" style={pos?{position:"fixed",left:pos.left,top:pos.top,right:"auto",width:pos.width,maxWidth:"none"}:{visibility:"hidden"}}>{children}</span>,document.body)}</span>;
}
