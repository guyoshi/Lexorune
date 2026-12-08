import {useState} from "react";
import type {Profile} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {RuneCompanion} from "./RuneCompanion";
// Tela única para levar dados à IA: Lexo explica em uma frase; o texto da missão nunca é exibido, só copiado.
export function AiHandoff({lexo,prompt,preferredAi,raw,onRaw,maxBytes,busy,actionLabel,onAction,onError}:{lexo:string;prompt:string;preferredAi:Profile["preferred_ai"];raw:string;onRaw:(value:string)=>void;maxBytes:number;busy:boolean;actionLabel:string;onAction:()=>void;onError:(message:string)=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [copied,setCopied]=useState(false),[manual,setManual]=useState(false);
 async function copy(){try{await navigator.clipboard.writeText(prompt);setCopied(true);setManual(false);}catch{setManual(true);}}
 async function paste(){try{onRaw(await navigator.clipboard.readText());}catch{onError(l("Cole o resultado no campo abaixo.","Paste the result into the field below."));}}
 async function file(f:File|undefined){if(!f)return;if(f.size>maxBytes){onError(l("Arquivo muito grande.","File too large."));return;}try{onRaw(await f.text());}catch{onError(l("Não conseguimos ler o arquivo.","We could not read the file."));}}
 return <div className="ai-handoff">
 <RuneCompanion><p>{lexo}</p></RuneCompanion>
 <button disabled={!prompt||busy} onClick={copy}>{copied?l("Missão copiada ✓","Mission copied ✓"):l("Copiar missão","Copy mission")}</button>
 {manual&&<textarea rows={4} readOnly value={prompt} aria-label={l("Missão","Mission")} onFocus={e=>e.currentTarget.select()}/>}
 {preferredAi!=="other"&&<a className="mission-link" href={preferredAi==="claude"?"https://claude.ai/new":preferredAi==="gemini"?"https://gemini.google.com/app":"https://chatgpt.com/"} target="_blank" rel="noopener noreferrer">{l("Abrir IA","Open AI")}</a>}
 <textarea rows={3} maxLength={maxBytes} value={raw} onChange={e=>onRaw(e.target.value)} placeholder={l("Cole aqui o resultado da IA","Paste the AI result here")} aria-label={l("Resultado da IA","AI result")}/>
 <div className="ai-handoff-row"><button className="secondary" disabled={busy} onClick={paste}>{l("Colar","Paste")}</button><button disabled={busy||!raw.trim()} onClick={onAction}>{actionLabel}</button></div>
 <details><summary>{l("Usar arquivo .json","Use a .json file")}</summary><input type="file" accept=".json,application/json" aria-label={l("Selecionar arquivo JSON","Select JSON file")} onChange={e=>void file(e.target.files?.[0])}/></details>
 </div>;
}
