import {laterDiscoveryItems} from "./later-discovery-items.ts";
import {extraStages,extraItems,extraItemId} from "./expression-extras.ts";
import {earlyPhases,target} from "./early-island.ts";
import {greetingSegments} from "./worlds/island/greet-next.ts";
import {contextualGreetingRevision} from "./worlds/island/greeting-activities.ts";
import {referencePhaseChunks,islandReferenceRevision} from "./worlds/island/reference-lessons.ts";
import type {TargetLocale} from "./study/core.ts";

// Provider-independent curriculum identity. Only authored phrases enter research.
export type NativeExampleKey={phase:string;chunk:string;variant:TargetLocale;phrase:string};
export type ResearchQuery=NativeExampleKey&{revision:string;query:string;language:"english"|"spanish";accent:"uk"|"us"|"es"|"la";url:string};
export const nativeVariants:readonly TargetLocale[]=["en-GB","en-US","es-ES","es-MX"];
export const youGlishIntegration=Object.freeze({status:"permission-pending",enabled:false,contact:"https://youglish.com/contact",docs:"https://youglish.com/api/doc/js-api"} as const);
const regional={ "en-GB":{language:"english",accent:"uk"}, "en-US":{language:"english",accent:"us"}, "es-ES":{language:"spanish",accent:"es"}, "es-MX":{language:"spanish",accent:"la"}} as const;
const queryText=(s:string)=>s.normalize("NFC").replace(/[¡!¿?.;,]+/g,"").trim();
export function researchQueries(variant:TargetLocale,phase:string,revision:"legacy"|"official"="official"):ResearchQuery[]{
 const extra=extraStages.find(x=>x.id===phase);
 if(extra)return extraItems(extra,variant).map((entry,index)=>{const phrase=entry.phrase,query=queryText(phrase),region=regional[variant];return {phase,chunk:extraItemId(extra,variant,index),variant,phrase,revision:"extra-media-v1",query,...region,url:"https://youglish.com/pronounce/"+encodeURIComponent(query)+"/"+region.language};});
 const later=laterDiscoveryItems(phase,variant);
 if(later.length)return later.map(({id,entry})=>{const phrase=entry.phrase,query=queryText(phrase),region=regional[variant];return {phase,chunk:id,variant,phrase,revision:"extra-media-v1",query,...region,url:"https://youglish.com/pronounce/"+encodeURIComponent(query)+"/"+region.language};});
 const p=earlyPhases.find(x=>x.id===phase);
 if(!p)return [];
 const chunks=revision==="official"?(phase==="island.greet"?greetingSegments(variant).flat().map(u=>u.chunk):referencePhaseChunks(phase,variant)):p.chunks;
 const seen=new Set<string>();
 return chunks.flatMap(chunk=>{
  if(seen.has(chunk.id))return [];seen.add(chunk.id);
  const phrase=target(chunk,variant),query=queryText(phrase),region=regional[variant];
  if(!query||query.length>160)return [];
  // Ordinary external research link; no widget, script, API call or automatic loading.
  return [{phase,chunk:chunk.id,variant,phrase,revision:revision==="official"?(phase==="island.greet"?contextualGreetingRevision:islandReferenceRevision):"legacy",query,...region,url:"https://youglish.com/pronounce/"+encodeURIComponent(query)+"/"+region.language}];
 });
}
// A reviewed, self-hosted example needs no external provider or cookies.
// Future authorised providers implement this same selection contract; never download a YouGlish clip.
export type LicensedNativeClip=NativeExampleKey&{id:string;provider:"local";src:string;captions:string;source:string;rights:string;reviewedOn:string;durationSeconds:number;transcript:string;approved:true};
export const approvedNativeClips:readonly LicensedNativeClip[]=Object.freeze([]);
// Match the actual taught words, not synonyms or substrings. Editorial AV verification remains mandatory.
export function transcriptContainsExpression(phrase:string,transcript:string){
 const words=(s:string)=>s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim();
 const target=words(phrase),spoken=words(transcript);
 return !!target&&(" "+spoken+" ").includes(" "+target+" ");
}
export function nativeClipFor(key:NativeExampleKey,clips:readonly LicensedNativeClip[]=approvedNativeClips,excluded:readonly string[]=[]){
 return clips.find(c=>!excluded.includes(c.id)&&c.approved===true&&c.provider==="local"&&c.phase===key.phase&&c.chunk===key.chunk&&c.variant===key.variant&&c.phrase===key.phrase&&c.durationSeconds>=1&&c.durationSeconds<=12&&/^\/media\/native\/[a-zA-Z0-9_-]+\.mp4$/.test(c.src)&&/^\/media\/native\/[a-zA-Z0-9_-]+\.vtt$/.test(c.captions)&&!!c.source.trim()&&!!c.rights.trim()&&transcriptContainsExpression(key.phrase,c.transcript)&&/^\d{4}-\d{2}-\d{2}$/.test(c.reviewedOn));
}
