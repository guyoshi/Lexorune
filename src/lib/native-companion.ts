import {supabase} from "./supabase";
type Candidate={id:string;category:string;text:string};
const active=new Map<string,Promise<string|undefined>>();
async function stableId(key:string){const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key))).slice(0,16);bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const s=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");return [s.slice(0,8),s.slice(8,12),s.slice(12,16),s.slice(16,20),s.slice(20)].join("-");}
export function chooseCompanion(adventureId:string,purpose:"daily_greeting"|"memory_question",slot:string,choices:readonly Candidate[]):Promise<string|undefined>{
 if(!supabase||choices.length<2)return Promise.resolve(undefined);
 const key="lexorune:native-companion:"+adventureId+":"+purpose+":"+slot;
 try{const cached=localStorage.getItem(key);if(cached&&choices.some(c=>c.id===cached))return Promise.resolve(cached);}catch{}
 const current=active.get(key);if(current)return current;
 const client=supabase;
 const task=(async()=>{try{const requestId=await stableId(key),s=await client.auth.getSession();if(s.error||!s.data.session?.access_token)return undefined;
 const r=await client.functions.invoke("native-ai-pilot",{body:{action:"companion_choice",requestId,adventureId,purpose,choices:choices.slice(0,8)},headers:{Authorization:"Bearer "+s.data.session.access_token,apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY.trim()}});
 const id=r.data?.result?.id;if(r.error||!choices.slice(0,8).some(c=>c.id===id))return undefined;
 try{localStorage.setItem(key,id);}catch{}return id as string;
 }catch{return undefined;}})();
 active.set(key,task);void task.finally(()=>active.delete(key));return task;
}
