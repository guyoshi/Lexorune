import {useEffect,useState} from "react";
import {pullLexoLines,updateLexoLines} from "./lib/lexo-sync";
import type {Adventure} from "./lib/onboarding";
import type {Preferences} from "./lib/ai-exchange";
import {useUi} from "./lib/i18n";
import {useJourneyOverview} from "./lib/journey-overview";
import {lexoSuggestionPrompt,parseLexoSuggestions,readImportedLines} from "./lib/lexo-lines";
import type {LexoLine,SuggestionContext} from "./lib/lexo-lines";
import {RuneIcon} from "./RuneIcon";
export function LexoPhraseExchange({adventure,prefs,ready}:{adventure:Adventure;prefs:Preferences;ready:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,scope=adventure.id+":"+adventure.target_locale,{data}=useJourneyOverview(adventure);
 const [raw,setRaw]=useState(""),[preview,setPreview]=useState<LexoLine[]|null>(null),[notice,setNotice]=useState(""),[count,setCount]=useState(()=>readImportedLines(scope,locale).length),[busy,setBusy]=useState(false);
 useEffect(()=>{let alive=true;void pullLexoLines(adventure,locale).then(lines=>{if(alive)setCount(lines.length);}).catch(()=>{});return()=>{alive=false;};},[scope,locale]);
 const ctx:SuggestionContext={locale,target:adventure.target_locale,interest:prefs.share_interest?prefs.interest:null,interestDetail:prefs.share_interest?prefs.interest_detail:null,journey:data?{completed:data.completed,approved:data.route.filter(p=>p.state==="approved").map(p=>p.id),available:data.route.filter(p=>p.state==="available").map(p=>p.id)}:undefined,practised:data?.practised??[]};
 const prompt=lexoSuggestionPrompt(ctx);
 async function copy(){try{await navigator.clipboard.writeText(prompt);setNotice(l("Contexto copiado.","Context copied."));}catch{setNotice(l("Copie o texto abaixo.","Copy the text below."));}}
 function inspect(){try{setPreview(parseLexoSuggestions(raw,ctx));setNotice("");}catch{setPreview(null);setNotice(l("Formato ou contexto inválido.","Invalid format or context."));}}
 async function save(){if(busy)return;setBusy(true);try{const checked=parseLexoSuggestions(raw,ctx);if(!preview||JSON.stringify(checked)!==JSON.stringify(preview))throw Error();const lines=await updateLexoLines(adventure,locale,checked);setCount(lines.length);setPreview(null);setRaw("");setNotice(l("Frases aprovadas e sincronizadas.","Phrases approved and synced."));}catch{setNotice(l("Não foi possível sincronizar. Confira a prévia e tente de novo.","Could not sync. Check the preview and try again."));}finally{setBusy(false);}}
 async function remove(){if(busy)return;setBusy(true);try{await updateLexoLines(adventure,locale,null);setCount(0);setNotice(l("Frases importadas removidas da conta.","Imported lines removed from your account."));}catch{setNotice(l("Não foi possível sincronizar a remoção.","Could not sync the removal."));}finally{setBusy(false);}}
 return <details className="notice"><summary><RuneIcon name="chat"/> {l("Frases do Lexo","Lexo's lines")} · {count}</summary><p className="hint">{l("Peça à sua IA novas falas. Só enviamos o progresso da aventura, expressões praticadas e interesses autorizados; nunca nome ou aniversário.","Ask your AI for new lines. We only share journey progress, practised phrases and authorised interests, never your name or birthday.")}</p><button disabled={!data||!ready} onClick={()=>void copy()}>{l("Copiar contexto para IA","Copy context for AI")}</button><details><summary>{l("Ver contexto","View context")}</summary><textarea readOnly value={prompt} rows={5}/></details><label>{l("Resposta JSON da IA","AI JSON response")}<textarea value={raw} maxLength={16000} rows={4} onChange={e=>{setRaw(e.target.value);setPreview(null);}}/></label><button className="secondary" disabled={!raw.trim()||!data||!ready} onClick={inspect}>{l("Conferir frases","Preview lines")}</button>{preview&&<><ul>{preview.map(x=><li key={x.id}>{x.text}</li>)}</ul><button disabled={busy} onClick={()=>void save()}>{l("Aprovar frases","Approve lines")}</button></>}{count>0&&<button className="text-button" disabled={busy} onClick={()=>void remove()}>{l("Remover frases importadas","Remove imported lines")}</button>}{notice&&<p role="status">{notice}</p>}</details>;
}
