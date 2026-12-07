// Only remove Lexorune application data for the current learner/adventures, plus device-level preferences.
// Supabase's auth session, other accounts' scoped drafts and unrelated origins are preserved.
export const RESET_CONFIRMATION="RESET_LEXORUNE";
export function resetStorageKey(key:string,userId:string,adventureIds:readonly string[]){
 if(!key.startsWith("lexorune:"))return false;
 if(["lexorune:ui-locale","lexorune:sound-enabled","lexorune:game-mix-v1"].includes(key))return true;
 const segments=key.split(":");
 return segments.includes(userId)||adventureIds.some(id=>segments.includes(id));
}
export function clearResetStorage(userId:string,adventureIds:readonly string[]){
 for(const name of ["localStorage","sessionStorage"] as const){
  try{const store=window[name],keys=Array.from({length:store.length},(_,i)=>store.key(i));for(const key of keys)if(key&&resetStorageKey(key,userId,adventureIds))store.removeItem(key);}catch{/* Browser storage can be disabled. Server remains authoritative. */}
 }
}
