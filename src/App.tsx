import {startAccountState,stopAccountState} from "./lib/account-state";
import {lazy,Suspense} from "react";
import {isDemoRequest} from "./lib/demo-mission";
const DemoMission=lazy(()=>import("./DemoMission").then(m=>({default:m.DemoMission})));
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { brand } from "./brand";
import {UiProvider,useUi} from "./lib/i18n";
import {LexoTransitionProvider,LexoLoading} from "./LexoTransition";
import type {UiLocale} from "./lib/i18n";
import { LearnerApp } from "./LearnerApp";
import {IslandArt} from "./WorldArt";
import { supabase,googleProviderAvailable } from "./lib/supabase";
import {targets,validFirstTarget} from "./lib/onboarding";
import {TargetDisplay} from "./TargetDisplay";
import {recoveryMarker,validNewPassword,recoverForUser,startupDisposition,readSessionHint,setSessionHint,readPendingTarget,writePendingTarget} from "./lib/auth-flow";
type Mode="welcome"|"target"|"login"|"register"|"confirm"|"forgot"|"sent"|"recovery";
function readRecovery(){try{return sessionStorage.getItem(recoveryMarker);}catch{return null;}}
function writeRecovery(id:string|null){try{if(id)sessionStorage.setItem(recoveryMarker,id);else sessionStorage.removeItem(recoveryMarker);}catch{}}
export function App(){return <UiProvider><LexoTransitionProvider>{isDemoRequest(location.search)?<Suspense fallback={<LexoLoading/>}><DemoMission/></Suspense>:<AppContent/>}</LexoTransitionProvider></UiProvider>}
function AppContent(){
 const {locale,setLocale,t}=useUi();
 const [session,setSession]=useState<Session|null>(null);
 const [requestedLocale,setRequestedLocale]=useState<UiLocale|null>(null);
 const [loading,setLoading]=useState(Boolean(supabase));
 const [mode,setMode]=useState<Mode>("welcome");
 const [firstTarget,setFirstTarget]=useState(()=>{const v=readPendingTarget();return validFirstTarget(v)?v:"";});
 const [sessionProblem,setSessionProblem]=useState(false),[googleEnabled,setGoogleEnabled]=useState(false);
 const authGeneration=useRef(0);
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [confirmation,setConfirmation]=useState("");
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("");
 const [stateUser,setStateUser]=useState<string|null>(null);
 useEffect(()=>{const id=session?.user.id??null;if(!id){stopAccountState();setStateUser(null);return;}let alive=true;void startAccountState(id).finally(()=>{if(alive)setStateUser(id);});return()=>{alive=false;};},[session?.user.id]);
 const recovering=mode==="recovery";
 async function restoreSession(){
   const client=supabase;if(!client)return;
   const generation=++authGeneration.current;setLoading(true);setSessionProblem(false);
   try{
     const {data,error}=await client.auth.getSession();
     if(generation!==authGeneration.current)return;
     const next=data.session;
     const disposition=startupDisposition({hasSession:!!next,error,previousSession:readSessionHint(),online:navigator.onLine});
     if(disposition==="session"&&next){if(recoverForUser(readRecovery(),next.user.id))setMode("recovery");setSession(next);setSessionHint(true);}
     else if(disposition==="retry"){setSessionProblem(true);}
     else{setSession(null);setSessionHint(false);}
   }catch{if(generation===authGeneration.current)setSessionProblem(true);}
   finally{if(generation===authGeneration.current)setLoading(false);}
 }
 useEffect(()=>{
   if(!supabase)return;
   let active=true;let initialTimer:ReturnType<typeof setTimeout>|null=null;
   const {data:{subscription}}=supabase.auth.onAuthStateChange((event,next)=>{
     if(!active)return;
     if(initialTimer!==null){clearTimeout(initialTimer);initialTimer=null;}
     if(event==="INITIAL_SESSION"&&!next){
       // Leave the SDK auth callback before re-entering getSession (SDK lock).
       initialTimer=setTimeout(()=>{if(active)void restoreSession();},0);return;
     }
     if(event==="PASSWORD_RECOVERY"&&next){writeRecovery(next.user.id);setMode("recovery");}
     else if(next&&recoverForUser(readRecovery(),next.user.id)){setMode("recovery");}
     else if(event==="SIGNED_OUT"){writeRecovery(null);setSessionHint(false);writePendingTarget("");setFirstTarget("");setMode("welcome");}
     else if(!next){return;}
     ++authGeneration.current;
     if(next)setSessionHint(true);
     setSession(next);setSessionProblem(false);setLoading(false);
   });
   return ()=>{active=false;++authGeneration.current;if(initialTimer!==null)clearTimeout(initialTimer);subscription.unsubscribe();};
 },[]);
 useEffect(()=>{if(!supabase||session||loading)return;const controller=new AbortController();void googleProviderAvailable(controller.signal).then(enabled=>{if(!controller.signal.aborted)setGoogleEnabled(enabled);});return()=>controller.abort();},[session,loading]);
 useEffect(()=>{if(!sessionProblem)return;const online=()=>{void restoreSession();};window.addEventListener("online",online);return()=>window.removeEventListener("online",online);},[sessionProblem]);
 async function googleSignIn(){
   if(!supabase||busy||!googleEnabled)return;setBusy(true);setNotice("");
   if(mode==="register"&&validFirstTarget(firstTarget))writePendingTarget(firstTarget);else writePendingTarget("");
   try{const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin+"/"}});if(error)setNotice("Não foi possível entrar com Google. Tente novamente.");}
   catch{setNotice("Sem conexão. Tente novamente.");}finally{setBusy(false);}
 }
 function changeMode(next:Mode){if(next==="login"){writePendingTarget("");setFirstTarget("");}setMode(next);setNotice("");setPassword("");setConfirmation("");}
 async function submit(event:FormEvent<HTMLFormElement>){
   event.preventDefault();
   if(!supabase||busy)return;
   if((mode==="register"||mode==="recovery")&&!validNewPassword(password,confirmation)){setNotice("Use pelo menos 12 caracteres e confirme a mesma senha.");return;}
   setBusy(true);setNotice("");
   try{
     if(mode==="login"){
       writePendingTarget("");
       const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
       if(error)setNotice("Não foi possível entrar. Verifique os dados e tente novamente.");
     }else if(mode==="register"){
       const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+"/",...(validFirstTarget(firstTarget)?{data:{lexorune_first_target:firstTarget}}:{})}});
       if(error)setNotice("Não foi possível criar a conta. Tente novamente.");
       else if(!data.session)changeMode("confirm");
     }else if(mode==="forgot"){
       // Same response for any address; do not reveal account existence.
       await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin});
       changeMode("sent");
     }else if(mode==="recovery"&&session){
       const {error}=await supabase.auth.updateUser({password});
       if(error){setNotice("Não foi possível redefinir a senha. Solicite um novo link e tente novamente.");return;}
       // Require fresh login after recovery. Keep the recovery gate if sign-out fails.
       const signedOut=await supabase.auth.signOut({scope:"local"});
       if(signedOut.error){setNotice("Senha atualizada. Saia e entre novamente.");return;}
       writeRecovery(null);setSession(null);changeMode("login");setNotice("Senha atualizada. Entre com sua nova senha.");
     }
   }catch{setNotice("Sem conexão. Tente novamente.");}
   finally{setBusy(false);}
 }
 async function logout(){
   if(!supabase||busy)return;
   setBusy(true);setNotice("");
   try{const {error}=await supabase.auth.signOut(); if(error)setNotice("Não foi possível sair. Tente novamente.");else{writeRecovery(null);setSession(null);setEmail("");setRequestedLocale(null);setSessionHint(false);writePendingTarget("");setFirstTarget("");changeMode("welcome");}}
   catch{setNotice("Sem conexão. Tente novamente.");}
   finally{setBusy(false);}
 }
 const inAdventure=Boolean(session&&!recovering);
 const heading=mode==="welcome"?"Um novo idioma. Um novo mundo.":mode==="target"?"Qual idioma quer aprender?":mode==="register"?"Criar conta":mode==="forgot"?"Recuperar senha":mode==="recovery"?"Definir nova senha":mode==="confirm"?"Confirme sua conta":mode==="sent"?"Confira seu e-mail":"Entrar";
 return <main className={"shell "+(inAdventure?"signed-in":"auth-shell"+(mode==="welcome"?" welcome-shell":""))}>
  <header className="brand"><img src="/icon.svg?v=20261215" alt="" width="58" height="58"/><h1>{brand.name}</h1><p>{t(brand.tagline)}</p>{inAdventure&&<div id="header-actions" className="header-actions"/>}</header>
  {!inAdventure&&<label className="locale-select"><select aria-label={t("Idioma da interface")} value={locale} onChange={e=>{const v=e.target.value as UiLocale;setRequestedLocale(v);setLocale(v);}}><option lang="pt-BR" value="pt-BR">PT · Português</option><option lang="en-GB" value="en-GB">EN · English</option></select></label>}
  {!inAdventure&&!loading&&<aside className="auth-art"><div className="auth-map"><IslandArt variant="en-GB"/><img className="auth-map-lexo" src="/mascot/lexo.webp" alt="Lexo" decoding="async" draggable={false}/></div><div className="auth-art-copy"><span className="eyebrow">{t("Sua jornada")}</span><h2>{t("Uma jornada começa com uma palavra.")}</h2><p>{t("Aprenda no seu ritmo.")}</p></div></aside>}
  <section className="panel" aria-labelledby="heading">
    {loading?<LexoLoading/>:session&&stateUser!==session.user.id?<LexoLoading/>:sessionProblem?<div className="auth-state"><h2 id="heading">{t("Não foi possível recuperar sua sessão")}</h2><p role="status">{t("Sua conexão ou sessão pode estar temporariamente indisponível. Tente novamente antes de entrar de novo.")}</p><button onClick={()=>void restoreSession()}>{t("Tentar novamente")}</button><button className="text-button" onClick={()=>{++authGeneration.current;setSessionProblem(false);setSession(null);changeMode("login");}}>{t("Entrar novamente")}</button></div>:!supabase?<><h2 id="heading">{t("A aventura está sendo preparada")}</h2><p>{t("O acesso será disponibilizado quando a conexão estiver configurada.")}</p></>:session&&!recovering?<LearnerApp key={session.user.id} userId={session.user.id} onLogout={logout} requestedLocale={requestedLocale} initialTarget={validFirstTarget(firstTarget)?firstTarget:validFirstTarget(session.user.user_metadata?.lexorune_first_target)?session.user.user_metadata.lexorune_first_target:undefined} onLocaleApplied={()=>setRequestedLocale(null)}/>:<>
    <div className="auth-heading"><img className="auth-heading-lexo" src="/mascot/lexo-head-happy.webp" width="56" height="56" alt="Lexo" decoding="async" draggable={false}/><h2 id="heading">{t(heading)}</h2></div>
    {mode==="welcome"?<div className="welcome-actions"><p>{t(brand.tagline)}</p><button type="button" onClick={()=>changeMode("target")}>{t("Começar agora")}</button><button type="button" className="text-button" onClick={()=>{setFirstTarget("");writePendingTarget("");changeMode("login");}}>{t("Já tenho uma conta")}</button></div>:mode==="target"?<div className="auth-state"><div className="choices" role="group" aria-label={t("Qual idioma quer aprender?")}>{targets.map(([v])=><button type="button" key={v} disabled={!validFirstTarget(v)} className={"choice target-choice "+(firstTarget===v?"selected":"")} aria-pressed={firstTarget===v} onClick={()=>{setFirstTarget(v);writePendingTarget(v);changeMode("register");}}><TargetDisplay code={v}/>{!validFirstTarget(v)&&<small> · {t("Em breve")}</small>}</button>)}</div><button className="text-button" onClick={()=>changeMode("welcome")}>{t("Voltar")}</button></div>:mode==="confirm"||mode==="sent"?<div className="auth-state"><p role="status">{t(mode==="confirm"?"Confira seu e-mail para confirmar a conta.":"Se houver uma conta com este e-mail, você receberá um link para redefinir a senha. Confira também o spam.")}</p><button disabled={busy} onClick={()=>changeMode("login")}>{t("Voltar ao login")}</button></div>:recovering&&!session?<div className="auth-state"><p role="alert">{t("Link inválido ou expirado. Solicite um novo link.")}</p><button onClick={()=>changeMode("forgot")}>{t("Recuperar senha")}</button></div>:<>
    {googleEnabled&&(mode==="login"||mode==="register")&&<button type="button" className="secondary google-auth" disabled={busy} onClick={()=>void googleSignIn()}>{t("Continuar com Google")}</button>}
    {mode==="register"&&validFirstTarget(firstTarget)&&<div className="auth-target-summary"><TargetDisplay code={firstTarget}/><button type="button" className="text-button" disabled={busy} onClick={()=>changeMode("target")}>{t("Alterar")}</button></div>}
    <form onSubmit={submit}>
      {mode!=="recovery"&&<><label htmlFor="email">{t("E-mail")}</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></>}
      {mode!=="forgot"&&<><label htmlFor="password">{t(recovering?"Nova senha":"Senha")}</label><input id="password" type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="login"?undefined:12} value={password} onChange={e=>setPassword(e.target.value)}/></>}
      {(mode==="register"||recovering)&&<><p className="hint">{t("Pelo menos 12 caracteres")}</p><label htmlFor="confirmation">{t("Confirmar senha")}</label><input id="confirmation" type="password" autoComplete="new-password" required minLength={12} value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></>}
      <button disabled={busy} type="submit">{t(busy?"Aguarde…":mode==="forgot"?"Enviar link":recovering?"Salvar nova senha":heading)}</button>
    </form>
    {mode==="login"?<><button className="text-button" disabled={busy} onClick={()=>changeMode("forgot")}>{t("Esqueci minha senha")}</button><button className="secondary" disabled={busy} onClick={()=>changeMode("target")}>{t("Criar uma conta")}</button><button className="text-button" disabled={busy} onClick={()=>changeMode("welcome")}>{t("Voltar")}</button></>:recovering?<button className="secondary" disabled={busy} onClick={logout}>{t("Sair")}</button>:<button className="secondary" disabled={busy} onClick={()=>changeMode("login")}>{t("Voltar ao login")}</button>}
    </>}
    </>}
    {notice&&<p role="status" className="notice">{t(notice)}</p>}
  </section>
  {!inAdventure&&<footer>{t("Um novo idioma. Um novo mundo.")}</footer>}
 </main>;
}
