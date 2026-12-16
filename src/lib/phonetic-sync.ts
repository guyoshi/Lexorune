import {supabase} from "./supabase";
import {phoneticKey,allPhoneticContrasts,readPhoneticProfile,writePhoneticProfile,mergePhoneticProfile} from "./phonetic-discovery";
import type {Observation,Perception} from "./phonetic-discovery";
type Scope={id:string;target_locale:string};
const active=new Map<string,Promise<boolean>>();
async function stableId(s:string){const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));bytes[6]=(bytes[6]&15)|80;bytes[8]=(bytes[8]&63)|128;const h=[...bytes.slice(0,16)].map(b=>b.toString(16).padStart(2,"0")).join("");return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);}
const uuid=(s:unknown):s is string=>typeof s==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
async function run(a:Scope){
 const client=supabase;if(!client||!allPhoneticContrasts(a.target_locale).length)return false;
 const scope={adventure_id:a.id,target_locale:a.target_locale},key=phoneticKey(a);
 try{
  // Upload only learner-reported practice metadata. Stable IDs make a retry harmless.
  const snapshot=readPhoneticProfile(a);
  const old=await Promise.all(snapshot.perception.map(async o=>({...o,id:uuid(o.id)?o.id:await stableId(key+":"+o.skill+":"+o.result+":"+o.at)})));
  const ids=new Map(snapshot.perception.map((o,i)=>[o.skill+":"+o.result+":"+o.at,old[i].id]));
  const latest=readPhoneticProfile(a);writePhoneticProfile(a,{...latest,perception:latest.perception.map(o=>({...o,id:o.id??ids.get(o.skill+":"+o.result+":"+o.at)}))});
  const payload:{adventure_id:string;target_locale:string;event_id:string;skill:string;result:string}[]=old.filter(o=>!o.synced).map(o=>({...scope,event_id:o.id,skill:o.skill,result:o.result}));
  if(snapshot.revealed)payload.push({...scope,event_id:await stableId(key+":reveal"),skill:"reveal",result:"revealed"});
  let uploaded=false;
  if(payload.length){const q=await client.from("phonetic_practice_events").upsert(payload,{onConflict:"adventure_id,target_locale,event_id",ignoreDuplicates:true});uploaded=!q.error;}
  const [history,reveal]=await Promise.all([client.from("phonetic_practice_events").select("event_id,skill,result,created_at").eq("adventure_id",a.id).eq("target_locale",a.target_locale).neq("skill","reveal").order("created_at",{ascending:false}).limit(30),client.from("phonetic_practice_events").select("event_id").eq("adventure_id",a.id).eq("target_locale",a.target_locale).eq("skill","reveal").limit(1)]);
  if(history.error||reveal.error)return false;
  const skills=new Set(allPhoneticContrasts(a.target_locale).map(c=>c.id)),remote:Observation[]=(history.data??[]).flatMap(o=>uuid(o.event_id)&&skills.has(o.skill)&&["correct","incorrect","unavailable"].includes(o.result)&&Number.isFinite(Date.parse(o.created_at))?[{id:o.event_id,skill:o.skill,result:o.result as Perception,at:o.created_at,synced:true}]:[]);
  const current=readPhoneticProfile(a),sent=new Set(uploaded?payload.map(o=>o.event_id):[]);
  const local={...current,perception:current.perception.map(o=>({...o,synced:o.synced===true||!!o.id&&sent.has(o.id)}))};
  writePhoneticProfile(a,mergePhoneticProfile(local,{revealed:!!reveal.data?.length,perception:remote}));
  return uploaded||payload.length===0;
 }catch{return false;}
}
export function syncPhonetics(a:Scope):Promise<boolean>{
 const key=phoneticKey(a);const prev=active.get(key)??Promise.resolve(true);const next=prev.catch(()=>false).then(()=>run(a));active.set(key,next);void next.finally(()=>{if(active.get(key)===next)active.delete(key);});return next;
}
