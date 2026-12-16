import {useEffect,useState} from "react";
import {supabase} from "./lib/supabase";
import {stagedNativeClips} from "./lib/native-media-staged";
import type {NativeExampleKey,LicensedNativeClip} from "./lib/native-examples";
// Only query when a local staged asset exists. Fail closed; do not cache editorial approval across lessons.
// The review/editorial modules load only in the branch that can use them, never with the lesson itself.
export function useReleasedNativeClips(example:NativeExampleKey){
 const scope=JSON.stringify([example.phase,example.chunk,example.variant,example.phrase]);
 const [result,setResult]=useState<{scope:string;clips:LicensedNativeClip[]}>({scope:"",clips:[]});
 useEffect(()=>{let active=true;setResult({scope,clips:[]});const matching=stagedNativeClips.filter(c=>c.phase===example.phase&&c.chunk===example.chunk&&c.variant===example.variant&&c.phrase===example.phrase);
  const client=supabase;
  if(!client||!matching.length)return;
  void (async()=>{try{
   const r=await client.from("native_media_release_keys").select("review_key").in("review_key",matching.map(c=>c.reviewKey));
   if(!active||r.error)return;
   const {eligibleStagedClips}=await import("./lib/native-media-review");
   if(active)setResult({scope,clips:eligibleStagedClips(example,r.data.map(x=>x.review_key),matching)});
  }catch{}})();
  return()=>{active=false;};
 },[scope]);
 return result.scope===scope?result.clips:[];
}
