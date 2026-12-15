// Device-only pilot. No upload, provider, transcript or grade. A later backend
// must provide verified level receipts before any narrative seal is opened.
export type CapsuleScope={user_id:string;id:string;target_locale:string};
export type CapsuleLevel="A1"|"A2"|"B1"|"B2";
export type CapsuleSlot={id:string;level:CapsuleLevel};
export type CapsuleRecord={key:string;userId:string;adventureId:string;locale:string;slot:string;level:CapsuleLevel;createdAt:string;durationMs:number;blob:Blob};
export const capsuleLimitMs=45000;
export const capsuleLimitBytes=8*1024*1024;
const levels:readonly CapsuleLevel[]=["A1","A2","B1","B2"];
// The last four worlds must supply official exit evidence. Stage approval is not CEFR.
export function capsuleOpen(record:Pick<CapsuleRecord,"level">,verified:readonly CapsuleLevel[]){return levels.includes(record.level)&&verified.some(l=>levels.includes(l)&&levels.indexOf(l)>=levels.indexOf(record.level));}
export function capsuleSlots(islandFinished:boolean):CapsuleSlot[]{return [{id:"island-start",level:"A1"},...(islandFinished?[{id:"island-end",level:"A1"} as const]:[])];}
export function capsuleKey(s:CapsuleScope,slot:string){return [s.user_id,s.id,s.target_locale,slot].join(":");}
export function validCapsule(row:CapsuleRecord){return typeof row.key==="string"&&row.key===[row.userId,row.adventureId,row.locale,row.slot].join(":")&&/^[a-z][a-z0-9-]{1,60}$/.test(row.slot)&&levels.includes(row.level)&&Number.isFinite(Date.parse(row.createdAt))&&Number.isFinite(row.durationMs)&&row.durationMs>=1000&&row.durationMs<=capsuleLimitMs+3000&&row.blob instanceof Blob&&row.blob.size>0&&row.blob.size<=capsuleLimitBytes&&row.blob.type.startsWith("audio/");}
const dbName="lexorune-capsules-v1",store="recordings";
function openDb():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{if(typeof indexedDB==="undefined"){reject(Error("storage"));return;}const r=indexedDB.open(dbName,1);r.onupgradeneeded=()=>{const s=r.result.createObjectStore(store,{keyPath:"key"});s.createIndex("userId","userId",{unique:false});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error??Error("storage"));r.onblocked=()=>reject(Error("storage blocked"));});}
async function tx<T>(mode:IDBTransactionMode,run:(s:IDBObjectStore,done:(v:T)=>void)=>void):Promise<T>{const db=await openDb();return new Promise((resolve,reject)=>{const t=db.transaction(store,mode);let value:T;let ready=false;t.oncomplete=()=>{db.close();if(ready)resolve(value);else reject(Error("storage"));};t.onerror=t.onabort=()=>{db.close();reject(t.error??Error("storage"));};try{run(t.objectStore(store),v=>{value=v;ready=true;});}catch(e){try{t.abort();}catch{}db.close();reject(e);}});}
export function readCapsules(scope:CapsuleScope){return tx<CapsuleRecord[]>("readonly",(s,done)=>{const r=s.index("userId").getAll(scope.user_id);r.onsuccess=()=>done((r.result as CapsuleRecord[]).filter(x=>validCapsule(x)&&x.adventureId===scope.id&&x.locale===scope.target_locale).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)));});}
export function saveCapsule(scope:CapsuleScope,slot:CapsuleSlot,blob:Blob,durationMs:number){const row:CapsuleRecord={key:capsuleKey(scope,slot.id),userId:scope.user_id,adventureId:scope.id,locale:scope.target_locale,slot:slot.id,level:slot.level,createdAt:new Date().toISOString(),durationMs,blob};if(!validCapsule(row))return Promise.reject(Error("invalid recording"));return tx<void>("readwrite",(s,done)=>{const r=s.add(row);r.onsuccess=()=>done(undefined);});}
export function deleteCapsule(scope:CapsuleScope,slot:string){return tx<void>("readwrite",(s,done)=>{const r=s.delete(capsuleKey(scope,slot));r.onsuccess=()=>done(undefined);});}
export function deleteUserCapsules(userId:string){return tx<void>("readwrite",(s,done)=>{const r=s.index("userId").openKeyCursor(IDBKeyRange.only(userId));r.onsuccess=()=>{const c=r.result;if(!c){done(undefined);return;}s.delete(c.primaryKey);c.continue();};});}
