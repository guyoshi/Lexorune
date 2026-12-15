import {supabase} from "./supabase";
import {acceptSilentSync,parseSilentOperations,prepareSilentSync} from "./silent-mode";
import type {SilentScope} from "./silent-mode";
// One in-flight request per adventure/locale. Local writes during a request
// stay queued and are merged with the returned snapshot before another batch.
const flights=new Map<string,Promise<boolean>>();
export function syncSilentSchedule(scope:SilentScope):Promise<boolean>{
 const key=scope.id+":"+scope.target_locale,existing=flights.get(key);if(existing)return existing;
 if(!supabase||typeof window==="undefined")return Promise.resolve(false);
 const client=supabase;
 const task=(async()=>{try{
  for(let i=0;i<20;i++){
   const sent=prepareSilentSync(scope).slice(0,500);
   const result=await client.rpc("lexorune_sync_silent_v2",{p_adventure_id:scope.id,p_target_locale:scope.target_locale,p_ops:sent});
   if(result.error||!Array.isArray(result.data))return false;
   const remote=parseSilentOperations(result.data);if(remote.length!==result.data.length)return false;
   if(acceptSilentSync(scope,sent,remote)===0)return true;
  }
  return false;
 }catch{return false;}})();
 flights.set(key,task);void task.finally(()=>{if(flights.get(key)===task)flights.delete(key);});return task;
}
