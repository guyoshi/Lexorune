// Device cache; server receipts remain authoritative for learning and route access.
export type JourneyScope={id:string;target_locale:string;daily_minutes?:number};
export type DailyState={slots:number[];review:"pending"|"done"|"skipped";quickDone:boolean;celebrated:boolean;welcomeSeen:boolean};
export const emptyDaily=():DailyState=>({slots:[],review:"pending",quickDone:false,celebrated:false,welcomeSeen:false});
export function localDay(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");}
export const dailyKey=(a:JourneyScope,date=new Date())=>"lexorune:daily:v1:"+a.id+":"+a.target_locale+":0.1.0:"+localDay(date);
export function parseDaily(raw:unknown):DailyState{const v=raw&&typeof raw==="object"?raw as Partial<DailyState>:{};return {slots:Array.isArray(v.slots)?[...new Set(v.slots.filter(n=>Number.isSafeInteger(n)&&n>=0))].slice(-17280):[],review:v.review==="done"||v.review==="skipped"?v.review:"pending",quickDone:v.quickDone===true,celebrated:v.celebrated===true,welcomeSeen:v.welcomeSeen===true};}
const fallback=new Map<string,DailyState>();
export function readDaily(a:JourneyScope,now=new Date()):DailyState{const k=dailyKey(a,now);try{const v=localStorage.getItem(k);return v?parseDaily(JSON.parse(v)):fallback.get(k)??emptyDaily();}catch{return fallback.get(k)??emptyDaily();}}
export function mergeDaily(a:DailyState,b:DailyState):DailyState{return parseDaily({slots:[...a.slots,...b.slots].sort((x,y)=>x-y),review:a.review==='done'||b.review==='done'?'done':a.review==='skipped'||b.review==='skipped'?'skipped':'pending',quickDone:a.quickDone||b.quickDone,celebrated:a.celebrated||b.celebrated,welcomeSeen:a.welcomeSeen||b.welcomeSeen});}
export function changeDaily(a:JourneyScope,update:(s:DailyState)=>DailyState,now=new Date()){const k=dailyKey(a,now),s=parseDaily(update(readDaily(a,now)));fallback.set(k,s);try{localStorage.setItem(k,JSON.stringify(s));}catch{}if(typeof window!=="undefined")window.dispatchEvent(new Event("lexorune:daily"));return s;}
// Exact comparison: slot order and all flags are significant. No serialisation needed.
export function sameDailyState(a:DailyState,b:DailyState):boolean{
 return a===b||a.review===b.review&&a.quickDone===b.quickDone&&a.celebrated===b.celebrated&&a.welcomeSeen===b.welcomeSeen&&a.slots.length===b.slots.length&&a.slots.every((slot,i)=>slot===b.slots[i]);
}
export const activeDailySeconds=(s:DailyState)=>s.slots.length*5;
export function addActiveSlot(s:DailyState,nowMs:number):DailyState{const slot=Math.floor(nowMs/5000);return s.slots.includes(slot)?s:{...s,slots:[...s.slots,slot]};}
export function dailyGoalReached(s:DailyState,minutes:number){return s.quickDone||activeDailySeconds(s)>=minutes*60;}
export function completeDailyReview(a:JourneyScope,graded:number,quick=false){if(graded>0)return changeDaily(a,s=>({...s,review:"done",quickDone:s.quickDone||quick}));return readDaily(a);}
export function skipDailyReview(a:JourneyScope){return changeDaily(a,s=>s.review==="done"?s:{...s,review:"skipped"});}
export function returningAfterAbsence(lastActivity:number|null,now=Date.now()){return lastActivity!==null&&Number.isFinite(lastActivity)&&now-lastActivity>=30*86400000;}
export function sameLocalDay(iso:string,now=new Date()){const d=new Date(iso);return Number.isFinite(d.getTime())&&localDay(d)===localDay(now);}
export const communicationMilestones=[
 {level:"Pre-A1",pt:"Minhas primeiras palavras",en:"My first words",goalPt:"Cumprimentar, apresentar-se e expressar necessidades básicas com apoio.",goalEn:"Greet, introduce yourself and express basic needs with support."},
 {level:"A1",pt:"Minhas primeiras conversas",en:"My first conversations",goalPt:"Interagir de modo simples sobre assuntos familiares, com ajuda.",goalEn:"Interact simply about familiar subjects, with help."},
 {level:"A2",pt:"Comunicação no dia a dia",en:"Everyday communication",goalPt:"Trocar informações em situações rotineiras.",goalEn:"Exchange information in routine situations."},
 {level:"B1",pt:"Independência no idioma",en:"Language independence",goalPt:"Resolver situações de viagem e conversar sobre assuntos familiares.",goalEn:"Handle travel situations and discuss familiar subjects."},
 {level:"B2",pt:"Conversas com naturalidade",en:"More natural conversations",goalPt:"Conversar com maior espontaneidade, argumentar e compreender ideias complexas.",goalEn:"Interact more spontaneously, argue a point and understand complex ideas."}
] as const;

export type ReviewQueueKey={item_id:string;modality:"writing"|"recognition"|"listening"|"speaking"};
export type DailyReviewDraft={queue:ReviewQueueKey[];remainingMs:number;graded:number;quick:boolean};
const reviewDrafts=new Map<string,DailyReviewDraft>();
function reviewKey(a:JourneyScope){return dailyKey(a)+":review";}
export function parseReviewDraft(value:unknown):DailyReviewDraft|null{if(!value||typeof value!=="object")return null;const v=value as Partial<DailyReviewDraft>;if(!Array.isArray(v.queue)||!Number.isFinite(v.remainingMs)||!Number.isFinite(v.graded)||v.queue.length>12)return null;const queue=v.queue.filter(q=>q&&typeof q.item_id==="string"&&["writing","recognition","listening","speaking"].includes(q.modality));if(queue.length!==v.queue.length)return null;const keys=new Set<string>();return {queue:queue.filter(q=>{const k=q.item_id+":"+q.modality;if(keys.has(k))return false;keys.add(k);return true;}),remainingMs:Math.round(Math.max(0,Math.min(480000,v.remainingMs!))),graded:Math.max(0,Math.min(12,Math.floor(v.graded!))),quick:v.quick===true};}
export function readReviewDraft(a:JourneyScope):DailyReviewDraft|null{const k=reviewKey(a);try{const raw=localStorage.getItem(k);return raw?parseReviewDraft(JSON.parse(raw)):reviewDrafts.get(k)??null;}catch{return reviewDrafts.get(k)??null;}}
export function saveReviewDraft(a:JourneyScope,draft:DailyReviewDraft){const parsed=parseReviewDraft(draft);if(!parsed)return;const k=reviewKey(a);reviewDrafts.set(k,parsed);try{localStorage.setItem(k,JSON.stringify(parsed));}catch{}}
export function clearReviewDraft(a:JourneyScope){const k=reviewKey(a);reviewDrafts.delete(k);try{localStorage.removeItem(k);}catch{}}

// Keep completed daily review visible even when the due queue reaches zero. Skipping is not completion.
export function dailyReviewDisplay(review:DailyState["review"],dueCount:number):"done"|"recommended"|"hidden"{return review==="done"?"done":review==="pending"&&dueCount>0?"recommended":"hidden";}

export function dailyLessonDone(completedAt:string|null|undefined,now=new Date()){return !!completedAt&&sameLocalDay(completedAt,now)&&Date.parse(completedAt)<=now.getTime();}
export function dailyReviewObjective(review:DailyState["review"],dueCount:number|null):"done"|"pending"|"skipped"|"none"|"loading"{return review==="done"?"done":review==="skipped"?"skipped":dueCount===null?"loading":dueCount>0?"pending":"none";}
// Primeiro dia: sem aula concluída antes de hoje não há o que revisar; a meta passa a ser 2 aulas.
export function firstDayGoal(completed:number|undefined,lessonsToday:number|undefined){return completed!==undefined&&completed-(lessonsToday??0)<=0;}
const dailyGuideMemory=new Set<string>();
export function claimDailyGuide(a:JourneyScope){const key="lexorune:daily-guide:v1:"+a.id+":"+a.target_locale;if(dailyGuideMemory.has(key))return false;try{if(localStorage.getItem(key)==="seen")return false;localStorage.setItem(key,"seen");}catch{}dailyGuideMemory.add(key);return true;}

// First-day objectives advance in order, from completed practice receipts only.
export function firstDayLessonStates(lessonsToday:number|undefined):readonly ["pending"|"done","locked"|"pending"|"done"]{
 const completed=Number.isSafeInteger(lessonsToday)&&lessonsToday!>=0?lessonsToday!:0;
 return [completed>=1?"done":"pending",completed>=2?"done":completed===1?"pending":"locked"];
}

export function dailyLessonCounts(legacy:readonly {phase_id:string;completed_at:string|null}[],revised:readonly {lessonId:string;completedAt:string|null}[],now=new Date()){
 const complete=new Map<string,string>();
 for(const [id,date] of [...legacy.map(x=>[x.phase_id,x.completed_at] as const),...revised.map(x=>[x.lessonId,x.completedAt] as const)])if(date&&Number.isFinite(Date.parse(date))&&Date.parse(date)<=+now&&(!complete.has(id)||Date.parse(date)<Date.parse(complete.get(id)!)))complete.set(id,date);
 const dates=[...complete.values()].sort((a,b)=>Date.parse(b)-Date.parse(a));
 return {completed:dates.length,lessonsToday:dates.filter(d=>sameLocalDay(d,now)).length,lastLessonAt:dates[0]??null,hasEarlierLesson:dates.some(d=>Date.parse(d)<=+now-86400000)};
}
