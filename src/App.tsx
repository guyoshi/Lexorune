import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { brand, appVersion } from "./brand";
import {UiProvider,useUi} from "./lib/i18n";
import type {UiLocale} from "./lib/i18n";
import { LearnerApp } from "./LearnerApp";
import {IslandArt} from "./WorldArt";
import { supabase } from "./lib/supabase";
import {recoveryMarker,validNewPassword,recoverForUser} from "./lib/auth-flow";
type Mode="login"|"register"|"confirm"|"forgot"|"sent"|"recovery";
function readRecovery(){try{return sessionStorage.getItem(recoveryMarker);}catch{return null;}}
function writeRecovery(id:string|null){try{if(id)sessionStorage.setItem(recoveryMarker,id);else sessionStorage.removeItem(recoveryMarker);}catch{}}
export function App(){return <UiProvider><AppContent/></UiProvider>}
function AppContent(){
 const {locale,setLocale,t}=useUi();
 const [session,setSession]=useState<Session|null>(null);
 const [requestedLocale,setRequestedLocale]=useState<UiLocale|null>(null);
 const [loading,setLoading]=useState(Boolean(supabase));
 const [mode,setMode]=useState<Mode>("login");
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [confirmation,setConfirmation]=useState("");
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("");
 const recovering=mode==="recovery";
 useEffect(()=>{
   if(!supabase)return;
   let active=true;
   const {data:{subscription}}=supabase.auth.onAuthStateChange((event,next)=>{
     if(!active)return;
     if(event==="PASSWORD_RECOVERY"&&next){
       writeRecovery(next.user.id);
       setMode("recovery");
     }else if(event==="INITIAL_SESSION"&&recoverForUser(readRecovery(),next?.user.id)){
       setMode("recovery");
     }else if(event==="SIGNED_OUT"){
       writeRecovery(null);
       setMode("login");
     }
     setSession(next);setLoading(false);
   });
   return ()=>{active=false;subscription.unsubscribe();};
 },[]);
 function changeMode(next:Mode){setMode(next);setNotice("");setPassword("");setConfirmation("");}
 async function submit(event:FormEvent<HTMLFormElement>){
   event.preventDefault();
   if(!supabase||busy)return;
   if((mode==="register"||mode==="recovery")&&!validNewPassword(password,confirmation)){setNotice("Use pelo menos 12 caracteres e confirme a mesma senha.");return;}
   setBusy(true);setNotice("");
   try{
     if(mode==="login"){
       const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
       if(error)setNotice("Não foi possível entrar. Verifique os dados e tente novamente.");
     }else if(mode==="register"){
       const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin}});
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
   try{const {error}=await supabase.auth.signOut(); if(error)setNotice("Não foi possível sair. Tente novamente.");else{writeRecovery(null);setSession(null);setEmail("");setRequestedLocale(null);changeMode("login");}}
   catch{setNotice("Sem conexão. Tente novamente.");}
   finally{setBusy(false);}
 }
 const inAdventure=Boolean(session&&!recovering);
 const heading=mode==="register"?"Criar conta":mode==="forgot"?"Recuperar senha":mode==="recovery"?"Definir nova senha":mode==="confirm"?"Confirme sua conta":mode==="sent"?"Confira seu e-mail":"Entrar";
 return <main className={"shell "+(inAdventure?"signed-in":"auth-shell")}>
  <header className="brand"><img src="/icon.svg" alt="" width="58" height="58"/><h1>{brand.name}<small className="app-version" aria-label={"Lexorune "+appVersion}>v{appVersion}</small></h1><p>{t(brand.tagline)}</p>{inAdventure&&<div id="header-actions" className="header-actions"/>}</header>
  {!inAdventure&&<label className="locale-select">{t("Interface")}<select value={locale} onChange={e=>{const v=e.target.value as UiLocale;setRequestedLocale(v);setLocale(v);}}><option lang="pt-BR" value="pt-BR">Português</option><option lang="en-GB" value="en-GB">English</option></select></label>}
  {!inAdventure&&!loading&&<aside className="auth-art"><div className="auth-map"><IslandArt variant="en-GB"/><img className="auth-map-lexo" src="/mascot/lexo.webp" alt="Lexo" decoding="async" draggable={false}/></div><div className="auth-art-copy"><span className="eyebrow">{t("Sua jornada")}</span><h2>{t("Uma jornada começa com uma palavra.")}</h2><p>{t("Aprenda no seu ritmo.")}</p></div></aside>}
  <section className="panel" aria-labelledby="heading">
    {loading?<div className="app-splash"><img src="/icon.svg" alt="" className="splash-logo"/><img src="/mascot/lexo-head-happy.webp" alt="" className="splash-lexo"/><h2 id="heading">{t("Abrindo sua aventura…")}</h2><p role="status">{t("Aguarde.")}</p></div>:!supabase?<><h2 id="heading">{t("A aventura está sendo preparada")}</h2><p>{t("O acesso será disponibilizado quando a conexão estiver configurada.")}</p><small>{t("Versão de desenvolvimento 0.0.7")}</small></>:session&&!recovering?<LearnerApp key={session.user.id} userId={session.user.id} onLogout={logout} requestedLocale={requestedLocale} onLocaleApplied={()=>setRequestedLocale(null)}/>:<>
    <div className="auth-heading"><img className="auth-heading-lexo" src="/mascot/lexo-head-happy.webp" width="56" height="56" alt="Lexo" decoding="async" draggable={false}/><h2 id="heading">{t(heading)}</h2></div>
    {mode==="confirm"||mode==="sent"?<div className="auth-state"><p role="status">{t(mode==="confirm"?"Confira seu e-mail para confirmar a conta.":"Se houver uma conta com este e-mail, você receberá um link para redefinir a senha. Confira também o spam.")}</p><button disabled={busy} onClick={()=>changeMode("login")}>{t("Voltar ao login")}</button></div>:recovering&&!session?<div className="auth-state"><p role="alert">{t("Link inválido ou expirado. Solicite um novo link.")}</p><button onClick={()=>changeMode("forgot")}>{t("Recuperar senha")}</button></div>:<>
    <form onSubmit={submit}>
      {mode!=="recovery"&&<><label htmlFor="email">{t("E-mail")}</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></>}
      {mode!=="forgot"&&<><label htmlFor="password">{t(recovering?"Nova senha":"Senha")}</label><input id="password" type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="login"?undefined:12} value={password} onChange={e=>setPassword(e.target.value)}/></>}
      {(mode==="register"||recovering)&&<><p className="hint">{t("Pelo menos 12 caracteres")}</p><label htmlFor="confirmation">{t("Confirmar senha")}</label><input id="confirmation" type="password" autoComplete="new-password" required minLength={12} value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></>}
      <button disabled={busy} type="submit">{t(busy?"Aguarde…":mode==="forgot"?"Enviar link":recovering?"Salvar nova senha":heading)}</button>
    </form>
    {mode==="login"?<><button className="text-button" disabled={busy} onClick={()=>changeMode("forgot")}>{t("Esqueci minha senha")}</button><button className="secondary" disabled={busy} onClick={()=>changeMode("register")}>{t("Criar uma conta")}</button></>:recovering?<button className="secondary" disabled={busy} onClick={logout}>{t("Sair")}</button>:<button className="secondary" disabled={busy} onClick={()=>changeMode("login")}>{t("Voltar ao login")}</button>}
    </>}
    </>}
    {notice&&<p role="status" className="notice">{t(notice)}</p>}
  </section>
  {!inAdventure&&<footer>{t("Um novo idioma. Um novo mundo.")}</footer>}
 </main>;
}
