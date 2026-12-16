import {supabase} from "../supabase";
import {howToKey} from "./game-howto";
// "Primeira vez" guardada na conta (profiles.game_howto_seen) com cache local por usuário; sem conta ou sem coluna, vale o cache local.
async function userId(){try{if(!supabase)return null;const s=await supabase.auth.getSession();return s.data.session?.user.id??null;}catch{return null;}}
const key=(engine:string,user:string|null)=>howToKey(engine)+":"+(user??"anon");
function localSeen(engine:string,user:string|null){try{return localStorage.getItem(key(engine,user))==="1";}catch{return false;}}
function localMark(engine:string,user:string|null){try{localStorage.setItem(key(engine,user),"1");}catch{/* cache opcional */}}
async function remote(user:string){if(!supabase)return null;const r=await supabase.from("profiles").select("game_howto_seen").eq("user_id",user).maybeSingle();return r.error||!r.data?null:((r.data as {game_howto_seen?:string[]}).game_howto_seen??[]);}
export async function howToSeenAccount(engine:string){
 const user=await userId();if(localSeen(engine,user))return true;
 if(!user)return false;
 const rows=await remote(user).catch(()=>null);
 if(rows?.includes(engine)){localMark(engine,user);return true;}
 return false;
}
export async function markHowToSeenAccount(engine:string){
 const user=await userId();localMark(engine,user);
 if(!user||!supabase)return;
 try{const rows=await remote(user);if(!rows||rows.includes(engine))return;await supabase.from("profiles").update({game_howto_seen:[...rows,engine]}).eq("user_id",user);}catch{/* mantém o cache local */}
}
export async function clearHowToSeenAccount(engine:string){
 const user=await userId();try{localStorage.removeItem(key(engine,user));}catch{/* cache opcional */}
 if(!user||!supabase)return;
 try{const rows=await remote(user);if(!rows||!rows.includes(engine))return;await supabase.from("profiles").update({game_howto_seen:rows.filter(x=>x!==engine)}).eq("user_id",user);}catch{/* mantém */}
}
