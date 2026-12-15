import type {LessonManifest,Modality} from "./lesson-authoring.ts";
export type InventoryUnit={locale:string;id:string;forms:string[];aliases:string[];senses:string[];core:boolean;declaredIn:string[];introducedIn:string[];usedIn:string[];modalities:Modality[]};
// Editorial projection, not learner evidence or a completed A0–B2 curriculum.
export function knowledgeInventory(manifests:readonly LessonManifest[]){
 const rows=new Map<string,InventoryUnit>(),unresolved=new Set<string>();
 const add=<T,>(target:T[],values:readonly T[])=>{for(const value of values)if(!target.includes(value))target.push(value);};
 for(const m of manifests)for(const v of m.variants)for(const u of v.units){
  const locale=v.language.locale,key=locale+":"+u.id;
  const row=rows.get(key)??{locale,id:u.id,forms:[],aliases:[],senses:[],core:false,declaredIn:[],introducedIn:[],usedIn:[],modalities:[]};
  add(row.forms,[u.form]);add(row.aliases,u.aliases);add(row.senses,u.senses);add(row.declaredIn,[m.lessonId]);row.core ||= u.classification==="core";rows.set(key,row);
 }
 for(const m of manifests)for(const v of m.variants)for(const s of v.steps)for(const id of new Set([...s.chunkIds,...s.introduces])){
  const row=rows.get(v.language.locale+":"+id);
  if(!row){unresolved.add(v.language.locale+":"+m.lessonId+":"+id);continue;}
  add(row.usedIn,[m.lessonId]);add(row.modalities,s.modalities);if(s.introduces.includes(id))add(row.introducedIn,[m.lessonId]);
 }
 const units=[...rows.values()].sort((a,b)=>a.locale.localeCompare(b.locale)||a.id.localeCompare(b.id));
 return {units,unresolved:[...unresolved].sort(),multipleForms:units.filter(u=>u.forms.length>1).map(u=>u.locale+":"+u.id)};
}
