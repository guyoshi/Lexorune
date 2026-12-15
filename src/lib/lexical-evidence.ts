// Exact, scoped evidence. A phase, exposure or similar phrase is not proof of mastery.
import type {KnowledgeEvidence,KnowledgeState} from "./adaptive-knowledge.ts";
export type LexicalEvent={item_id:string;modality:string;result:string;created_at:string;error_kind?:string|null;grammar_error?:string|null};
export const receptiveModalities=["recognition","listening"] as const;
export const lexicalModalities=["recognition","listening","writing","speaking"] as const;
export function observedLexicalIds(known:readonly string[],events:readonly LexicalEvent[],modalities:readonly string[]=receptiveModalities,now=Date.now()){
 const admitted=new Set(known),latest=new Map<string,LexicalEvent>();
 for(const e of [...events].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at))){
  const t=Date.parse(e.created_at);
  if(!admitted.has(e.item_id)||!Number.isFinite(t)||t>now||!modalities.includes(e.modality)||!["correct","incorrect"].includes(e.result))continue;
  latest.set(e.item_id+":"+e.modality,e);
 }
 return new Set([...latest.values()].filter(e=>e.result==="correct"&&!e.error_kind&&!e.grammar_error).map(e=>e.item_id));
}
export function practisedLexicalEvidence(known:readonly string[],events:readonly LexicalEvent[],now=Date.now()):KnowledgeEvidence{
 const evidence:Record<string,KnowledgeState>=Object.create(null);
 for(const id of known)evidence[id]="taught";
 for(const id of observedLexicalIds(known,events,lexicalModalities,now))evidence[id]="practised";
 return evidence;
}
