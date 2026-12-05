import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { brand } from "./brand";
import {UiProvider,useUi} from "./lib/i18n";
import type {UiLocale} from "./lib/i18n";
import { LearnerApp } from "./LearnerApp";
import {IslandArt} from "./WorldArt";
import { supabase } from "./lib/supabase";

export function App(){return <UiProvider><AppContent/></UiProvider>}
function AppContent(){
 const {locale,setLocale,t}=useUi();
 const [session,setSession]=useState<Session|null>(null);
 const [requestedLocale,setRequestedLocale]=useState<UiLocale|null>(null);
 const [loading,setLoading]=useState(Boolean(supabase));
 const [mode,setMode]=useState<"login"|"register">("login");
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("");
 useEffect(()=>{
   if(!supabase)return;
   let active=true;
   const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{
     if(active){setSession(next);setLoading(false);}
   });
   return ()=>{active=false;subscription.unsubscribe();};
 },[]);
 async function submit(event:FormEvent<HTMLFormElement>){
   event.preventDefault();
   if(!supabase||busy)return;
   setBusy(true);setNotice("");
   try{
     if(mode==="login"){
       const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
       if(error)setNotice(t("Não foi possível entrar. Verifique os dados e tente novamente."));
     }else{
       const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin}});
       if(error)setNotice(t("Não foi possível criar a conta. Tente novamente."));
       else if(!data.session)setNotice(t("Confira seu e-mail para confirmar a conta."));
     }
   }catch{setNotice(t("Sem conexão. Tente novamente."));}
   finally{setBusy(false);}
 }
 async function logout(){
   if(!supabase||busy)return;
   setBusy(true);setNotice("");
   try{const {error}=await supabase.auth.signOut(); if(error)setNotice(t("Não foi possível sair. Tente novamente."));else{setPassword("");setEmail("");setRequestedLocale(null);}}
   catch{setNotice(t("Sem conexão. Tente novamente."));}
   finally{setBusy(false);}
 }
 return <main className={"shell "+(session?"signed-in":"auth-shell")}>
  <header className="brand"><img src="/icon.svg" alt="" width="58" height="58"/><h1>{brand.name}</h1><p>{t(brand.tagline)}</p></header>
  {!session&&<label className="locale-select">{t("Interface")}<select value={locale} onChange={e=>{const v=e.target.value as UiLocale;setRequestedLocale(v);setLocale(v);}}><option value="pt-BR">Português</option><option value="en-GB">English</option></select></label>}
  {!session&&!loading&&<aside className="auth-art"><IslandArt variant="en-GB"/><div><span className="eyebrow">{t("Sua jornada")}</span><h2>{t("Uma jornada começa com uma palavra.")}</h2><p>{t("Aprenda no seu ritmo.")}</p></div></aside>}
  <section className="panel" aria-labelledby="heading">
    {loading?<><h2 id="heading">{t("Abrindo sua aventura…")}</h2><p role="status">{t("Aguarde.")}</p></>:!supabase?<><h2 id="heading">{t("A aventura está sendo preparada")}</h2><p>{t("O acesso será disponibilizado quando a conexão estiver configurada.")}</p><small>{t("Versão de desenvolvimento 0.0.7")}</small></>:session?<LearnerApp key={session.user.id} userId={session.user.id} onLogout={logout} requestedLocale={requestedLocale} onLocaleApplied={()=>setRequestedLocale(null)}/>:<>
    <h2 id="heading">{mode==="login"?t("Entrar"):t("Criar conta")}</h2>
    <form onSubmit={submit}>
      <label htmlFor="email">{t("E-mail")}</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/>
      <label htmlFor="password">{t("Senha")}</label><input id="password" type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="register"?8:undefined} value={password} onChange={e=>setPassword(e.target.value)}/>
      <button disabled={busy} type="submit">{busy?t("Aguarde…"):mode==="login"?t("Entrar"):t("Criar conta")}</button>
    </form>
    <button className="secondary" disabled={busy} onClick={()=>{setMode(mode==="login"?"register":"login");setNotice("");setPassword("");}}>{mode==="login"?t("Criar uma conta"):t("Já tenho conta")}</button>
    </>}
    {notice&&<p role="status" className="notice">{notice}</p>}
  </section>
  <footer>{t("Um novo idioma. Um novo mundo.")}</footer>
 </main>;
}
