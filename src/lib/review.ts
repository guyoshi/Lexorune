import {extraReviewReadyAt,firstExtraRecallPending,isExtraItemId} from "./expression-extras.ts";
import {createEmptyCard,fsrs,Rating} from "ts-fsrs";
import {grammarMemory} from "./grammar-memory.ts";
import type {Card} from "ts-fsrs";
export const items=["hello","morning","goodbye"] as const;
export type Item=typeof items[number];
// ADR-0022: any taught chunk can hold a schedule (same shape as the server check on review_cards.item_id).
export const isSchedulableItemId=(id:string)=>/^[a-z0-9][a-z0-9-]{0,119}$/.test(id);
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
export function schedule(previous:Pick<ReviewRow,"card"|"revision"|"consecutive_delayed"|"reviewed_at">|undefined,result:"correct"|"incorrect",now:Date){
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

// Generalised lesson review: schedule is separate from authoritative phase approval.
export type LessonMinutes=5|15|30;
export type LessonModality="writing"|"recognition"|"listening"|"speaking";
export type LessonReviewKey={item_id:string;modality:LessonModality};
export type GrammarError="conjugation"|"article"|"pronoun"|"word_order";
export type LessonEvent=LessonReviewKey&{id:string;result:"correct"|"incorrect";created_at:string;elapsed_ms?:number|null;error_kind?:"spelling"|"unclassified"|null;grammar_error?:GrammarError|null;timing_policy?:"active-v2"|null};
export type LessonMemory=ReturnType<typeof schedule>&{errors:number};
export const lessonKey=(x:LessonReviewKey)=>x.item_id+":"+x.modality;
export const lessonBudget=(minutes:LessonMinutes)=>minutes===5?{seconds:60,cap:3}:minutes===15?{seconds:240,cap:8}:{seconds:480,cap:12};
export const baseReviewCost:Record<LessonModality,number>={writing:30,recognition:15,listening:30,speaking:40};
export type LegacySeed=LessonReviewKey&LessonMemory;
export function legacySeed(row:ReviewRow):LegacySeed|null{if(row.modality==="listening")return null;try{restoreCard(row.card);if(!Number.isFinite(Date.parse(row.reviewed_at))||!Number.isFinite(Date.parse(row.due_at)))return null;return {...row,item_id:row.item_id==="goodbye"?"bye":row.item_id,modality:row.modality==="reading"?"recognition":"writing",errors:restoreCard(row.card).lapses};}catch{return null;}}
export function reviewTimingStats(events:readonly LessonEvent[],now=new Date()){
 const result={} as Record<LessonModality,{samples:number;activeSamples:number;seconds:number;source:"default"|"legacy"|"active"}>;
 for(const k of Object.keys(baseReviewCost) as LessonModality[]){
  const seen=new Set<string>(),valid=[...events].filter(e=>e.modality===k&&typeof e.elapsed_ms==="number"&&e.elapsed_ms>=1000&&e.elapsed_ms<=120000&&Number.isFinite(Date.parse(e.created_at))&&Date.parse(e.created_at)<=now.getTime()).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)).filter(e=>{if(seen.has(e.id))return false;seen.add(e.id);return true;});
  const active=valid.filter(e=>e.timing_policy==="active-v2").slice(0,30),legacy=valid.filter(e=>e.timing_policy!=="active-v2").slice(0,30);
  const preferred=active.length>=5?active:legacy.length>=5?legacy:[],times=preferred.map(e=>e.elapsed_ms!/1000).sort((a,b)=>a-b);
  result[k]={samples:preferred.length,activeSamples:active.length,seconds:times.length?Math.max(8,Math.min(90,Math.ceil(times[Math.ceil(times.length*.75)-1]+3))):baseReviewCost[k],source:active.length>=5?"active":legacy.length>=5?"legacy":"default"};
 }
 return result;
}
export function calibratedReviewCost(events:readonly LessonEvent[],now=new Date()):Record<LessonModality,number>{const stats=reviewTimingStats(events,now);return Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,v.seconds])) as Record<LessonModality,number>;}
export function lessonMemory(events:readonly LessonEvent[],now:Date,seeds:readonly LegacySeed[]=[]){
 const map=new Map<string,LessonMemory>(),seen=new Set<string>();
 for(const seed of seeds){if(Date.parse(seed.reviewed_at)<=now.getTime())map.set(lessonKey(seed),seed);}
 for(const e of [...events].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)||a.id.localeCompare(b.id))){
  const time=Date.parse(e.created_at);
  if(seen.has(e.id)||!Number.isFinite(time)||time>now.getTime())continue;
  seen.add(e.id);const k=lessonKey(e),old=map.get(k);if(old&&time<Date.parse(old.reviewed_at))continue;
  map.set(k,{...schedule(old,e.result,new Date(time)),errors:(old?.errors??0)+(e.result==="incorrect"?1:0)});
 }
 return map;
}
// Derived from graded, version-scoped history. FSRS alone determines due dates.
// A resolved error episode is not permanent priority debt or proof of mastery.
export type MistakeEpisode={active:boolean;occurrences:number;spellingOccurrences:number;unclassifiedOccurrences:number;successfulRetests:number;lastErrorAt:number;lastRetestAt:number};
export function mistakeEpisodes(events:readonly LessonEvent[],now:Date,seeds:readonly LegacySeed[]=[]){
 const map=new Map<string,MistakeEpisode>(),seen=new Set<string>(),cutoffs=new Map(seeds.map(s=>[lessonKey(s),Date.parse(s.reviewed_at)]));
 for(const e of [...events].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)||a.id.localeCompare(b.id))){
  const t=Date.parse(e.created_at),k=lessonKey(e);
  if(seen.has(e.id)||!Number.isFinite(t)||t>now.getTime()||t<(cutoffs.get(k)??-Infinity))continue;
  seen.add(e.id);const previous=map.get(k);
  if(e.result==="incorrect"){
   map.set(k,{active:true,occurrences:previous?.active?previous.occurrences+1:1,spellingOccurrences:(previous?.active?previous.spellingOccurrences:0)+(e.error_kind==="spelling"?1:0),unclassifiedOccurrences:(previous?.active?previous.unclassifiedOccurrences:0)+(e.error_kind==="spelling"?0:1),successfulRetests:0,lastErrorAt:t,lastRetestAt:t});
  }else if(!e.error_kind&&previous?.active&&t-previous.lastRetestAt>=day){
   const successfulRetests=previous.successfulRetests+1;
   map.set(k,{...previous,successfulRetests,lastRetestAt:t,active:successfulRetests<2});
  }
 }
 return map;
}
// Assessment contract: lexical frequency scaffolds currently assess text only;
 // ordinary communicative expressions require all four modalities, even on a
 // device without speech recognition. Unavailable is not mastered.
