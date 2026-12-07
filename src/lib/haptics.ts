export const hapticPatterns={tap:8,correct:18,incorrect:[12,35,12],note:10,complete:[18,45,25]} as const;
export type HapticKind=keyof typeof hapticPatterns;
const key="lexorune:haptics:v1";let preference=true;try{preference=localStorage.getItem(key)!=="0";}catch{}
export function hapticsEnabled(){return preference;}
export function setHapticsEnabled(v:boolean){preference=v;try{localStorage.setItem(key,v?"1":"0");if(!v&&typeof navigator.vibrate==="function")navigator.vibrate(0);}catch{}return v;}
const seen=new Set<string>();let last=0;
export function haptic(kind:HapticKind,id?:string){if(typeof navigator==="undefined"||typeof navigator.vibrate!=="function"||typeof window==="undefined"||!window.matchMedia("(pointer: coarse)").matches||document.hidden||!preference||navigator.userActivation?.hasBeenActive===false)return false;if(id&&seen.has(id))return false;if(kind==="tap"&&Date.now()-last<65)return false;last=Date.now();if(id){seen.add(id);if(seen.size>500)seen.delete(seen.values().next().value!);}try{const p=hapticPatterns[kind];return navigator.vibrate(typeof p==="number"?p:[...p]);}catch{return false;}}
export function installHaptics(){document.addEventListener("click",e=>{if(!e.isTrusted)return;const b=e.target instanceof Element?e.target.closest("button"):null;if(b&&!b.disabled&&b.dataset.haptic!=="none")haptic("tap");},true);}
