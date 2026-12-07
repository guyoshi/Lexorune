import type {GrammarError,LessonEvent} from "./review";
const day=86400000;
export const grammarCategories=["conjugation","article","pronoun","word_order"] as const;
export const grammarLabel=(kind:GrammarError,locale:string)=>({conjugation:["Conjugação","Verb forms"],article:["Artigos","Articles"],pronoun:["Pronomes","Pronouns"],word_order:["Ordem das palavras","Word order"]} as const)[kind][locale==="en-GB"?1:0];
export const grammarHint=(kind:GrammarError,locale:string)=>({conjugation:["Observe a forma do verbo neste bloco.","Notice the verb form in this chunk."],article:["Observe o artigo antes do substantivo.","Notice the article before the noun."],pronoun:["Observe o pronome usado neste bloco.","Notice the pronoun used in this chunk."],word_order:["Observe a posição das palavras.","Notice the word order."]} as const)[kind][locale==="en-GB"?1:0];
// A category is observed only when a curated erroneous form was actually submitted.
// Two spaced correct recalls of the same item resolve the signal, not the entire grammar topic.
export function grammarMemory(events:readonly LessonEvent[],now=new Date()){
 type Episode={item_id:string;kind:GrammarError;count:number;last:number;retests:number;active:boolean};
 const episodes=new Map<string,Episode>(),seen=new Set<string>();
 for(const e of [...events].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)||a.id.localeCompare(b.id))){
  const t=Date.parse(e.created_at);if(e.modality!=="writing"||seen.has(e.id)||!Number.isFinite(t)||t>now.getTime())continue;seen.add(e.id);
  if(e.result==="incorrect"&&e.grammar_error&&grammarCategories.includes(e.grammar_error)){
   const k=e.item_id+":"+e.grammar_error,old=episodes.get(k);episodes.set(k,{item_id:e.item_id,kind:e.grammar_error,count:old?.active?old.count+1:1,last:t,retests:0,active:true});
  }else if(e.result==="correct"&&!e.error_kind){
   for(const [k,v] of episodes)if(v.item_id===e.item_id&&v.active&&t-v.last>=day){const retests=v.retests+1;episodes.set(k,{...v,last:t,retests,active:retests<2});}
  }
 }
 return grammarCategories.map(kind=>{const active=[...episodes.values()].filter(x=>x.kind===kind&&x.active);return {kind,occurrences:active.reduce((n,x)=>n+x.count,0),items:[...new Set(active.map(x=>x.item_id))],recurring:active.reduce((n,x)=>n+x.count,0)>=2};}).filter(x=>x.occurrences>0);
}
