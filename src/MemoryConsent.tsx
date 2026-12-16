import {useBackLayer} from "./lib/use-back-history";
import {useEffect,useRef,useState} from "react";
import {readAccountMemory,saveAccountMemory} from "./lib/account-memory";
import {defaultPreferences} from "./lib/ai-exchange";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
import "./memory-consent.css";
import type {Adventure} from "./lib/onboarding";
export function MemoryConsent({adventure,onDone,eligible}:{adventure:Adventure;onDone:()=>void;eligible:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const lock=useRef(false);const [busy,setBusy]=useState(false),[error,setError]=useState(false),[checking,setChecking]=useState(true);const done=useRef(onDone);done.current=onDone;
 useEffect(()=>{let alive=true;void readAccountMemory(adventure.user_id).then(memory=>{if(!alive)return;if(memory){done.current();return;}setChecking(false);},()=>{if(alive){setError(true);setChecking(false);}});return()=>{alive=false;};},[adventure.user_id]);
 async function finish(allow:boolean){if(!supabase||busy||lock.current)return;lock.current=true;setBusy(true);setError(false);try{
 await saveAccountMemory(adventure.user_id,{...defaultPreferences,personalisation_consent:allow&&eligible,memory_questions_enabled:allow&&eligible},null);onDone();
 }catch{setError(true);}finally{lock.current=false;setBusy(false);}}
 useBackLayer(busy?1:0,()=>false,100);
 if(checking)return <p role="status">{l("Preparando sua aventura…","Preparing your adventure…")}</p>;
 return <section className="practice memory-consent" aria-labelledby="heading">
 <div className="memory-consent-header">
 <img src="/mascot/lexo-head-happy.webp" width="72" height="72" alt="" aria-hidden="true"/>
 <div><h2 id="heading">{eligible?l("Vamos nos conhecer melhor?","Shall we get to know each other?"):l("Vamos começar nossa aventura?","Shall we start our adventure?")}</h2>
 {eligible&&<p>{l("Com sua permissão, posso guardar seus gostos, interesses e objetivos para personalizar nossas conversas e atividades.","With your permission, I can save your likes, interests and goals to personalise our conversations and activities.")}</p>}</div>
 </div>
 {eligible?<>
 <div className="memory-consent-content">
 <div className="memory-consent-benefits">
 <div><span className="memory-consent-icon"><RuneIcon name="chat"/></span><span><strong>{l("Conversas mais naturais","More natural conversations")}</strong><small>{l("Usar o que você me conta em outros encontros.","Use what you tell me in future conversations.")}</small></span></div>
 <div><span className="memory-consent-icon"><RuneIcon name="book"/></span><span><strong>{l("Aulas com a sua cara","Lessons that suit you")}</strong><small>{l("Exemplos ligados aos seus interesses.","Examples based on your interests.")}</small></span></div>
 <div><span className="memory-consent-icon"><RuneIcon name="heart"/></span><span><strong>{l("Uma aventura mais pessoal","A more personal adventure")}</strong><small>{l("Não precisamos nos conhecer do zero sempre.","We needn't get to know each other from scratch every time.")}</small></span></div>
 </div>
 <div className="memory-consent-example">
 <h3>{l("Por exemplo","For example")}</h3>
 <div className="memory-consent-user"><small>{l("Você","You")}</small><p>{l("Adoro viajar!","I love travelling!")}</p></div>
 <div className="memory-consent-later"><span aria-hidden="true">↓</span> {l("Em outro dia","On another day")}</div>
 <RuneCompanion face="happy" say={l("Que tal aprender algumas expressões úteis para sua próxima viagem?","How about learning some useful phrases for your next trip?")}/>
 </div>
 </div>
 <div className="memory-consent-clarity"><RuneIcon name="info"/><p>{l("Não são notificações, lembretes ou gravações de voz. Seu progresso nas aulas é salvo com ou sem memória pessoal.","This isn't about notifications, reminders or voice recordings. Your lesson progress is saved with or without personal memory.")}</p></div>
 <p className="memory-consent-privacy"><RuneIcon name="shield"/><span>{l("É opcional e vale para todos os idiomas da sua conta. Você pode ver, corrigir, apagar e desativar em Configurações → Memória. O uso da memória por IA externa requer autorização.","It's optional and applies across all languages in your account. View, edit, delete or switch it off in Settings → Memory. External AI use of personal memory requires authorisation.")}</span></p>
 <div className="memory-choice-actions">
 <button type="button" className="secondary" disabled={busy} onClick={()=>void finish(true)}>{l("Permitir personalização com memória","Allow personal memory")}</button>
 <div className="quiet-link"><button type="button" className="secondary" disabled={busy} onClick={()=>void finish(false)}>{l("Continuar sem memória pessoal","Continue without personal memory")}</button></div>
 </div>
 </>:<><p>{l("Neste piloto, a memória pessoal é oferecida apenas a adultos. Você pode estudar normalmente.","During this pilot, personal memory is available only to adults. You can study as usual.")}</p><button disabled={busy} onClick={()=>void finish(false)}>{l("Começar aventura","Start adventure")}</button></>}
 {busy&&<p role="status">{l("Salvando…","Saving…")}</p>}{error&&<p role="alert">{l("Não conseguimos salvar. Tente novamente.","We couldn't save your choice. Try again.")}</p>}{error&&<button className="secondary" disabled={busy} onClick={onDone}>{l("Continuar sem alterar a memória","Continue without changing memory")}</button>}
 </section>;
}
