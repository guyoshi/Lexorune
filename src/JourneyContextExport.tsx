import {useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {useJourneyOverview} from "./lib/journey-overview";
import {useUi} from "./lib/i18n";
export function JourneyContextExport({adventure}:{adventure:Adventure}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const {data,failed,retry}=useJourneyOverview(adventure),[notice,setNotice]=useState("");
 const raw=data?JSON.stringify(data.context,null,2):"";
 async function copy(){try{await navigator.clipboard.writeText(raw);setNotice(l("Contexto copiado.","Context copied."));}catch{setNotice(l("Selecione e copie o texto da prévia.","Select and copy the preview text."));}}
 function download(){const url=URL.createObjectURL(new Blob([raw],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="lexorune-journey.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <details className="notice"><summary>{l("Exportar contexto da jornada","Export journey context")}</summary><p>{l("Exporta fases, expressões vistas, observações por modalidade e dificuldades. Não inclui nome, identificadores pessoais, aniversário, interesses nem respostas brutas. Não é certificado de nível.","Exports phases, expressions encountered, observations by skill and difficulties. No name, personal identifiers, birthday, interests or raw answers. Not a level certificate.")}</p>{failed?<button onClick={retry}>{l("Tentar novamente","Retry")}</button>:!data?<p>{l("Carregando…","Loading…")}</p>:<><textarea aria-label={l("Prévia JSON","JSON preview")} readOnly value={raw} rows={8}/><button onClick={()=>void copy()}>{l("Copiar JSON","Copy JSON")}</button><button className="secondary" onClick={download}>{l("Baixar JSON","Download JSON")}</button></>}{notice&&<p role="status">{notice}</p>}</details>;
}
