import {useMemo,useState} from "react";
import type {TargetLocale} from "./lib/study/core";
import {support} from "./lib/study/core";
import {referenceUnits,regionalUnit} from "./lib/worlds/island/reference-units";
import {target} from "./lib/early-island";
import {useUi} from "./lib/i18n";
/** Palavras do mundo (inclui as opcionais): cresce quando o mundo ganha palavras novas. */
export function GuardianVocabulary({variant,onBack}:{variant:TargetLocale;onBack:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[q,setQ]=useState("");
 const words=useMemo(()=>{const seen=new Set<string>();return referenceUnits.map(u=>regionalUnit(u,variant)).filter(c=>{const k=target(c,variant);if(seen.has(k))return false;seen.add(k);return true;}).map(c=>({id:c.id,text:target(c,variant),meaning:support(c.meaning,locale)}));},[variant,locale]);
 const shown=words.filter(w=>!q.trim()||(w.text+" "+w.meaning).toLowerCase().includes(q.trim().toLowerCase()));
 return <section className="guardian-vocabulary"><button type="button" className="secondary" onClick={onBack}>{l("Voltar","Back")}</button><h3>{l("Vocabulário do mundo","World vocabulary")} · {words.length}</h3><input type="search" aria-label={l("Buscar","Search")} value={q} onChange={e=>setQ(e.target.value)}/><ul style={{listStyle:"none",padding:0,maxHeight:"55vh",overflowY:"auto"}}>{shown.map(w=><li key={w.id}><strong lang={variant}>{w.text}</strong> <small>{w.meaning}</small></li>)}</ul></section>;
}
