import {supabase} from "./supabase";
import {localJournalTimes,localStudySlots,mergeJournalTimes,mergeStudySlots,parseJournalTime} from "./learning-journal";
import type {JournalTime,JournalActivity} from "./learning-journal";
type Scope={id:string;target_locale:string};
const active=new Map<string,Promise<boolean>>(),sent=new Map<string,Set<number>>();
const key=(a:Scope,r:JournalTime)=>[a.id,a.target_locale,r.day,r.kind,r.id].join(":");
const decode=(r:{study_day:string;kind:string;item_id:string;slots:number[]})=>parseJournalTime({day:r.study_day,kind:r.kind,id:r.item_id,slots:r.slots});
export function syncJournalRow(a:Scope,row:JournalTime){
 const k=key(a,row),prior=active.get(k)??Promise.resolve(true);
 const next=prior.catch(()=>false).then(async()=>{
  if(!supabase)return false;
  const clean=parseJournalTime(row);if(!clean)return false;
  const known=sent.get(k)??new Set<number>(),delta=clean.slots.filter(s=>!known.has(s));
  if(!delta.length)return true;
  const r=await supabase.rpc("lexorune_merge_room_journal",{p_adventure:a.id,p_locale:a.target_locale,p_day:clean.day,p_kind:clean.kind,p_item:clean.id,p_slots:delta});
  const data=Array.isArray(r.data)?r.data[0]:r.data,merged=data?decode(data):null;
  if(r.error||!merged||merged.day!==clean.day||merged.kind!==clean.kind||merged.id!==clean.id)return false;
  sent.set(k,new Set(merged.slots));return true;
 }).catch(()=>false);
 active.set(k,next);void next.finally(()=>{if(active.get(k)===next)active.delete(k);});return next;
}
export function flushJournalActivity(a:Scope,kind:JournalActivity,id:string){
 const rows=localJournalTimes(a.id,a.target_locale).filter(r=>r.kind===kind&&r.id===id&&r.day>=new Date(Date.now()-2*86400000).toISOString().slice(0,10));
 return Promise.all(rows.map(r=>syncJournalRow(a,r)));
}
type Page<T>={data:T[]|null;error:unknown};
async function readPages<T>(load:(from:number,to:number)=>PromiseLike<Page<T>>):Promise<T[]>{const result:T[]=[];for(let start=0;;start+=250){const r=await load(start,start+249);if(r.error||!r.data)throw Error("journal sync");result.push(...r.data);if(r.data.length<250)return result;}}
export async function loadJournalSnapshot(a:Scope){
 const local=localJournalTimes(a.id,a.target_locale),study=localStudySlots(a.id,a.target_locale);
 if(!supabase)return {activities:local,study,connected:false};
 const client=supabase;
 try{
  const [rooms,daily]=await Promise.all([
   readPages<{study_day:string;kind:string;item_id:string;slots:number[]}>((from,to)=>client.from("learner_room_journal").select("study_day,kind,item_id,slots").eq("adventure_id",a.id).eq("target_locale",a.target_locale).order("study_day").order("kind").order("item_id").range(from,to)),
   readPages<{study_day:string;slots:number[]}>((from,to)=>client.from("daily_journey_sync").select("study_day,slots").eq("adventure_id",a.id).eq("target_locale",a.target_locale).eq("route_version","0.1.0").order("study_day").range(from,to))
  ]);
  const remote=rooms.flatMap(r=>{const x=decode(r);return x?[x]:[];});
  for(const r of remote)sent.set(key(a,r),new Set(r.slots));
  // Backfill older local entries within the server's allowed window, bounded
  // per diary opening. No raw audio, titles or evidence are uploaded.
  const oldest=new Date(Date.now()-364*86400000).toISOString().slice(0,10);
  const pending=local.filter(r=>r.day>=oldest&&r.slots.some(n=>!sent.get(key(a,r))?.has(n)));
  const batch=pending.slice(0,40);let uploaded=true;
  for(let i=0;i<batch.length;i+=4){const ok=await Promise.all(batch.slice(i,i+4).map(r=>syncJournalRow(a,r)));uploaded=uploaded&&ok.every(Boolean);}
  return {activities:mergeJournalTimes(remote,local,localJournalTimes(a.id,a.target_locale)),study:mergeStudySlots(study,localStudySlots(a.id,a.target_locale),Object.fromEntries(daily.map(r=>[r.study_day,r.slots]))),connected:uploaded&&pending.length<=batch.length};
 }catch{return {activities:localJournalTimes(a.id,a.target_locale),study:localStudySlots(a.id,a.target_locale),connected:false};}
}
