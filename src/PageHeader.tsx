import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";

// Back is navigation, not a primary action. Keep exit/confirmation semantics in the caller.
export function BackButton({onBack,label,disabled=false,className=""}:{onBack:()=>void;label?:string;disabled?:boolean;className?:string}){
 const {t}=useUi();
 return <button type="button" className={"page-back"+(className?" "+className:"")} onClick={onBack} disabled={disabled} aria-label={label??t("Voltar")} title={label??t("Voltar")}><RuneIcon name="chevronback"/></button>;
}
export function PageHeader({title,onBack,backLabel,disabled,backClassName,actions,className=""}:{title:ReactNode;onBack?:()=>void;backLabel?:string;disabled?:boolean;backClassName?:string;actions?:ReactNode;className?:string}){
 return <div className={"page-heading"+(className?" "+className:"")}>{onBack&&<BackButton onBack={onBack} label={backLabel} disabled={disabled} className={backClassName}/>}<h2 id="heading">{title}</h2>{actions&&<div className="page-heading-actions">{actions}</div>}</div>;
}
