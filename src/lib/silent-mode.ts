// Local scheduling preference, never an assessment, receipt or server gate.
export type SilentScope={id:string;target_locale:string};
export type DeferredSpeech={item_id:string;modality:"speaking"};
export const silentKey=(s:SilentScope)=>"lexorune:silent:v1:"+s.id+":"+s.target_locale;
export const deferredKey=(s:SilentScope)=>silentKey(s)+":deferred";
export const silentEvent="lexorune:silent-change";
export function isSilent(s:SilentScope|undefined){if(!s)return false;try{return localStorage.getItem(silentKey(s))==="true";}catch{return false;}}
export function setSilent(s:SilentScope,value:boolean){try{localStorage.setItem(silentKey(s),String(value));window.dispatchEvent(new Event(silentEvent));return true;}catch{return false;}}
export function parseDeferred(value:unknown):DeferredSpeech[]{if(!Array.isArray(value))return [];return [...new Set(value.filter((x):x is string=>typeof x==="string"&&/^[a-zA-Z0-9._:-]{1,160}$/.test(x)))].slice(0,2000).map(item_id=>({item_id,modality:"speaking"}));}
export function deferredSpeech(s:SilentScope):DeferredSpeech[]{try{return parseDeferred(JSON.parse(localStorage.getItem(deferredKey(s))??"[]"));}catch{return [];}}
function write(s:SilentScope,rows:DeferredSpeech[]){try{localStorage.setItem(deferredKey(s),JSON.stringify(rows.map(r=>r.item_id)));window.dispatchEvent(new Event(silentEvent));return true;}catch{return false;}}
export function deferSpeech(s:SilentScope,ids:readonly string[]){return write(s,parseDeferred([...deferredSpeech(s).map(r=>r.item_id),...ids]));}
export function clearDeferredSpeech(s:SilentScope,id:string){return write(s,deferredSpeech(s).filter(r=>r.item_id!==id));}
export function deferredPriority(s:SilentScope,known:readonly string[]){const set=new Set(known);return new Set(deferredSpeech(s).filter(r=>set.has(r.item_id)).map(r=>r.item_id+":speaking"));}
export function separateSpeech<T extends {item_id:string;modality:string}>(queue:readonly T[],silent:boolean){return {available:queue.filter(q=>!silent||q.modality!=="speaking"),deferred:silent?queue.filter(q=>q.modality==="speaking").map(q=>q.item_id):[]};}
