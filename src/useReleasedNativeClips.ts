import {useEffect,useState} from "react";
import {supabase} from "./lib/supabase";
import {eligibleStagedClips,stagedNativeClips} from "./lib/native-media-review";
import type {NativeExampleKey,LicensedNativeClip} from "./lib/native-examples";
// Only query when a local staged asset exists. Fail closed; do not cache editorial approval across lessons.
export function useReleasedNativeClips(example:NativeExampleKey){
 const scope=JSON.stringify([example.phase,example.chunk,example.variant,example.phrase]);
 const [result,setResult]=useState<{scope:string;clips:LicensedNativeClip[]}>({scope:"",clips:[]});
 useEffect(()=>{let active=true;setResult({scope,clips:[]});const matching=stagedNativeClips.filter(c=>c.phase===example.phase&&c.chunk===example.chunk&&c.variant===example.variant&&c.phrase===example.phrase);
  if(!supabase||!matching.length)return;
  void Promise.resolve(supabase.from("native_media_release_keys").select("review_key").in("review_key",matching.map(c=>c.reviewKey))).then(r=>{if(active&&!r.error)setResult({scope,clips:eligibleStagedClips(example,r.data.map(x=>x.review_key),matching)});}).catch(()=>{});
  return()=>{active=false;};
 },[scope]);
 return result.scope===scope?result.clips:[];
}
