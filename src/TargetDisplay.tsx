import {targetDisplay} from "./lib/target-display";
import {useUi} from "./lib/i18n";
const flagAssets:Record<string,string>={"en-GB":"gb","en-US":"us","es-ES":"es","es-MX":"mx"};
export function TargetDisplay({code}:{code:string}){
 const {t}=useUi();
 const {flag,name,region}=targetDisplay(code);
 return <span className="target-display"><span className="target-flag" aria-hidden="true">{Object.hasOwn(flagAssets,code)?<img className="target-flag-image" src={"/flags/"+flagAssets[code]+".svg"} alt="" width={32} height={24}/>:flag}</span><span className="target-text"><strong lang={code}>{name}</strong>{region&&<small>{t(region)}</small>}</span></span>;
}
