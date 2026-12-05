import {targetDisplay} from "./lib/target-display";
import {useUi} from "./lib/i18n";
export function TargetDisplay({code}:{code:string}){
 const {t}=useUi();
 const {flag,name,region}=targetDisplay(code);
 return <span className="target-display"><span className="target-flag" aria-hidden="true">{flag}</span><span className="target-text"><strong lang={code}>{name}</strong>{region&&<small>{t(region)}</small>}</span></span>;
}
