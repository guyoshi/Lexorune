// Scheduling preference only, never assessment, receipt or server gate.
export type SilentScope={id:string;target_locale:string};
export type DeferredSpeech={item_id:string;modality:"speaking"};
export type SilentOperation={item_key:string;pending:boolean;changed_ms:number;operation_id:string};
export const silentKey=(s:SilentScope)=>"lexorune:silent:v1:"+s.id+":"+s.target_locale;
export const deferredKey=(s:SilentScope)=>silentKey(s)+":deferred";
const operationKey=(s:SilentScope)=>silentKey(s)+":operations-v1";
const migratedKey=(s:SilentScope)=>silentKey(s)+":sync-v1";
export const silentEvent="lexorune:silent-change";
export const silentSyncEvent="lexorune:silent-sync";
const validId=(x:unknown):x is string=>typeof x==="string"&&/^[a-zA-Z0-9._:-]{1,160}$/.test(x);
export function isSilent(s:SilentScope|undefined){if(!s)return false;try{return localStorage.getItem(silentKey(s))==="true";}catch{return false;}}
export function parseDeferred(value:unknown):DeferredSpeech[]{if(!Array.isArray(value))return [];return [...new Set(value.filter(validId))].slice(0,2000).map(item_id=>({item_id,modality:"speaking"}));}
export function deferredSpeech(s:SilentScope):DeferredSpeech[]{try{return parseDeferred(JSON.parse(localStorage.getItem(deferredKey(s))??"[]"));}catch{return [];}}
export function parseSilentOperations(value:unknown):SilentOperation[]{
 if(!Array.isArray(value))return [];
 return value.filter((x):x is SilentOperation=>!!x&&(x.item_key==="@mode"||validId(x.item_key))&&typeof x.pending==="boolean"&&Number.isSafeInteger(x.changed_ms)&&x.changed_ms>0&&typeof x.operation_id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x.operation_id));
}
export function mergeSilentOperations(...groups:readonly SilentOperation[][]){
 const byKey=new Map<string,SilentOperation>();
 for(const x of groups.flat()){const old=byKey.get(x.item_key);if(!old||x.changed_ms>old.changed_ms||x.changed_ms===old.changed_ms&&x.operation_id>old.operation_id)byKey.set(x.item_key,x);}
 return [...byKey.values()];
}
export function pendingSilentOperations(s:SilentScope){try{return parseSilentOperations(JSON.parse(localStorage.getItem(operationKey(s))??"[]"));}catch{return [];}}
function storeOperations(s:SilentScope,rows:SilentOperation[]){localStorage.setItem(operationKey(s),JSON.stringify(rows));}
function makeOperation(item_key:string,pending:boolean,changed_ms:number):SilentOperation{return {item_key,pending,changed_ms,operation_id:crypto.randomUUID()};}
function seedLegacy(s:SilentScope){
 if(localStorage.getItem(migratedKey(s)))return;
 // Legacy caches have no chronology. They may seed absent keys but cannot
 // overwrite any actual remote choice or cleared item.
 const oldMode=localStorage.getItem(silentKey(s)),rows=deferredSpeech(s).map(x=>makeOperation(x.item_id,true,1));
 if(oldMode!==null)rows.push(makeOperation("@mode",oldMode==="true",1));
 storeOperations(s,mergeSilentOperations(rows,pendingSilentOperations(s)));
 localStorage.setItem(migratedKey(s),"true");
}
export function prepareSilentSync(s:SilentScope){seedLegacy(s);return pendingSilentOperations(s);}
function applyLocal(s:SilentScope,rows:SilentOperation[]){
 const mode=rows.find(x=>x.item_key==="@mode"),beforeMode=localStorage.getItem(silentKey(s)),before=localStorage.getItem(deferredKey(s));
 const ids=JSON.stringify(parseDeferred(rows.filter(x=>x.pending&&x.item_key!=="@mode").map(x=>x.item_key).sort()).map(x=>x.item_id));
 if(mode)localStorage.setItem(silentKey(s),String(mode.pending));
 localStorage.setItem(deferredKey(s),ids);
 if(beforeMode!==localStorage.getItem(silentKey(s))||before!==ids)window.dispatchEvent(new Event(silentEvent));
}
export function acceptSilentSync(s:SilentScope,sent:readonly SilentOperation[],remote:SilentOperation[]){
 const sentIds=new Set(sent.map(x=>x.operation_id));
 const pending=pendingSilentOperations(s).filter(x=>!sentIds.has(x.operation_id));
 storeOperations(s,pending);
 applyLocal(s,mergeSilentOperations(remote,pending));
 return pending.length;
}
function enqueue(s:SilentScope,keys:readonly string[],pending:boolean){
 seedLegacy(s);
 const old=pendingSilentOperations(s),stamp=Math.max(Date.now(),...old.map(x=>x.changed_ms+1));
 storeOperations(s,mergeSilentOperations(old,keys.map(k=>makeOperation(k,pending,stamp))));
}
function notify(){window.dispatchEvent(new Event(silentEvent));window.dispatchEvent(new Event(silentSyncEvent));}
export function setSilent(s:SilentScope,value:boolean){try{enqueue(s,["@mode"],value);localStorage.setItem(silentKey(s),String(value));notify();return true;}catch{return false;}}
function write(s:SilentScope,rows:DeferredSpeech[]){localStorage.setItem(deferredKey(s),JSON.stringify(rows.map(r=>r.item_id)));notify();return true;}
export function deferSpeech(s:SilentScope,ids:readonly string[]){try{const valid=parseDeferred(ids).map(r=>r.item_id),before=deferredSpeech(s),set=new Set(before.map(x=>x.item_id)),next=parseDeferred([...set,...valid]);const added=next.filter(x=>!set.has(x.item_id)).map(x=>x.item_id);if(added.length){enqueue(s,added,true);return write(s,next);}return true;}catch{return false;}}
export function clearDeferredSpeech(s:SilentScope,id:string){try{if(!validId(id))return false;enqueue(s,[id],false);return write(s,deferredSpeech(s).filter(r=>r.item_id!==id));}catch{return false;}}
export function deferredPriority(s:SilentScope,known:readonly string[]){const set=new Set(known);return new Set(deferredSpeech(s).filter(r=>set.has(r.item_id)).map(r=>r.item_id+":speaking"));}
export function separateSpeech<T extends {item_id:string;modality:string}>(queue:readonly T[],silent:boolean){return {available:queue.filter(q=>!silent||q.modality!=="speaking"),deferred:silent?queue.filter(q=>q.modality==="speaking").map(q=>q.item_id):[]};}
