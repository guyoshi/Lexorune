import {supabase} from "./supabase";
export type StudioAccess="allowed"|"ordinary"|"unavailable";
// Explicit authenticated credentials for every Studio action; never fall back to the public key as a bearer.
export async function invokeStudio(body:Record<string,unknown>){
 if(!supabase)throw Error("Studio unavailable");
 const {data,error}=await supabase.auth.getSession();
 const token=data.session?.access_token;
 if(error||!token)throw Error("Studio session unavailable");
 return supabase.functions.invoke("studio",{body,headers:{Authorization:"Bearer "+token,apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY.trim()}});
}
export async function checkStudioAccess():Promise<StudioAccess>{
 try{
  const r=await invokeStudio({action:"access"});
  if(!r.error&&r.data?.admin===true)return "allowed";
  // A transport/gateway/auth error is NOT proof that this is an ordinary learner.
  // O servidor atual (18/12/2026) responde à sonda com 200 {admin:false}; implantações anteriores respondem 403 {admin:false}. Ambos significam aluno comum.
  const response=r.error?.context;
  if(response instanceof Response&&response.status===403){const payload=await response.clone().json().catch(()=>null);if(payload?.admin===false)return "ordinary";}
  if(!r.error&&r.data?.admin===false)return "ordinary";
  return "unavailable";
 }catch{return "unavailable";}
}
