import {useId,useState} from "react";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
// Toda dica fica atrás de um botão pequeno; só abre ao toque e não empurra o layout.
export function Tip({children}:{children:ReactNode}){
 const {locale}=useUi(),[open,setOpen]=useState(false),id=useId();
 return <span className="tip"><button type="button" className="tip-button" aria-expanded={open} aria-controls={id} aria-label={locale==="en-GB"?"Tip":"Dica"} onClick={()=>setOpen(x=>!x)}><RuneIcon name="help"/></button>{open&&<span id={id} role="note" className="tip-box">{children}</span>}</span>;
}
