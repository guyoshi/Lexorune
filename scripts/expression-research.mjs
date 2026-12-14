// Editorial, offline structure checks; never verifies an external claim or licence.
import {readFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
const text=x=>typeof x==="string"&&x.trim().length>0;
const arr=x=>Array.isArray(x)?x:[];
const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const iso=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x);
export const activeExpressionLocales=["en-GB","en-US","es-ES"];
export function validateExpressionResearch(report,worldId,phasesByLocale){
 const errors=[],pending=[];
 if(!object(report)||report.schema!=="lexorune.expression-research.v1"||report.worldId!==worldId||!object(report.locales))return {errors:["missing/invalid report identity: "+worldId],pending};
 for(const [locale,phaseIds] of Object.entries(phasesByLocale)){
  const group=report.locales[locale],prefix=worldId+":"+locale;
  if(!object(group)||!Array.isArray(group.phaseReviews)||!Array.isArray(group.candidates)){errors.push(prefix+": missing research");continue;}
  const candidates=new Map();
  for(const c of group.candidates){
   if(!object(c)||!text(c.id)||candidates.has(c.id)){errors.push(prefix+": invalid/duplicate candidate ID");continue;}
   candidates.set(c.id,c);const key=prefix+":"+c.id;
   for(const name of ["expression","meaning","function","register"])if(!text(c[name]))errors.push(key+": missing "+name);
   if(!phaseIds.includes(c.phaseId))errors.push(key+": unknown phase");
   if(!["core","reinforcement","extra"].includes(c.classification)||!["selected","deferred","rejected"].includes(c.status))errors.push(key+": invalid classification/status");
   const f=c.frequency;
   if(!object(f)||!["measured","qualitative","pending"].includes(f.status)||!text(f.note)){errors.push(key+": missing frequency evidence");continue;}
   if(f.status==="measured"&&(!text(f.query)||!text(f.corpus)||!Number.isInteger(f.occurrences)||f.occurrences<0||!Number.isInteger(f.corpusWords)||f.corpusWords<=0||f.occurrences>f.corpusWords))errors.push(key+": invalid measured frequency");
   if(c.status!=="selected")continue;
   if(f.status==="pending")pending.push(key+": frequency pending");
   const evidence=arr(c.evidence).filter(e=>object(e)&&["corpus","reference","context"].includes(e.kind)&&typeof e.url==="string"&&/^https:\/\/[^\s]+$/.test(e.url)&&iso(e.accessedOn)&&text(e.finding)&&text(e.limitations));
   const urls=new Set(evidence.map(e=>e.url));
   const hosts=new Set(evidence.map(e=>{try{return new URL(e.url).hostname.replace(/^www\./,"");}catch{return "";}}).filter(Boolean));
   if(evidence.length!==arr(c.evidence).length)errors.push(key+": malformed evidence");
   if(urls.size<2||hosts.size<2||!evidence.some(e=>e.kind==="corpus"||e.kind==="reference")||!evidence.some(e=>e.kind==="context"))pending.push(key+": independent linguistic and contextual evidence required");
   if(f.status==="measured"&&!evidence.some(e=>e.kind==="corpus"))pending.push(key+": measured frequency requires corpus source");
   for(const name of ["introduction","transfer","review"])if(!text(c[name]))pending.push(key+": missing "+name);
   if(c.classification==="reinforcement"&&!arr(c.priorIds).some(text))pending.push(key+": prior knowledge ID required");
  }
  const seen=new Set(),covered=new Set();
  for(const p of group.phaseReviews){
   if(!object(p)||!phaseIds.includes(p.phaseId)||seen.has(p.phaseId)||!["new","reuse","no-new"].includes(p.decision)||!text(p.note)||!Array.isArray(p.candidateIds)){errors.push(prefix+": invalid/duplicate phase review");continue;}
   seen.add(p.phaseId);
   if(p.decision==="new"&&!p.candidateIds.length)pending.push(prefix+":"+p.phaseId+": no selected new candidate");
   for(const id of p.candidateIds){const c=candidates.get(id);if(!c||c.status!=="selected")errors.push(prefix+":"+p.phaseId+": candidate not selected "+id);else if(c.phaseId===p.phaseId)covered.add(id);}
   if(p.decision==="new"&&!p.candidateIds.some(id=>candidates.get(id)?.phaseId===p.phaseId&&candidates.get(id)?.status==="selected"))pending.push(prefix+":"+p.phaseId+": no matching introduction");
  }
  for(const phase of phaseIds)if(!seen.has(phase))pending.push(prefix+":"+phase+": not researched");
  for(const c of candidates.values())if(c.status==="selected"&&!covered.has(c.id))pending.push(prefix+":"+c.id+": not linked to its phase");
  const selected=[...candidates.values()].filter(c=>c.status==="selected");
  if(!selected.some(c=>c.classification==="core"))pending.push(prefix+": no selected core expressions");
  if(!selected.some(c=>c.classification==="extra"))pending.push(prefix+": no selected optional discoveries");
 }
 return {errors,pending};
}
export function readExpressionResearch(worldId,root=process.cwd()){
 const catalog=JSON.parse(readFileSync(resolve(root,"curriculum/worlds/catalog.json"),"utf8"));
 const world=catalog.worlds.find(w=>w.id===worldId);
 if(!world)return {errors:["unknown world: "+worldId],pending:[]};
 const phasesByLocale={};
 for(const locale of activeExpressionLocales){const lang=locale.slice(0,2);const plan=JSON.parse(readFileSync(resolve(root,"curriculum/worlds",world.folder,lang+".json"),"utf8"));phasesByLocale[locale]=plan.phases.map(p=>p.shared.id);}
 const path=resolve(root,"curriculum/worlds",world.folder,"expression-research.json");
 if(!existsSync(path))return {errors:[],pending:["missing expression research: "+worldId]};
 try{return validateExpressionResearch(JSON.parse(readFileSync(path,"utf8")),worldId,phasesByLocale);}catch(e){return {errors:["cannot read research: "+String(e)],pending:[]};}
}
