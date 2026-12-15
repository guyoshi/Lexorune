import {greetingSegments} from "./worlds/island/greet-next.ts";
import {islandReferenceLessons,referenceChunks} from "./worlds/island/reference-lessons.ts";
import {earlyPhases,target,support} from "./early-island.ts";
import type {TargetLocale,SupportLocale} from "./early-island.ts";
import {lexicalCatalogue} from "./island-lexical.ts";
import {extraCatalogue} from "./expression-extras.ts";
import type {LessonEvent,LegacySeed} from "./review.ts";
import {lessonMemory,mistakeEpisodes,masteryFromMemory} from "./review.ts";
export type KnowledgeItem={id:string;phase:string;title:string;phrase:string;meaning:string;context:string;aliases:readonly string[];example?:string;translation?:string;note?:string;cloze?:string;optional?:boolean};
export function coreKnowledgeIds(){return new Set(earlyPhases.flatMap(p=>p.chunks.map(c=>c.id)));}
export function worldKnowledge(world:string,variant:TargetLocale,ui:SupportLocale,known:readonly string[]=[]):KnowledgeItem[]{
 if(world!=="island")return [];
 const n=ui==="en-GB"?1:0,seen=new Set<string>(),out:KnowledgeItem[]=[];
 for(const p of earlyPhases)for(const c of p.chunks){if(seen.has(c.id))continue;seen.add(c.id);out.push({id:c.id,phase:p.id,title:support(p.title,ui),phrase:target(c,variant),meaning:support(c.meaning,ui),context:support(c.context,ui),aliases:[target(c,variant),...(variant.startsWith("es")?c.aliasesEs:c.aliasesEn)],note:c.note&&ui==="en-GB"?c.note:undefined});}
 for(const e of lexicalCatalogue(variant))if(!seen.has(e.id)){seen.add(e.id);out.push({id:e.id,phase:e.phase,title:support(earlyPhases.find(p=>p.id===e.phase)?.title??{pt:"Vocabulário",en:"Vocabulary"},ui),phrase:e.phrase,meaning:e.meaning[n],context:e.cloze??e.meaning[n],aliases:e.aliases,example:e.example,translation:n===0?e.translationPt:undefined,note:e.note[n],cloze:e.cloze});}
 // New phrase IDs stay distinct from old word-level supplemental items. Reveal only after scoped evidence.
 for(const {chunk:c} of greetingSegments(variant).flat())if(known.includes(c.id)&&!seen.has(c.id)){seen.add(c.id);out.push({id:c.id,phase:"island.greet",title:ui==="en-GB"?"Greetings":"Cumprimentos",phrase:target(c,variant),meaning:support(c.meaning,ui),context:support(c.context,ui),aliases:variant.startsWith("es")?c.aliasesEs:c.aliasesEn});}
 for(const lesson of islandReferenceLessons)for(const c of referenceChunks(lesson.id,variant))if(known.includes(c.id)&&!seen.has(c.id)){seen.add(c.id);out.push({id:c.id,phase:lesson.phase,title:support(earlyPhases.find(p=>p.id===lesson.phase)?.title??{pt:"Vocabulário",en:"Vocabulary"},ui),phrase:target(c,variant),meaning:support(c.meaning,ui),context:support(c.context,ui),aliases:variant.startsWith("es")?c.aliasesEs:c.aliasesEn});}
 // Optional content appears only after genuine discovery/practice. Never expose a hidden stage through this catalogue.
 for(const e of extraCatalogue(variant))if(known.includes(e.id)&&!seen.has(e.id)){seen.add(e.id);out.push({id:e.id,phase:e.stageId,title:ui==="en-GB"?"Discovered expressions":"Expressões descobertas",phrase:e.entry.phrase,meaning:e.entry.meaning[n],context:e.entry.context[n],aliases:[e.entry.phrase],optional:true});}
 return out;
}
export function knowledgeStatus(items:readonly KnowledgeItem[],known:readonly string[],events:readonly LessonEvent[],seeds:readonly LegacySeed[]=[],now=new Date(),pendingLearning:readonly string[]=[]){
 const k=new Set(known),memory=lessonMemory(events,now,seeds),errors=mistakeEpisodes(events,now,seeds),out=new Map<string,"unobserved"|"learn"|"encountered"|"practised"|"consolidating"|"reinforce"|"retained">();
 for(const item of items){const status=masteryFromMemory(item.id,k.has(item.id),memory,errors,now);out.set(item.id,!k.has(item.id)&&(pendingLearning.includes(item.id)||events.some(e=>e.item_id===item.id&&e.result==="incorrect"))?"learn":status.state);}
 return out;
}
// Exact observed recognition of a deliberately presented core/lexical unit admits it to independent review, never to phase gates.
export function catalogueAdmission(known:Set<string>,attempts:readonly Pick<LessonEvent,"item_id"|"modality"|"result">[],eligible:ReadonlySet<string>){for(const row of attempts)if(eligible.has(row.item_id)&&row.modality==="recognition"&&row.result==="correct")known.add(row.item_id);}

export function collectionRows(items:readonly KnowledgeItem[],known:readonly string[],filter:string,query:string,reinforce:ReadonlySet<string>=new Set()){
 const discovered=new Set(known),q=query.trim().toLocaleLowerCase();
 return items.flatMap<{slot:number;item:KnowledgeItem|null}>((item,index)=>{
  if(!discovered.has(item.id))return !q&&(filter==="all"||filter==="unobserved")?[{slot:index,item:null}]:[];
  if(filter==="unobserved"||filter==="reinforce"&&!reinforce.has(item.id))return [];
  if(q&&![item.phrase,item.meaning,item.title].some(t=>t.toLocaleLowerCase().includes(q)))return [];
  return [{slot:index,item}];
 });
}
export function collectionSeenKey(adventure:string,variant:string,world:string){return ["lexorune","knowledge-seen-v1",adventure,variant,world].join(":");}
export function readCollectionSeen(key:string):string[]{try{const raw=JSON.parse(localStorage.getItem(key)??"[]");return Array.isArray(raw)?raw.filter(x=>typeof x==="string").slice(0,10000):[];}catch{return [];}}
export function saveCollectionSeen(key:string,ids:readonly string[]){try{localStorage.setItem(key,JSON.stringify([...new Set(ids)].slice(0,10000)));}catch{/* local state remains usable */}}
