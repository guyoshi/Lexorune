import type {LessonEvent} from "./review.ts";
import {localDay} from "./daily-journey.ts";
export type JournalActivity="library"|"games"|"cinema";
export type JournalTime={day:string;kind:JournalActivity;id:string;slots:number[]};
export type JournalPage={day:string;practised:string[];correct:string[];attempts:number;activities:JournalTime[];studySeconds:number|null};
export const journalPrefix=(adventure:string,locale:string)=>"lexorune:journal:v1:"+adventure+":"+locale+":";
const dayValid=(day:string)=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day+"T00:00:00Z"))&&new Date(day+"T00:00:00Z").toISOString().slice(0,10)===day;
const safeId=(id:string)=>/^[a-z][a-z0-9-]{1,79}:v[1-9][0-9]*$/.test(id);
export function parseJournalTime(value:unknown):JournalTime|null{
 const x=value as Partial<JournalTime>|null;
 if(!x||typeof x.day!=="string"||!dayValid(x.day)||typeof x.id!=="string"||!safeId(x.id)||!["library","games","cinema"].includes(x.kind??"")||!Array.isArray(x.slots))return null;
 return {day:x.day,kind:x.kind!,id:x.id,slots:[...new Set(x.slots.filter(n=>Number.isSafeInteger(n)&&n>=0))].slice(-17280)};
}
export function addJournalSlot(adventure:string,locale:string,kind:JournalActivity,id:string,now=Date.now()){
 if(!safeId(id))return;const day=localDay(new Date(now)),key=journalPrefix(adventure,locale)+day+":"+kind+":"+id;
 try{const before=parseJournalTime(JSON.parse(localStorage.getItem(key)??"null"));const slot=Math.floor(now/5000);const slots=before?.day===day&&before.kind===kind&&before.id===id?before.slots:[];if(!slots.includes(slot))localStorage.setItem(key,JSON.stringify({day,kind,id,slots:[...slots,slot].slice(-17280)}));}catch{/* optional device timing */}
}
export function localJournalTimes(adventure:string,locale:string):JournalTime[]{const prefix=journalPrefix(adventure,locale);try{return Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter((k):k is string=>!!k&&k.startsWith(prefix)).flatMap(k=>{try{const x=parseJournalTime(JSON.parse(localStorage.getItem(k)??"null"));return x?[x]:[];}catch{return [];}});}catch{return [];}}
export function localStudyTimes(adventure:string,locale:string):Record<string,number>{const prefix="lexorune:daily:v1:"+adventure+":"+locale+":0.1.0:",out:Record<string,number>={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;const day=k.slice(prefix.length);if(!dayValid(day))continue;try{const v=JSON.parse(localStorage.getItem(k)??"null");if(Array.isArray(v?.slots))out[day]=new Set(v.slots.filter((n:unknown)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0)).size*5;}catch{}}}catch{}return out;}
export function mergeJournalTimes(...groups:readonly (readonly JournalTime[])[]):JournalTime[]{
 const map=new Map<string,JournalTime>();
 for(const rows of groups)for(const raw of rows){const row=parseJournalTime(raw);if(!row)continue;const key=row.day+":"+row.kind+":"+row.id;const previous=map.get(key);map.set(key,{...row,slots:[...new Set([...(previous?.slots??[]),...row.slots])].sort((a,b)=>a-b).slice(-17280)});}
 return [...map.values()].sort((a,b)=>b.day.localeCompare(a.day)||a.id.localeCompare(b.id));
}
export function localStudySlots(adventure:string,locale:string):Record<string,number[]>{
 const prefix="lexorune:daily:v1:"+adventure+":"+locale+":0.1.0:",out:Record<string,number[]>=Object.create(null);
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;const day=k.slice(prefix.length);if(!dayValid(day))continue;try{const v=JSON.parse(localStorage.getItem(k)??"null");if(Array.isArray(v?.slots))out[day]=[...new Set<number>(v.slots.filter((n:unknown):n is number=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0))];}catch{}}}catch{}
 return out;
}
export function mergeStudySlots(...groups:readonly Readonly<Record<string,readonly number[]>>[]){
 const out:Record<string,number[]>=Object.create(null);
 for(const rows of groups)for(const [day,slots] of Object.entries(rows))if(dayValid(day)&&Array.isArray(slots))out[day]=[...new Set([...(out[day]??[]),...slots.filter(n=>Number.isSafeInteger(n)&&n>=0)])].sort((a,b)=>a-b).slice(-17280);
 return out;
}
export function studySeconds(slots:Readonly<Record<string,readonly number[]>>){return Object.fromEntries(Object.entries(slots).map(([day,values])=>[day,new Set(values).size*5]));}
export function journalPages(events:readonly LessonEvent[],activities:readonly JournalTime[],study:Readonly<Record<string,number>>):JournalPage[]{
 const pages=new Map<string,JournalPage>(),ids=new Set<string>();
 const page=(day:string)=>{let p=pages.get(day);if(!p){p={day,practised:[],correct:[],attempts:0,activities:[],studySeconds:null};pages.set(day,p);}return p;};
 for(const e of events){const date=new Date(e.created_at);if(!Number.isFinite(date.getTime())||ids.has(e.id))continue;ids.add(e.id);const p=page(localDay(date));p.attempts++;if(!p.practised.includes(e.item_id))p.practised.push(e.item_id);if(e.result==="correct"&&!e.error_kind&&!e.grammar_error&&!p.correct.includes(e.item_id))p.correct.push(e.item_id);}
 for(const a of mergeJournalTimes(activities))if(a.slots.length)page(a.day).activities.push(a);
 for(const [day,seconds] of Object.entries(study))if(dayValid(day)&&Number.isFinite(seconds)&&seconds>0)page(day).studySeconds=seconds;
 return [...pages.values()].sort((a,b)=>b.day.localeCompare(a.day));
}
