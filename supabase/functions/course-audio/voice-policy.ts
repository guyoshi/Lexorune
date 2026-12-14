import {audioLocales} from "../../../src/lib/audio-key.ts";
import type {AudioLocale} from "../../../src/lib/audio-key.ts";
const valid=(x:unknown):x is string=>typeof x==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(x);
export type CourseVoicePools=Partial<Record<AudioLocale,string[]>>;
// Explicit reviewed pools only. Missing pools retain the old single-voice configuration.
// Invalid supplied configuration must fail closed instead of silently picking a different voice.
export function courseVoicePools(raw:string,base:Record<string,string>){
 let pools:CourseVoicePools={},validConfig=true;
 try{
  const value=JSON.parse(raw||"{}");
  if(!value||typeof value!=="object"||Array.isArray(value)||Object.keys(value).some(k=>!audioLocales.includes(k as AudioLocale)))throw Error("voice pools");
  for(const locale of audioLocales){
   if(Object.hasOwn(value,locale)){
    const list=value[locale];
    if(!Array.isArray(list)||list.length<2||list.length>8||!list.every(valid)||new Set(list).size!==list.length)throw Error("voice pool");
    pools[locale]=list;
   }else if(valid(base[locale]))pools[locale]=[base[locale]];
  }
 }catch{pools={};validConfig=false;}
 return {pools,validConfig};
}
export function courseVoiceFor(key:string,locale:string,pools:CourseVoicePools,speaker?:0|1){
 const list=pools[locale as AudioLocale]??[];
 if(!list.length)return "";
 // A/B dialogue takes share the original locale/text cache key, but new recordings
 // use consistent voice slots when at least two reviewed voices exist.
 if(speaker!==undefined)return list[speaker%list.length];
 const hex=key.match(/\/([a-f0-9]{64})\.mp3$/)?.[1];
 if(!hex)return "";
 return list[parseInt(hex.slice(0,8),16)%list.length];
}
export function voiceApprovalPayload(pools:CourseVoicePools,base:Record<string,string>){
 // Preserve the digest of unchanged one-voice configurations.
 return audioLocales.every(l=>(pools[l]?.length??0)<=1)?audioLocales.map(l=>base[l]??""):audioLocales.map(l=>pools[l]??[]);
}
