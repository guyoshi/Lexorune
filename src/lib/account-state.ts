import {supabase} from "./supabase";
import {createAccountState,mirrored} from "./account-state-core";
// Estado do aluno na conta: o localStorage vira só cache. Toda chave "lexorune…" de progresso/descoberta/introdução
// é espelhada em public.learner_state; no login, o que falta no aparelho é preenchido a partir da conta.
// A lógica vive em account-state-core.ts (testável); aqui só se liga ao supabase e ao localStorage.
export {mirrored};
let installed=false;
const core=createAccountState({client:()=>supabase,store:{keys:()=>Object.keys(localStorage),get:k=>localStorage.getItem(k),set:(k,v)=>localStorage.setItem(k,v),remove:k=>localStorage.removeItem(k)}});
function install(){
 if(installed||typeof Storage==="undefined")return;installed=true;
 const set=Storage.prototype.setItem,rem=Storage.prototype.removeItem;
 Storage.prototype.setItem=function(k:string,v:string){set.call(this,k,v);if(this===window.localStorage)core.onSet(k,String(v));};
 Storage.prototype.removeItem=function(k:string){rem.call(this,k);if(this===window.localStorage)core.onRemove(k);};
}
export async function startAccountState(userId:string){if(!supabase)return;install();await core.start(userId);}
export function stopAccountState(){core.stop();}
