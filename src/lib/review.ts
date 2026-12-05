import {createEmptyCard,fsrs,Rating} from "ts-fsrs";
import type {Card} from "ts-fsrs";
export const items=["hello","morning","goodbye"] as const;
export type Item=typeof items[number];
export const modalities=["writing","reading","listening"] as const;
export type Modality=typeof modalities[number];
export type ReviewKey={item_id:Item;modality:Modality};
export type ReviewRow=ReviewKey&{revision:number;card:unknown;last_result:"correct"|"incorrect";consecutive_delayed:number;due_at:string;reviewed_at:string};
export type ReviewMode="daily"|"emergency"|"return"|"manual";
const scheduler=fsrs({request_retention:0.9,maximum_interval:36500,enable_fuzz:false,enable_short_term:true,learning_steps:["1m","10m"],relearning_steps:["10m"]});
const day=86400000;
export const key=(x:ReviewKey)=>x.item_id+":"+x.modality;
export function discovered(cursor:number):Item[]{return items.filter((_,i)=>cursor>i*2);}
export function queue(cursor:number,rows:ReviewRow[],now:Date,mode:ReviewMode,minutes=15,only?:Item):ReviewKey[]{
 const map=new Map(rows.map(r=>[key(r),r]));
 const all=discovered(cursor).filter(i=>!only||i===only).flatMap(item_id=>modalities.map(modality=>({item_id,modality})));
 const due=all.filter(x=>mode==="manual"||mode==="return"||!map.has(key(x))||Date.parse(map.get(key(x))!.due_at)<=now.getTime());
 // Existing overdue and incorrect items first, then new items; no duplicate cards per short session.
 const priority=(x:ReviewKey)=>{const r=map.get(key(x));return !r?2:r.last_result==="incorrect"?0:1;};
 due.sort((a,b)=>priority(a)-priority(b)||(Date.parse(map.get(key(a))?.due_at??"")||0)-(Date.parse(map.get(key(b))?.due_at??"")||0));
 const selected=mode==="emergency"&&due.length===0?all:due;
 return selected.slice(0,mode==="emergency"?3:mode==="return"?4:minutes===30?12:8);
}
export function returning(rows:ReviewRow[],now:Date){return rows.length>0&&now.getTime()-Math.max(...rows.map(r=>Date.parse(r.reviewed_at)))>=30*day;}
export function restoreCard(value:unknown):Card{
 if(!value||typeof value!=="object")throw Error("bad card");
 const v=value as Record<string,unknown>,n=(k:string)=>{const x=v[k];if(typeof x!=="number"||!Number.isFinite(x)||x<0)throw Error("bad card");return x;};
 const due=new Date(String(v.due));const last=new Date(String(v.last_review));
 if(!Number.isFinite(due.getTime())||!Number.isFinite(last.getTime()))throw Error("bad date");
 const state=n("state");if(![0,1,2,3].includes(state))throw Error("bad state");
 const difficulty=n("difficulty");if(difficulty>10)throw Error("bad difficulty");
 return {...createEmptyCard(),due,last_review:last,stability:n("stability"),difficulty,elapsed_days:n("elapsed_days"),scheduled_days:n("scheduled_days"),learning_steps:n("learning_steps"),reps:n("reps"),lapses:n("lapses"),state:state as Card["state"]};
}
export function schedule(previous:ReviewRow|undefined,result:"correct"|"incorrect",now:Date){
 const old=previous?restoreCard(previous.card):createEmptyCard(now);
 if(old.last_review&&now<old.last_review)throw Error("clock");
 const next=scheduler.next(old,now,result==="correct"?Rating.Good:Rating.Again).card;
 const delayed=result==="incorrect"?0:Math.min(1000,(previous?.consecutive_delayed??0)+(previous&&now.getTime()-Date.parse(previous.reviewed_at)>=day?1:0));
 return {revision:(previous?.revision??0)+1,card:JSON.parse(JSON.stringify(next)),last_result:result,consecutive_delayed:delayed,due_at:next.due.toISOString(),reviewed_at:now.toISOString()};
}
export function indicators(rows:ReviewRow[],item:Item){
 return modalities.map(modality=>{const r=rows.find(x=>x.item_id===item&&x.modality===modality);return {modality,status:!r?"unverified":r.last_result==="incorrect"?"reinforce":r.consecutive_delayed>=2?"retained":"practised"};});
}
export function alternativesReady(rows:ReviewRow[],item:Item){return rows.some(r=>r.item_id===item&&r.modality==="writing"&&r.last_result==="correct"&&r.consecutive_delayed>=2);}
