import {marketOrders1,marketOrders2} from "./game-audio.ts";
import type {CollectionLocale} from "./model.ts";
import {huntObjects2,huntColors,huntSizes} from "./sound-hunt.ts";
import {activityEligibility} from "../adaptive-knowledge.ts";
import type {KnowledgeEvidence} from "../adaptive-knowledge.ts";
export type VocabularyEvent={item_id:string;modality:string;result:string;created_at:string;error_kind?:string|null;grammar_error?:string|null};
// Admission requires actual scoped recognition/listening, not the mere
// appearance of a form in a sentence or a phase approval.
export function observedVocabulary(known:readonly string[],events:readonly VocabularyEvent[],now=Date.now()){
 const latest=new Map<string,VocabularyEvent>(),admitted=new Set(known);
 for(const e of [...events].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at))){
  const t=Date.parse(e.created_at);
  if(!admitted.has(e.item_id)||!Number.isFinite(t)||t>now||!["recognition","listening"].includes(e.modality))continue;
  latest.set(e.item_id+":"+e.modality,e);
 }
 return new Set([...latest.values()].filter(e=>e.result==="correct"&&!e.error_kind&&!e.grammar_error).map(e=>e.item_id));
}
type Term={key:string;ids:readonly string[];unresolved?:string};
export function hunt2Terms(locale:CollectionLocale){
 const es=locale.startsWith("es"),lex=(word:string)=>"lex-"+locale.toLowerCase()+"-"+word;
 const objects:Term[]=huntObjects2.map(key=>{
  if(key==="book"||key==="key"||key==="pen")return {key,ids:[...(key==="pen"?[]:["island-ref-"+key]),lex(key)]};
  if(key==="phone"&&!es)return {key,ids:["island-ref-phone"]};
  // ES mobile / mochila are not automatically equivalent to phone / bolsa.
  return {key,ids:[],unresolved:"Exact Village object sense and receptive receipt required"};
 });
 const colours:Term[]=huntColors.map(key=>({key,ids:[],unresolved:"Standalone colour evidence not yet authored in current Village bank"}));
 const sizes:Term[]=huntSizes.map(key=>({key,ids:[],unresolved:"Standalone size evidence not yet authored in current Village bank"}));
 return {objects,colours,sizes};
}
export function eligibleHunt2Terms(locale:CollectionLocale,known:readonly string[],events:readonly VocabularyEvent[],now=Date.now()){
 const observed=observedVocabulary(known,events,now),terms=hunt2Terms(locale);
 return Object.fromEntries(Object.entries(terms).map(([role,rows])=>[role,rows.filter(t=>t.ids.some(id=>observed.has(id))).map(t=>t.key)])) as {objects:string[];colours:string[];sizes:string[]};
}
export const hunt2Requirements={fixed:[],pools:[
 {id:"objects",minimum:4,items:huntObjects2.map(id=>({id,minimum:"practised" as const}))},
 {id:"colours",minimum:2,items:huntColors.map(id=>({id,minimum:"practised" as const}))},
 {id:"sizes",minimum:2,items:huntSizes.map(id=>({id,minimum:"practised" as const}))}
]};
export function hunt2Ready(pool:readonly string[]){
 const e:KnowledgeEvidence=Object.fromEntries(pool.map(id=>[id,"practised"]));
 return activityEligibility(hunt2Requirements,e).ready;
}
export function marketTermRequirements(phase:1|2,locale:CollectionLocale){
 const core:Term[]=[
 {key:"apple",ids:["island-ref-apple-please"]},
 {key:"bread",ids:["island-ref-bread"]},
 {key:"carrot",ids:["island-ref-carrot-please"]},
 {key:"egg",ids:["island-ref-egg-please"]},
 {key:"milk",ids:["island-ref-milk-please"]},
 {key:"chop",ids:["island-ref-chop"]},{key:"fry",ids:["island-ref-fry"]},{key:"fridge",ids:["island-ref-fridge"]},
 // A prepared-food order is not the same skill as a raw ingredient or imperative.
 {key:"choppedCarrot",ids:[],unresolved:"Prepared-carrot request (not just Chop the carrot)"},
 {key:"friedEgg",ids:[],unresolved:"Prepared-egg request (not just Fry the egg)"},
 {key:"coldMilk",ids:[],unresolved:"Cold milk request and temperature distinction"},
 {key:"cupboard",ids:[],unresolved:"Storage word and interaction instruction"},
 ...(locale.startsWith("es")?[{key:"order-frame",ids:[],unresolved:locale==="es-MX"?"Me da + list":"Ponme + list"}]:[])
 ];
 if(phase===1)return core;
 return [...core,...["redTomato","greenTomato","bakedBig","bakedSmall","boiledEgg","mixed","oven","pot","bowl","plural-order"].map(key=>({key,ids:[],unresolved:"Village exact authored request, instruction or contrast and scoped evidence required"}))];
}


// Order-specific requirements in addition to the basic controls. The exact
// prepared-food form has to be taught; raw ingredient evidence is insufficient.
const orderIngredients:Record<string,string[]>={apple:["apple"],bread:["bread"],choppedCarrot:["carrot","chop","choppedCarrot"],friedEgg:["egg","fry","friedEgg"],coldMilk:["milk","fridge","coldMilk"],redTomato:["redTomato"],greenTomato:["greenTomato"],bakedBig:["bakedBig","oven"],bakedSmall:["bakedSmall","oven"],boiledEgg:["egg","boiledEgg","pot"],mixed:["carrot","mixed","bowl"]};
export function eligibleMarketOrders(phase:1|2,locale:CollectionLocale,known:readonly string[],events:readonly VocabularyEvent[],now=Date.now()){
 if(phase===2&&locale==="es-MX")return [];
 const observed=observedVocabulary(known,events,now),terms=marketTermRequirements(phase,locale),ready=new Set(terms.filter(t=>!t.unresolved&&t.ids.length>0&&t.ids.every(id=>observed.has(id))).map(t=>t.key));
 const mandatory=["cupboard","fridge",...(locale.startsWith("es")?["order-frame"]:[])];
 if(mandatory.some(k=>!ready.has(k)))return [];
 return (phase===1?marketOrders1:marketOrders2).filter(order=>{
  const requirements=[...new Set(order.flatMap(k=>orderIngredients[k]??["unmapped:"+k]))];
  if(new Set(order).size!==order.length)requirements.push("plural-order");
  return requirements.every(k=>ready.has(k));
 });
}
