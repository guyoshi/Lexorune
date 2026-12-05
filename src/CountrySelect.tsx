import {useMemo,useState} from "react";
import {useUi} from "./lib/i18n";
import {countryOptions,countryCode,normaliseCountryQuery} from "./lib/countries";
export function CountrySelect({id,value,onChange}:{id:string;value:string;onChange:(value:string)=>void}){
 const {locale,t}=useUi();
 const [query,setQuery]=useState("");
 const options=useMemo(()=>countryOptions(locale),[locale]);
 const selected=countryCode(value);
 const matches=options.filter(x=>normaliseCountryQuery(x.label).includes(normaliseCountryQuery(query))||x.code.toLowerCase()===query.trim().toLowerCase()||x.code===selected);
 return <div className="country-picker">
 <select id={id} value={selected} onChange={e=>{onChange(e.target.value);setQuery("");}}>
 <option value="">{t("Selecione um país")}</option>
 {selected&&!options.some(x=>x.code===selected)&&<option value={selected}>{value}</option>}
 {matches.map(x=><option key={x.code} value={x.code}>{x.label}</option>)}
 </select>
 <details><summary>{t("Buscar país na lista")}</summary><input type="search" aria-label={t("Buscar país na lista")} placeholder={t("Filtrar países")} value={query} onChange={e=>setQuery(e.target.value)} autoComplete="off"/><p className="hint" role="status">{t("Países na lista")}: {matches.length}</p></details>
 </div>;
}
