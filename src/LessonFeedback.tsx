import type {ReactNode} from "react";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import "./lesson-guidance.css";
// Stable accessible result; decorative entry only. Never auto-submit or auto-advance.
export function LessonFeedback({kind,phrase,variant,children,title}:{kind:"correct"|"incorrect"|"note"|"unassessed";phrase?:string;variant:string;children?:ReactNode;title?:string}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const label=title??(kind==="correct"?l("Correto!","Correct!"):kind==="note"?l("Correto com observação","Correct, with a note"):kind==="unassessed"?l("Sem confirmação","Unconfirmed"):l("Vamos ajustar!","Let's adjust!"));
 return <div className={"adaptive-feedback lesson-feedback "+kind} data-result={kind} role="status"><div className="lesson-feedback-title"><span aria-hidden="true"><RuneIcon name={kind==="correct"?"check":kind==="incorrect"?"repeat":"info"}/></span><strong>{label}</strong></div>{phrase&&<p lang={variant}>{phrase}</p>}{children&&<div className="lesson-feedback-detail">{children}</div>}</div>;
}
