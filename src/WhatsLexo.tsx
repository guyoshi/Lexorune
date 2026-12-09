import {useEffect,useState} from "react";
import {StudioLexoChat} from "./StudioLexoChat";
import {invokeNativeAi} from "./StudioNativeAi";
import {useUi} from "./lib/i18n";
import type {Adventure} from "./lib/onboarding";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
export function WhatsLexo({adventure,onExit}:{adventure:Adventure;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [enabled,setEnabled]=useState(false),[checked,setChecked]=useState(false),[consent,setConsent]=useState(false),[memory,setMemory]=useState(false);
 useEffect(()=>{let alive=true;void invokeNativeAi({action:"status"}).then(s=>{if(alive)setEnabled(s.enabled===true);},()=>{}).finally(()=>{if(alive)setChecked(true);});return()=>{alive=false;};},[]);
 return <section className="whatslexo" data-no-page-swipe><div className="whatslexo-heading"><button className="secondary" onClick={onExit} aria-label={l("Voltar à aventura","Back to adventure")}><RuneIcon name="exit"/></button><h2 id="heading">WhatsLexo</h2><Tip>{l("Converse e pratique idiomas. O chat não altera sua avaliação. Piloto de texto do proprietário.","Chat and practise languages. Chat does not change your assessment. Owner text pilot.")}</Tip></div>{!checked?<p role="status">{l("Abrindo…","Opening…")}</p>:!enabled?<p role="status">{l("Lexo está indisponível. Você pode continuar sua aventura.","Lexo is unavailable. You can continue your adventure.")}</p>:!consent?<div className="notice"><p>{l("O Lexo usa IA (Groq). Sua mensagem e o contexto mínimo de aprendizagem são enviados para responder. Evite dados privados. O chat não é salvo como histórico permanente.","Lexo uses AI (Groq). Your message and minimal learning context are sent to answer. Avoid private information. Chat is not saved as permanent history.")}</p><label className="toggle"><input type="checkbox" checked={memory} onChange={e=>setMemory(e.target.checked)}/>{l("Usar e atualizar meus interesses autorizados","Use and update my authorised interests")}</label><button onClick={()=>setConsent(true)}>{l("Começar conversa","Start chat")}</button></div>:<StudioLexoChat learner variant={adventure.target_locale} purpose="chat" enabled={enabled} consent={consent} send={(message,history)=>invokeNativeAi({action:"whatslexo",requestId:crypto.randomUUID(),adventureId:adventure.id,confirm:true,useMemory:memory,message,...(history?{history}:{})})} speak={async()=>{throw Error("voice_pending");}} onUsage={async()=>{}}/>}</section>;
}
