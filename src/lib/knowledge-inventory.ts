import type {LessonManifest,Modality} from "./lesson-authoring.ts";
export type InventoryUnit={locale:string;id:string;forms:string[];aliases:string[];senses:string[];core:boolean;declaredIn:string[];introducedIn:string[];usedIn:string[];modalities:Modality[];definitions:Array<{lessonId:string;form:string;senses:string[];meaning:Record<string,string>;function:Record<string,string>;source:string;classification:string}>;consumers:Array<{lessonId:string;revision:string;stepId:string;stage:string;purpose:string;modalities:Modality[];introduces:boolean}>};
// Editorial projection, not learner evidence or a completed A0–B2 curriculum.
export function knowledgeInventory(manifests:readonly LessonManifest[]){
 const rows=new Map<string,InventoryUnit>(),unresolved=new Set<string>();
 const add=<T,>(target:T[],values:readonly T[])=>{for(const value of values)if(!target.includes(value))target.push(value);};
 for(const m of manifests)for(const v of m.variants)for(const u of v.units){
  const locale=v.language.locale,key=locale+":"+u.id;
  const row:InventoryUnit=rows.get(key)??{locale,id:u.id,forms:[],aliases:[],senses:[],core:false,declaredIn:[],introducedIn:[],usedIn:[],modalities:[],definitions:[],consumers:[]};
  add(row.forms,[u.form]);add(row.aliases,u.aliases);add(row.senses,u.senses);add(row.declaredIn,[m.lessonId]);row.core ||= u.classification==="core";row.definitions.push({lessonId:m.lessonId,form:u.form,senses:[...u.senses],meaning:{...u.meaning},function:{...u.function},source:u.source,classification:u.classification});rows.set(key,row);
 }
 for(const m of manifests)for(const v of m.variants)for(const s of v.steps)for(const id of new Set([...s.chunkIds,...s.introduces])){
  const row=rows.get(v.language.locale+":"+id);
  if(!row){unresolved.add(v.language.locale+":"+m.lessonId+":"+id);continue;}
  row.consumers.push({lessonId:m.lessonId,revision:m.revision,stepId:s.id,stage:s.stage,purpose:s.purpose,modalities:[...s.modalities],introduces:s.introduces.includes(id)});add(row.usedIn,[m.lessonId]);add(row.modalities,s.modalities);if(s.introduces.includes(id))add(row.introducedIn,[m.lessonId]);
 }
 const units=[...rows.values()].sort((a,b)=>a.locale.localeCompare(b.locale)||a.id.localeCompare(b.id));
 const lessons=manifests.flatMap(m=>m.variants.map(v=>{
 const introduced=new Set<string>(),requiredBefore=new Set<string>(),optionalRetakes=new Set<string>();
 for(const step of v.steps){
  for(const id of step.introduces)introduced.add(id);
  for(const id of step.chunkIds)if(!introduced.has(id)){
   if(step.stage==="retention"&&!v.units.some(u=>u.id===id))optionalRetakes.add(id);
   else requiredBefore.add(id);
  }
 }
 return {locale:v.language.locale,lessonId:m.lessonId,revision:m.revision,prerequisiteLessons:[...m.prerequisiteLessons],requiredBefore:[...requiredBefore],optionalRetakes:[...optionalRetakes],coreIds:v.units.filter(u=>u.classification==="core").map(u=>u.id),introducedIds:[...introduced]};
 }));
 return {units,lessons,unresolved:[...unresolved].sort(),multipleForms:units.filter(u=>u.forms.length>1).map(u=>u.locale+":"+u.id)};
}
