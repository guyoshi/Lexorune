export type RecordingMode="hold"|"tap";
export type RecordingPreference=RecordingMode|"auto";
// v1 stored "hold" as the universal default. Start v2 in adaptive mode instead.
const key="lexorune:recording-mode-v2";
export function recordingPreference():RecordingPreference{try{const v=localStorage.getItem(key);return v==="tap"||v==="hold"?v:"auto";}catch{return "auto";}}
export function setRecordingMode(mode:RecordingPreference):RecordingPreference{const value=mode==="tap"||mode==="hold"?mode:"auto";try{localStorage.setItem(key,value);}catch{}return value;}
export function recordingMode(pointerType?:string,preference=recordingPreference()):RecordingMode{
 if(preference!=="auto")return preference;
 if(pointerType==="touch")return "hold";
 if(pointerType==="mouse"||pointerType==="pen")return "tap";
 try{return typeof window!=="undefined"&&window.matchMedia("(pointer: coarse)").matches?"hold":"tap";}catch{return "tap";}
}
// Leave generous thinking/speaking time, but stay below the 15 s server WAV ceiling.
export function recordingLimitMs(examples:string|readonly string[]|undefined=undefined):number{
 if(!examples)return 12000;
 const list=typeof examples==="string"?[examples]:examples;
 const words=Math.max(0,...list.map(s=>s.trim().split(/\s+/u).filter(Boolean).length));
 return words?Math.min(12000,Math.max(5000,3500+words*650)):12000;
}
export const holdThresholdMs=240;
export const hintAfterAttempts=3;
