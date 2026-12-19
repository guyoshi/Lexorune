import {useMemo} from "react";
import {useUi} from "./lib/i18n";
import {countryOptions,countryCode,flag} from "./lib/countries";
import {Icon} from "./Icon";
export function CountrySelect({id,value,onChange}:{id:string;value:string;onChange:(value:string)=>void}){
 const {locale,t}=useUi();
 const options=useMemo(()=>countryOptions(locale),[locale]);
 const selected=countryCode(value);
 return <div className="country-picker"><span className="country-flag" aria-hidden="true">{flag(selected)||<Icon name="globe"/>}</span>
 <select id={id} value={selected} onChange={e=>onChange(e.target.value)}>
 <option value="">{t("Selecione um país")}</option>
 {selected&&!options.some(x=>x.code===selected)&&<option value={selected}>{value}</option>}
 {options.map(x=><option key={x.code} value={x.code}>{flag(x.code)} {x.label}</option>)}
 </select></div>;
}
