// Local device coordination; server receipts remain authoritative for learning and route access.
export type JourneyScope={id:string;target_locale:string;daily_minutes?:number};
export type DailyState={slots:number[];review:"pending"|"done"|"skipped";quickDone:boolean;celebrated:boolean;welcomeSeen:boolean};
export const emptyDaily=():DailyState=>({slots:[],review:"pending",quickDone:false,celebrated:false,welcomeSeen:false});
export function localDay(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");}
export const dailyKey=(a:JourneyScope,date=new Date())=>"lexorune:daily:v1:"+a.id+":"+a.target_locale+":0.1.0:"+localDay(date);
export function parseDaily(raw:unknown):DailyState{const v=raw&&typeof raw==="object"?raw as Partial<DailyState>:{};return {slots:Array.isArray(v.slots)?[...new Set(v.slots.filter(n=>Number.isSafeInteger(n)&&n>=0))].slice(-17280):[],review:v.review==="done"||v.review==="skipped"?v.review:"pending",quickDone:v.quickDone===true,celebrated:v.celebrated===true,welcomeSeen:v.welcomeSeen===true};}
const fallback=new Map<string,DailyState>();
export function readDaily(a:JourneyScope,now=new Date()):DailyState{const k=dailyKey(a,now);try{const v=localStorage.getItem(k);return v?parseDaily(JSON.parse(v)):fallback.get(k)??emptyDaily();}catch{return fallback.get(k)??emptyDaily();}}
export function changeDaily(a:JourneyScope,update:(s:DailyState)=>DailyState,now=new Date()){const k=dailyKey(a,now),s=parseDaily(update(readDaily(a,now)));fallback.set(k,s);try{localStorage.setItem(k,JSON.stringify(s));}catch{}if(typeof window!=="undefined")window.dispatchEvent(new Event("lexorune:daily"));return s;}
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
