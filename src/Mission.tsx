import {useEffect,useState} from "react";
import type {ChangeEvent} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {buildPrompt,parseReport} from "./lib/flp";
import type {Kind,Request} from "./lib/flp";
export function Mission({adventure,kind,preferredAi,onExit}:{adventure:Adventure;kind:Kind;preferredAi:Profile["preferred_ai"];onExit:()=>void}){
 const {t}=useUi();
 const [req,setReq]=useState<Request|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[raw,setRaw]=useState(""),[showPrompt,setShowPrompt]=useState(false);
 const title=kind==="conversation_report"?t("Missão de conversação"):t("Preparar personalização");
 async function start(restart=false){
  if(!supabase){setBusy(false);return;}
  setBusy(true);setError("");setNotice("");
  try{const r=await supabase.rpc("flp_start",{p_adventure:adventure.id,p_kind:kind,p_restart:restart});if(r.error||!r.data)throw Error();setReq(r.data as Request);setRaw("");setShowPrompt(false);}
  catch{setError(t("Não conseguimos preparar a missão."));}finally{setBusy(false);}
 }
 useEffect(()=>{void start();},[adventure.id,kind]);
 async function copy(){if(!req)return;try{await navigator.clipboard.writeText(buildPrompt(req));setNotice(t("Missão copiada. Abra sua IA."));}catch{setShowPrompt(true);setNotice(t("Copie as instruções manualmente."));}}
 async function file(e:ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];if(!f)return;if(f.size>16000){setError(t("Arquivo muito grande."));return;}try{setRaw(await f.text());setError("");}catch{setError(t("Não conseguimos ler o arquivo."));}}
 async function submit(){if(!req||!supabase||busy)return;setBusy(true);setError("");setNotice("");try{const report=parseReport(raw,req);const r=await supabase.rpc("flp_import",{p_adventure:adventure.id,p_report:report});if(r.error||!r.data)throw Error();setReq(r.data as Request);setRaw("");setNotice(t("Resultado importado."));}catch{setError(t("Resultado inválido ou desatualizado. Confira o retorno da IA ou prepare uma nova missão."));}finally{setBusy(false);}}
 return <div className="mission"><h2 id="heading">{title}</h2>
 {busy&&!req&&<p role="status">{t("Salvando…")}</p>}
 {req?.status==="completed"?<><p>{t("Resultado importado.")}</p><p className="hint">{kind==="lesson_pack"?t("Contexto guardado para a futura fase 3. A fase ainda está em construção."):t("Observações registradas. Ainda não representam domínio comprovado.")}</p><button onClick={onExit}>{t("Voltar à aventura")}</button><button className="secondary" disabled={busy} onClick={()=>start(true)}>{t("Preparar nova missão")}</button></>:req&&<>
 <p className="hint">{kind==="conversation_report"?t("Pratique cumprimentos por voz ou texto."):t("Escolha um contexto para a futura fase 3 com ajuda da IA.")}</p>
 <button disabled={busy} onClick={copy}>{t("1. Copiar missão")}</button>
 <details open={showPrompt}><summary>{t("Ver instruções (opcional)")}</summary><textarea rows={7} readOnly value={buildPrompt(req)} onFocus={e=>e.currentTarget.select()}/></details>
 {preferredAi==="other"?<p>{t("2. Abra a IA de sua preferência")}</p>:<a className="mission-link" href={preferredAi==="claude"?"https://claude.ai/new":"https://chatgpt.com/"} target="_blank" rel="noopener noreferrer">{t("2. Abrir IA")}</a>}
 <p className="hint">{t("Recomendamos um novo chat por missão. Cole as instruções, converse e peça o resultado em texto.")}</p>
 <label htmlFor="flp-result">{t("3. Importar resultado")}</label><textarea id="flp-result" rows={5} maxLength={16000} value={raw} onChange={e=>setRaw(e.target.value)} placeholder={t("Cole aqui o resultado da IA")}/>
 <label htmlFor="flp-file" className="hint">{t("Ou selecionar arquivo JSON")}</label><input id="flp-file" type="file" accept=".json,application/json" onChange={file}/>
 <button disabled={busy||!raw.trim()} onClick={submit}>{t("Importar resultado")}</button>
 {req.report?.status==="partial"&&<p role="status">{t("Checkpoint salvo. Copie a missão atualizada para retomar.")}</p>}
 <button className="secondary" disabled={busy} onClick={()=>start(false)}>{t("Atualizar missão")}</button>
 </>}
 {error&&<><p className="notice" role="alert">{error}</p><button className="secondary" disabled={busy} onClick={()=>start(false)}>{t("Tentar novamente")}</button></>}
 {notice&&<p role="status" className="hint">{notice}</p>}
 <button className="text-button" disabled={busy} onClick={onExit}>{t("Voltar")}</button></div>;
}
