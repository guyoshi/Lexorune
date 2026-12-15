// Deterministic eligibility primitives. Inputs must come from the authoritative,
 // locale-scoped curriculum and observed evidence, not from self-report or AI.
export type KnowledgeState="unknown"|"taught"|"practised"|"independent"|"retained";
export type KnowledgeEvidence=Readonly<Record<string,KnowledgeState|undefined>>;
export type KnowledgeRequirement={id:string;minimum:Exclude<KnowledgeState,"unknown">};
export type KnowledgePool={id:string;minimum:number;items:readonly KnowledgeRequirement[]};
export type ActivityRequirements={fixed:readonly KnowledgeRequirement[];pools:readonly KnowledgePool[]};
const rank:Record<KnowledgeState,number>={unknown:0,taught:1,practised:2,independent:3,retained:4};
export function hasKnowledge(evidence:KnowledgeEvidence,requirement:KnowledgeRequirement){
 return (rank[evidence[requirement.id]??"unknown"]??0)>=rank[requirement.minimum];
}
export function activityEligibility(contract:ActivityRequirements,evidence:KnowledgeEvidence){
 const missing=contract.fixed.filter(r=>!hasKnowledge(evidence,r)).map(r=>r.id);
 const pools=contract.pools.map(p=>{
  const eligible=[...new Set(p.items.filter(r=>hasKnowledge(evidence,r)).map(r=>r.id))];
  const total=new Set(p.items.map(r=>r.id)).size;
  const valid=Number.isSafeInteger(p.minimum)&&p.minimum>0&&p.minimum<=total;
  return {id:p.id,eligible,minimum:p.minimum,ready:valid&&eligible.length>=p.minimum};
 });
 return {ready:missing.length===0&&pools.every(p=>p.ready),missing,pools};
}
export type RequiredUnit={id:string;prerequisites:readonly KnowledgeRequirement[];deadline:number;minimum:Exclude<KnowledgeState,"unknown">};
export function requiredCoverage(units:readonly RequiredUnit[],evidence:KnowledgeEvidence,checkpoint:number){
 return units.filter(u=>u.deadline<=checkpoint&&!hasKnowledge(evidence,{id:u.id,minimum:u.minimum})).map(u=>u.id);
}
// A deterministic starting point; review scheduling remains owned by FSRS.
// Only requirements whose prerequisites are ready may be selected.
export function nextRequiredUnit(units:readonly RequiredUnit[],evidence:KnowledgeEvidence,checkpoint:number,interest:ReadonlySet<string>=new Set()){
 return units.filter(u=>!hasKnowledge(evidence,{id:u.id,minimum:u.minimum})&&u.prerequisites.every(r=>hasKnowledge(evidence,r)))
 .sort((a,b)=>Number(b.deadline<=checkpoint)-Number(a.deadline<=checkpoint)||a.deadline-b.deadline||Number(interest.has(b.id))-Number(interest.has(a.id))||a.id.localeCompare(b.id))[0]??null;
}
