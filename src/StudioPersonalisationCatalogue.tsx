import {Tip} from "./Tip";
import {useState} from "react";
import {useUi} from "./lib/i18n";
import {preferenceCatalogue,preferenceLabel} from "./lib/preference-catalogue";
import type {TargetLocale} from "./lib/study/core";
export function StudioPersonalisationCatalogue(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[variant,setVariant]=useState<TargetLocale>("en-GB"),[search,setSearch]=useState("");
 const q=search.toLowerCase().trim(),fields=preferenceCatalogue.filter(f=>!q||[f.id,f.anchor,preferenceLabel(f.label,locale),preferenceLabel(f.label,variant)].some(v=>v.toLowerCase().includes(q)));
 return <section className="studio-card"><h3>{l("Catálogo de personalização","Personalisation catalogue")}</h3><Tip kind="info">{l("Definições editoriais, não dados pessoais. Campos candidatos; não coletam informações nem ativam mundos.","Editorial definitions, not personal data. Candidate fields do not collect information or enable worlds.")}</Tip><label>{l("Variante","Variety")}<select value={variant} onChange={e=>setVariant(e.target.value as TargetLocale)}>{(["en-GB","en-US","es-ES","es-MX"] as const).map(v=><option key={v}>{v}</option>)}</select></label><label>{l("Buscar campo ou fase","Find field or stage")}<input value={search} onChange={e=>setSearch(e.target.value)}/></label><p>{fields.length}/{preferenceCatalogue.length}</p>{fields.map(f=><details key={f.id}><summary>{preferenceLabel(f.label,locale)} · {f.id}</summary><p lang={variant}>{preferenceLabel(f.label,variant)}</p><p><code>{f.anchor}</code></p>{f.parent&&<p>{l("Depende de","Depends on")}: {f.parent.field} ({f.parent.values.join(", ")})</p>}<p>{f.consumer}</p>{f.options&&<p>{f.options.map(o=>preferenceLabel(o.label,variant)).join(" · ")}</p>}<small>{l(f.kind==="choice"?"Seleção local":"Texto opcional, sem geração automática ativa",f.kind==="choice"?"Local selection":"Optional text, no active automatic generation")}</small></details>)}</section>;
}