export function requiredMasteryModalities(itemId:string):readonly LessonModality[]{return itemId.includes("-freq-")?["recognition","writing"]:["recognition","writing","listening","speaking"];}
export type MasteryState="unobserved"|"encountered"|"practised"|"consolidating"|"reinforce"|"retained";
export function masteryFromMemory(itemId:string,known:boolean,memory:ReadonlyMap<string,LessonMemory>,episodes:ReadonlyMap<string,MistakeEpisode>,now:Date){
 const required=requiredMasteryModalities(itemId),modalities=required.map(modality=>{const key=lessonKey({item_id:itemId,modality}),r=memory.get(key),error=episodes.get(key)?.active===true;return {modality,observed:!!r,retained:!!r&&r.last_result==="correct"&&r.consecutive_delayed>=2&&!error,weak:error||r?.last_result==="incorrect",due:!!r&&Date.parse(r.due_at)<=now.getTime()};});
 const state:MasteryState=!known?"unobserved":modalities.some(x=>x.weak)?"reinforce":modalities.every(x=>x.retained)?"retained":modalities.some(x=>x.retained)?"consolidating":modalities.some(x=>x.observed)?"practised":"encountered";
 return {itemId,state,modalities,due:modalities.some(x=>x.due),complete:state==="retained"};
}
export function cumulativeMastery(items:readonly {id:string;phase:string;optional?:boolean}[],known:readonly string[],events:readonly LessonEvent[],now:Date,seeds:readonly LegacySeed[]=[]){
 const memory=lessonMemory(events,now,seeds),episodes=mistakeEpisodes(events,now,seeds),seen=new Set(known),unique=new Map(items.filter(x=>!x.optional).map(x=>[x.id,x]));
 const rows=[...unique.values()].map(item=>({...masteryFromMemory(item.id,seen.has(item.id),memory,episodes,now),world:item.phase.split(".")[0],phase:item.phase}));
 const worlds=[...new Set(rows.map(r=>r.world))].map(world=>{const group=rows.filter(r=>r.world===world);return {world,total:group.length,retained:group.filter(r=>r.complete).length,reinforce:group.filter(r=>r.state==="reinforce").length,undiscovered:group.filter(r=>r.state==="unobserved").length,due:group.filter(r=>r.due).length};});
 return {rows,worlds};
}
export function planLessonReview(known:readonly string[],events:readonly LessonEvent[],now:Date,minutes:LessonMinutes,seeds:readonly LegacySeed[]=[],oral=false,only?:string|readonly string[],options?:{quick?:boolean;dueOnly?:boolean;exclude?:ReadonlySet<string>;priorityItems?:ReadonlySet<string>;priorityKeys?:ReadonlySet<string>}):LessonReviewKey[]{
 const ids=[...new Set(known)],m=lessonMemory(events,now,seeds),budget=options?.quick?{seconds:300,cap:12}:lessonBudget(minutes),cost=calibratedReviewCost(events,now),episodes=mistakeEpisodes(events,now,seeds),grammar=grammarMemory(events,now);
 const modalities:LessonModality[]=ids.length>1?["writing","recognition","listening"]:["writing"];if(oral)modalities.push("speaking");
 const extraReady=extraReviewReadyAt(events,now),firstPending=new Set(ids.filter(id=>firstExtraRecallPending(id,events,extraReady.get(id)??Infinity,now)));
 const all:LessonReviewKey[]=ids.filter(id=>(!only||(typeof only==="string"?id===only:only.includes(id)))&&(!isExtraItemId(id)||!!only||(extraReady.get(id)??Infinity)<=now.getTime())).flatMap(item_id=>(!only&&firstPending.has(item_id)?["recognition"] as LessonModality[]:modalities).filter(modality=>!item_id.includes("-freq-")||modality==="writing"||modality==="recognition").map(modality=>({item_id,modality}))).filter(x=>!options?.exclude?.has(lessonKey(x)));
 const isPriority=(x:LessonReviewKey)=>!!(options?.priorityItems?.has(x.item_id)||options?.priorityKeys?.has(lessonKey(x)));
 // Em "só vencidas", uma modalidade ainda não praticada de um item recém-estudado não conta como vencida: espera o prazo do próprio item.
 const firstSeen=new Map<string,number>();for(const e of events){const t=Date.parse(e.created_at);if(Number.isFinite(t))firstSeen.set(e.item_id,Math.min(firstSeen.get(e.item_id)??Infinity,t));}
 const untouchedOk=(x:LessonReviewKey)=>!m.has(lessonKey(x))&&(!options?.dueOnly||!firstSeen.has(x.item_id)||now.getTime()-firstSeen.get(x.item_id)!>=day);
 let due=all.filter(x=>!!only||isPriority(x)||firstPending.has(x.item_id)||untouchedOk(x)||(m.has(lessonKey(x))&&Date.parse(m.get(lessonKey(x))!.due_at)<=now.getTime()));
 const priority=(x:LessonReviewKey)=>{const r=m.get(lessonKey(x));return r?.last_result==="incorrect"?3:firstPending.has(x.item_id)?2:!r?0:1;};
 const modalityOrder:LessonModality[]=["writing","speaking","listening","recognition"];
 const activeErrors=(x:LessonReviewKey)=>{const e=episodes.get(lessonKey(x));return e?.active?e.occurrences:0;};
 const grammarPriority=(x:LessonReviewKey)=>x.modality==="writing"?grammar.filter(g=>g.recurring&&g.items.includes(x.item_id)).length:0;
 const ranked=(a:LessonReviewKey,b:LessonReviewKey)=>priority(b)-priority(a)||(Number(isPriority(b))-Number(isPriority(a)))||grammarPriority(b)-grammarPriority(a)||activeErrors(b)-activeErrors(a)||(Date.parse(m.get(lessonKey(a))?.due_at??"")||0)-(Date.parse(m.get(lessonKey(b))?.due_at??"")||0)||modalityOrder.indexOf(a.modality)-modalityOrder.indexOf(b.modality)||lessonKey(a).localeCompare(lessonKey(b));
 due.sort(ranked);
 // If no card is due, one early warm-up is enough. Never force clearing a backlog.
 if(!due.length&&options?.quick){due=all;due.sort(ranked);}
 if(!due.length&&options?.dueOnly&&!options.quick)return [];
 if(!due.length)return all.sort((a,b)=>(Date.parse(m.get(lessonKey(a))?.due_at??"")||0)-(Date.parse(m.get(lessonKey(b))?.due_at??"")||0)).slice(0,1);
 const result:LessonReviewKey[]=[],used=new Set<string>();let seconds=0;
 // Reserve one fitting place after the most urgent card for a genuinely old,
 // overdue memory. Never pull stable cards early or exceed the daily budget.
 const oldDue=!only?due.filter(x=>{const r=m.get(lessonKey(x));return !!r&&Date.parse(r.due_at)<=now.getTime()&&now.getTime()-Date.parse(r.reviewed_at)>=30*day;}).sort((a,b)=>Date.parse(m.get(lessonKey(a))!.due_at)-Date.parse(m.get(lessonKey(b))!.due_at)):[];
 const add=(x:LessonReviewKey)=>{if(result.length>=budget.cap||((!only||Array.isArray(only))&&used.has(x.item_id))||result.some(y=>lessonKey(y)===lessonKey(x))||seconds+cost[x.modality]>budget.seconds)return false;result.push(x);used.add(x.item_id);seconds+=cost[x.modality];return true;};
 for(const x of due){
  if(result.length>=budget.cap)break;
  if(!add(x))continue;
  if(result.length===1&&budget.cap>1){const oldest=oldDue.find(y=>!used.has(y.item_id)&&seconds+cost[y.modality]<=budget.seconds);if(oldest)add(oldest);}
 }
 return result;
}

// Change only upcoming practice modality after repeated difficulty, never a graded receipt or challenge.
export function easeReviewQueue(queue:readonly LessonReviewKey[],index:number,known:readonly string[],excluded:ReadonlySet<string>,errors:number):LessonReviewKey[]{if(errors<2||known.length<2)return [...queue];const next=queue[index+1];if(!next||next.modality==="recognition")return [...queue];const easier:LessonReviewKey={item_id:next.item_id,modality:"recognition"};const k=lessonKey(easier);if(excluded.has(k)||queue.some(q=>lessonKey(q)===k))return [...queue];return queue.map((q,i)=>i===index+1?easier:q);}
