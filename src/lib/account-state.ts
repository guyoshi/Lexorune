import {supabase} from "./supabase";
// Estado do aluno na conta: o localStorage vira só cache. Toda chave "lexorune…" de progresso/descoberta/introdução
// é espelhada em public.learner_state; no login, o que falta no aparelho é preenchido a partir da conta.
const DEVICE=/^lexorune[:.](ui-locale|sound-enabled|game-mix-v1|haptics|recording-mode|effects|perf|auth-|password-recovery|studio|cinema|first-target|avatar|account-state|game-howto)/;
const USER_KEY="lexorune:account-state-user";
export const mirrored=(k:string)=>/^lexorune[:.]/.test(k)&&!DEVICE.test(k);
let user:string|null=null;const queue=new Map<string,string|null>();let timer:ReturnType<typeof setTimeout>|null=null;let installed=false;
async function flush(){
 timer=null;const u=user;if(!u||!supabase||!queue.size)return;
 const items=[...queue];queue.clear();const up=items.filter(([,v])=>v!==null).map(([key,v])=>({user_id:u,key,value:v as string,updated_at:new Date().toISOString()})),del=items.filter(([,v])=>v===null).map(([k])=>k);
 try{if(up.length)await supabase.from("learner_state").upsert(up,{onConflict:"user_id,key"});if(del.length)await supabase.from("learner_state").delete().eq("user_id",u).in("key",del);}catch{for(const [k,v] of items)if(!queue.has(k))queue.set(k,v);}
}
function enqueue(k:string,v:string|null){if(!user||!mirrored(k))return;queue.set(k,v);if(!timer)timer=setTimeout(()=>void flush(),800);}
function install(){
 if(installed||typeof Storage==="undefined")return;installed=true;
 const set=Storage.prototype.setItem,rem=Storage.prototype.removeItem;
 Storage.prototype.setItem=function(k:string,v:string){set.call(this,k,v);if(this===window.localStorage)enqueue(k,String(v));};
 Storage.prototype.removeItem=function(k:string){rem.call(this,k);if(this===window.localStorage)enqueue(k,null);};
}
export async function startAccountState(userId:string){
 if(!supabase)return;install();
 try{
  const prev=localStorage.getItem(USER_KEY);
  if(prev&&prev!==userId){for(const k of Object.keys(localStorage))if(mirrored(k))localStorage.removeItem(k);}
  user=null;localStorage.setItem(USER_KEY,userId);
  const r=await supabase.from("learner_state").select("key,value").eq("user_id",userId).limit(5000);
  const remote=new Map((r.data??[]).map(x=>[x.key as string,x.value as string]));
  for(const [k,v] of remote)if(localStorage.getItem(k)===null)localStorage.setItem(k,v);
  user=userId;
  for(const k of Object.keys(localStorage))if(mirrored(k)&&!remote.has(k)){const v=localStorage.getItem(k);if(v!==null)enqueue(k,v);}
 }catch{user=userId;}
}
