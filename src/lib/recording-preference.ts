export type RecordingMode="hold"|"tap";
const key="lexorune:recording-mode";
export function recordingMode():RecordingMode{try{return localStorage.getItem(key)==="tap"?"tap":"hold";}catch{return "hold";}}
export function setRecordingMode(mode:RecordingMode):RecordingMode{const value=mode==="tap"?"tap":"hold";try{localStorage.setItem(key,value);}catch{}return value;}
// Leave generous thinking/speaking time, but stay below the 15 s server WAV ceiling.
export function recordingLimitMs(examples:string|readonly string[]|undefined=undefined):number{
 if(!examples)return 12000;
 const list=typeof examples==="string"?[examples]:examples;
 const words=Math.max(0,...list.map(s=>s.trim().split(/\s+/u).filter(Boolean).length));
 return words?Math.min(12000,Math.max(5000,3500+words*650)):12000;
}
export const holdThresholdMs=240;
export const hintAfterAttempts=3;
