import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
// Reject legacy JWT keys and secret keys; use a publishable key only.
export const supabase = url && key?.startsWith("sb_publishable_") && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)
  ? createClient(url, key, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})
  : null;

 // Public auth settings expose enabled providers, not OAuth secrets. Fail closed.
 export async function googleProviderAvailable(signal?:AbortSignal):Promise<boolean>{
  if(!supabase||!url||!key)return false;
  try{const response=await fetch(url.replace(/\/$/,"")+"/auth/v1/settings",{headers:{apikey:key},signal,cache:"no-store"});
   if(!response.ok)return false;const settings=await response.json();return settings?.external?.google===true;
  }catch{return false;}
 }
