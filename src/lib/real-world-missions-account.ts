import {supabase} from "./supabase";
import {missionsKey,parseMissionChecks} from "./real-world-missions";
// Marcas das missões na conta (profiles.real_world_checks) com cache local; sem conta ou sem coluna, vale o cache local.
async function userId(){try{if(!supabase)return null;const s=await supabase.auth.getSession();return s.data.session?.user.id??null;}catch{return null;}}
const slot=(adventure:string,world:string)=>adventure+":"+world;
function readLocal(adventure:string,locale:string,world:string){try{return parseMissionChecks(JSON.parse(localStorage.getItem(missionsKey(adventure,locale,world))??"null"),world);}catch{return [];}}
function writeLocal(adventure:string,locale:string,world:string,ids:string[]){try{localStorage.setItem(missionsKey(adventure,locale,world),JSON.stringify(ids));}catch{/* cache opcional */}}
async function remoteAll(user:string){if(!supabase)return null;const r=await supabase.from("profiles").select("real_world_checks").eq("user_id",user).maybeSingle();return r.error||!r.data?null:((r.data as {real_world_checks?:Record<string,unknown>}).real_world_checks??{});}
export async function loadMissionChecks(adventure:string,locale:string,world:string):Promise<string[]>{
 const local=readLocal(adventure,locale,world),user=await userId();if(!user)return local;
 try{const all=await remoteAll(user);if(!all)return local;const remote=parseMissionChecks(all[slot(adventure,world)],world),merged=[...new Set([...remote,...local])];if(merged.length!==remote.length)void saveMissionChecks(adventure,locale,world,merged);writeLocal(adventure,locale,world,merged);return merged;}catch{return local;}
}
export async function saveMissionChecks(adventure:string,locale:string,world:string,ids:string[]){
 writeLocal(adventure,locale,world,ids);
 const user=await userId();if(!user||!supabase)return;
 try{const all=await remoteAll(user);if(!all)return;await supabase.from("profiles").update({real_world_checks:{...all,[slot(adventure,world)]:ids}}).eq("user_id",user);}catch{/* mantém o cache local */}
}
