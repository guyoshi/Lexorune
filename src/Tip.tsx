import {useId,useState} from "react";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
// "?" = ajuda e orientação. "!" (kind="note") = nota que ajuda em pronúncia, escrita ou algo importante.
// `important` (só no "!") pisca até o primeiro toque; o toque fica guardado por `seenKey`.
const seen=(key:string)=>{try{return localStorage.getItem("lexorune:tip:"+key)==="1";}catch{return false;}};
const markSeen=(key:string)=>{try{localStorage.setItem("lexorune:tip:"+key,"1");}catch{/* sem armazenamento */}};
export function Tip({children,kind="help",important=false,seenKey,label}:{children:ReactNode;kind?:"help"|"note";important?:boolean;seenKey?:string;label?:string}){
 const {locale}=useUi(),[open,setOpen]=useState(false),[done,setDone]=useState(()=>!important||!seenKey||seen(seenKey)),id=useId();
 const note=kind==="note",en=locale==="en-GB";
 function toggle(){setOpen(x=>!x);if(!done){setDone(true);if(seenKey)markSeen(seenKey);}}
 return <span className="tip"><button type="button" className={"tip-button"+(note?" tip-note":"")+(important&&!done?" tip-blink":"")} data-sfx={!note?"help":important&&!open?"tip":undefined} aria-expanded={open} aria-controls={id} aria-label={label??(note?(en?"Note":"Nota"):(en?"Help":"Ajuda"))} onClick={toggle}><RuneIcon name={note?"alert":"help"}/></button>{open&&<span id={id} role="note" className="tip-box">{children}</span>}</span>;
}
