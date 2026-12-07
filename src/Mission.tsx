import {useEffect,useState} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {buildPrompt,parseReport} from "./lib/flp";
import {AiHandoff} from "./AiHandoff";
import type {Kind,Request} from "./lib/flp";
export function Mission({adventure,kind,preferredAi,onExit}:{adventure:Adventure;kind:Kind;preferredAi:Profile["preferred_ai"];onExit:()=>void}){
 const {t}=useUi();
 const [req,setReq]=useState<Request|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[raw,setRaw]=useState("");
 const title=kind==="conversation_report"?t("Missão de conversação"):t("Preparar personalização");
 async function start(restart=false){
  if(!supabase){setBusy(false);return;}
  setBusy(true);setError("");setNotice("");
  try{const r=await supabase.rpc("flp_start",{p_adventure:adventure.id,p_kind:kind,p_restart:restart});if(r.error||!r.data)throw Error();setReq(r.data as Request);setRaw("");}
  catch{setError(t("Não conseguimos preparar a missão."));}finally{setBusy(false);}
 }
 useEffect(()=>{void start();},[adventure.id,kind]);
 async function submit(){if(!req||!supabase||busy)return;setBusy(true);setError("");setNotice("");try{const report=parseReport(raw,req);const r=await supabase.rpc("flp_import",{p_adventure:adventure.id,p_report:report});if(r.error||!r.data)throw Error();setReq(r.data as Request);setRaw("");setNotice(t("Resultado importado."));}catch{setError(t("Resultado inválido ou desatualizado. Confira o retorno da IA ou prepare uma nova missão."));}finally{setBusy(false);}}
 return <div className="mission"><h2 id="heading">{title}</h2>
 {busy&&!req&&<p role="status">{t("Salvando…")}</p>}
 {req?.status==="completed"?<><p>{t("Resultado importado.")}</p><p className="hint">{kind==="lesson_pack"?t("Contexto guardado para a futura fase 3. A fase ainda está em construção."):t("Observações registradas. Ainda não representam domínio comprovado.")}</p><button onClick={onExit}>{t("Voltar à aventura")}</button><button className="secondary" disabled={busy} onClick={()=>start(true)}>{t("Preparar nova missão")}</button></>:req&&<>
 <AiHandoff lexo={kind==="conversation_report"?t("Copie a missão, cole na sua IA, converse e traga o resultado de volta."):t("Copie a missão, cole na sua IA, escolha seu contexto e traga o resultado de volta.")} prompt={buildPrompt(req)} preferredAi={preferredAi} raw={raw} onRaw={setRaw} maxBytes={16000} busy={busy} actionLabel={t("Importar resultado")} onAction={submit} onError={setError}/>
 {req.report?.status==="partial"&&<p role="status">{t("Checkpoint salvo. Copie a missão atualizada para retomar.")}</p>}
 </>}
 {error&&<><p className="notice" role="alert">{error}</p><button className="secondary" disabled={busy} onClick={()=>start(false)}>{t("Tentar novamente")}</button></>}
 {notice&&<p role="status" className="hint">{notice}</p>}
 <button className="text-button" disabled={busy} onClick={onExit}>{t("Voltar")}</button></div>;
}
