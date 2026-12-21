// P03-10 · núcleo testável do espelho de estado do aluno (sem import de supabase nem Storage global).
// Garante: (1) escritas na fila pertencem a UMA conta e nunca são enviadas a outra; (2) falha de rede/sessão
// (resultado com `error`) recoloca na fila, sem perder; (3) reenvio é idempotente (upsert por user_id+key).
type Row={user_id:string;key:string;value:string;updated_at:string};
export type StateClient={from:(table:string)=>any};
export type StateStore={keys:()=>string[];get:(k:string)=>string|null;set:(k:string,v:string)=>void;remove:(k:string)=>void};
const DEVICE=/^lexorune[:.](ui-locale|sound-enabled|game-mix-v1|haptics|recording-mode|effects|perf|auth-|password-recovery|studio|cinema|first-target|avatar|account-state|game-howto|funnel|demo)/;
const USER_KEY="lexorune:account-state-user";
export const mirrored=(k:string)=>/^lexorune[:.]/.test(k)&&!DEVICE.test(k);
export function createAccountState(deps:{client:()=>StateClient|null;store:StateStore;delay?:number;now?:()=>string}){
 const delay=deps.delay??800,now=deps.now??(()=>new Date().toISOString());
 let user:string|null=null,timer:ReturnType<typeof setTimeout>|null=null;
 const queue=new Map<string,{owner:string;value:string|null}>();
 async function flush(){
  timer=null;const u=user,client=deps.client();if(!u||!client||!queue.size)return;
  // Entradas de outra conta são descartadas, nunca enviadas.
  for(const [k,e] of [...queue])if(e.owner!==u)queue.delete(k);
  const items=[...queue];queue.clear();
  const up:Row[]=items.filter(([,e])=>e.value!==null).map(([key,e])=>({user_id:u,key,value:e.value as string,updated_at:now()})),del=items.filter(([,e])=>e.value===null).map(([k])=>k);
  let failed=false;
  try{
   if(up.length){const r=await client.from("learner_state").upsert(up,{onConflict:"user_id,key"});if(r?.error)failed=true;}
   if(del.length){const r=await client.from("learner_state").delete().eq("user_id",u).in("key",del);if(r?.error)failed=true;}
  }catch{failed=true;}
  // Falha (rede, sessão vencida): devolve à fila sem sobrescrever escrita mais nova da mesma conta.
  if(failed)for(const [k,e] of items)if(!queue.has(k)&&user===e.owner)queue.set(k,e);
 }
 function enqueue(k:string,v:string|null){if(!user||!mirrored(k))return;queue.set(k,{owner:user,value:v});if(!timer)timer=setTimeout(()=>void flush(),delay);}
 return {
  onSet:(k:string,v:string)=>enqueue(k,v),onRemove:(k:string)=>enqueue(k,null),flush,
  pending:()=>queue.size,currentUser:()=>user,
  /** Chamada no login. Trocar de conta limpa a fila e as chaves locais ANTES de qualquer escrita da nova conta. */
  async start(userId:string){
   const client=deps.client();if(!client)return;
   try{
    const prev=deps.store.get(USER_KEY);
    user=null;queue.clear();if(timer){clearTimeout(timer);timer=null;}
    if(prev&&prev!==userId){for(const k of deps.store.keys())if(mirrored(k))deps.store.remove(k);}
    deps.store.set(USER_KEY,userId);
    const r=await client.from("learner_state").select("key,value").eq("user_id",userId).limit(5000);
    const remote=new Map<string,string>((r?.data??[]).map((x:{key:string;value:string})=>[x.key,x.value]));
    for(const [k,v] of remote)if(deps.store.get(k)===null)deps.store.set(k,v);
    user=userId;
    // Local mais novo que a conta (ou ausente nela) volta a ser enviado.
    for(const k of deps.store.keys())if(mirrored(k)){const v=deps.store.get(k);if(v!==null&&remote.get(k)!==v)enqueue(k,v);}
   }catch{user=userId;}
  },
  /** Saída da conta: não envia mais nada em nome dela e esquece a fila. O cache local fica para a mesma conta voltar. */
  stop(){user=null;queue.clear();if(timer){clearTimeout(timer);timer=null;}}
 };
}
