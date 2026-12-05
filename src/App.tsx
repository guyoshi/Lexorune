import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { brand } from "./brand";
import { supabase } from "./lib/supabase";

export function App(){
 const [session,setSession]=useState<Session|null>(null);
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
       if(error)setNotice("Não foi possível entrar. Verifique os dados e tente novamente.");
     }else{
       const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin}});
       if(error)setNotice("Não foi possível criar a conta. Tente novamente.");
       else if(!data.session)setNotice("Confira seu e-mail para confirmar a conta.");
     }
   }catch{setNotice("Sem conexão. Tente novamente.");}
   finally{setBusy(false);}
 }
 async function logout(){
   if(!supabase||busy)return;
   setBusy(true);setNotice("");
   try{const {error}=await supabase.auth.signOut(); if(error)setNotice("Não foi possível sair. Tente novamente.");else{setPassword("");setEmail("");}}
   catch{setNotice("Sem conexão. Tente novamente.");}
   finally{setBusy(false);}
 }
 return <main className="shell">
  <header className="brand"><img src="/icon.svg" alt="" width="58" height="58"/><h1>{brand.name}</h1><p>{brand.tagline}</p></header>
  <section className="panel" aria-labelledby="heading">
    {loading?<><h2 id="heading">Abrindo sua aventura…</h2><p role="status">Aguarde.</p></>:!supabase?<><h2 id="heading">A aventura está sendo preparada</h2><p>O acesso será disponibilizado quando a conexão estiver configurada.</p><small>Versão de desenvolvimento 0.0.1</small></>:session?<><h2 id="heading">Bem-vindo à aventura!</h2><p>O acesso está conectado. As primeiras aventuras serão adicionadas na próxima etapa.</p><button disabled={busy} onClick={logout}>Sair</button></>:<>
    <h2 id="heading">{mode==="login"?"Entrar":"Criar conta"}</h2>
    <form onSubmit={submit}>
      <label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/>
      <label htmlFor="password">Senha</label><input id="password" type="password" autoComplete={mode==="login"?"current-password":"new-password"} required minLength={mode==="register"?8:undefined} value={password} onChange={e=>setPassword(e.target.value)}/>
      <button disabled={busy} type="submit">{busy?"Aguarde…":mode==="login"?"Entrar":"Criar conta"}</button>
    </form>
    <button className="secondary" disabled={busy} onClick={()=>{setMode(mode==="login"?"register":"login");setNotice("");setPassword("");}}>{mode==="login"?"Criar uma conta":"Já tenho conta"}</button>
    </>}
    {notice&&<p role="status" className="notice">{notice}</p>}
  </section>
  <footer>Um novo idioma. Um novo mundo.</footer>
 </main>;
}
