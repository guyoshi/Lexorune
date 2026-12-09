import {useEffect,useRef,useState} from "react";
import {readAccountMemory,saveAccountMemory} from "./lib/account-memory";
import {defaultPreferences} from "./lib/ai-exchange";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {RuneCompanion} from "./RuneCompanion";
import {Tip} from "./Tip";
import type {Adventure} from "./lib/onboarding";
export function MemoryConsent({adventure,onDone,eligible}:{adventure:Adventure;onDone:()=>void;eligible:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const lock=useRef(false);const [busy,setBusy]=useState(false),[error,setError]=useState(false),[checking,setChecking]=useState(true);const done=useRef(onDone);done.current=onDone;
 useEffect(()=>{let alive=true;void readAccountMemory(adventure.user_id).then(memory=>{if(!alive)return;if(memory){done.current();return;}setChecking(false);},()=>{if(alive){setError(true);setChecking(false);}});return()=>{alive=false;};},[adventure.user_id]);
 async function finish(allow:boolean){if(!supabase||busy||lock.current)return;lock.current=true;setBusy(true);setError(false);try{
 await saveAccountMemory(adventure.user_id,{...defaultPreferences,personalisation_consent:allow&&eligible,memory_questions_enabled:allow&&eligible},null);onDone();
 }catch{setError(true);}finally{lock.current=false;setBusy(false);}}
 if(checking)return <p role="status">{l("Preparando sua aventura…","Preparing your adventure…")}</p>;
 return <section className="practice memory-consent"><RuneCompanion face="happy" say={eligible?l("Posso lembrar dos seus interesses, hobbies e sonhos para personalizar suas atividades?","May I remember your interests, hobbies and dreams to personalise your activities?"):l("Vamos começar nossa aventura?","Shall we start our adventure?")}/><h2 id="heading" className="wizard-accessible-heading">{l("Memória opcional","Optional memory")}</h2>{eligible?<><p>{l("Vale para todos os idiomas da sua conta. É opcional: você pode corrigir, apagar e desativar em Configurações → Memória. Sem envio automático a IA externa.","Applies across all languages in your account. Optional: edit, delete or switch off in Settings → Memory. No automatic sharing with external AI.")}</p><p className="hint">{l("Você pode estudar normalmente sem memória.","You can study as usual without memory.")} <Tip kind="note">{l("A memória pessoal fica separada do progresso.","Personal memory is separate from study progress.")}</Tip></p><div className="memory-choice-actions"><button type="button" className="secondary" disabled={busy} onClick={()=>void finish(true)}>{l("Sim, pode lembrar!","Yes, you may remember!")}</button><button type="button" className="secondary" disabled={busy} onClick={()=>void finish(false)}>{l("Continuar sem memória","Continue without memory")}</button></div></>:<><p>{l("Neste piloto, a memória pessoal é oferecida apenas a adultos. Você pode estudar normalmente.","During this pilot, personal memory is available only to adults. You can study as usual.")}</p><button disabled={busy} onClick={()=>void finish(false)}>{l("Começar aventura","Start adventure")}</button></>}{busy&&<p role="status">{l("Salvando…","Saving…")}</p>}{error&&<p role="alert">{l("Não conseguimos salvar. Tente novamente.","We couldn't save your choice. Try again.")}</p>}{error&&<button className="secondary" disabled={busy} onClick={onDone}>{l("Continuar sem alterar a memória","Continue without changing memory")}</button>}</section>;
}
