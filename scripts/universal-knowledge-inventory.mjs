import {pathToFileURL} from "node:url";
import {loadCurriculum} from "./curriculum-data.mjs";
import {lessonManifestRegistry} from "../src/lib/lesson-manifests.ts";
import {curriculumConsumers} from "../src/lib/curriculum-consumers.ts";

// Planning and authored units are separate layers. Matching text is only a
// candidate for editorial reconciliation, never an identity or mastery claim.
export function universalInventory(){
 const {inventory:authored,consumers,unresolvedConsumers,gameVocabulary,phaseUnits}=curriculumConsumers(lessonManifestRegistry.map(x=>x.build()));
 const index=new Map();
 const normalise=s=>s.normalize("NFC").trim().toLocaleLowerCase();
 for(const u of authored.units)for(const form of new Set([...u.forms,...u.aliases].map(normalise))){
  const k=u.locale+":"+form;const ids=index.get(k)??new Set();ids.add(u.id);index.set(k,ids);
 }
 const languages=["en","es"].map(language=>{
  const {ledger}=loadCurriculum(language);
  const worlds=ledger.worlds.map(w=>({
   id:w.id,level:w.level,phaseCount:w.phases.length,
   phases:w.phases.map(p=>({id:p.id,order:p.order,status:p.status,grammar:p.grammar,grammarPolicy:p.grammarPolicy,worldCheckpoint:p.worldCheckpoint,
    plannedForms:p.newForms.map(form=>({form,matchCandidates:Object.fromEntries(ledger.locales.map(locale=>[locale,[...(index.get(locale+":"+normalise(form))??[])].sort()]))})),
    reviewForms:p.reviewForms,modalities:p.modalities,prerequisiteGroups:p.prerequisiteGroups,
   })),
   optionalActivityRequirements:w.requiredBeforeOptionalActivities??[]
  }));
  return {language,locales:ledger.locales,worlds,counts:{worlds:worlds.length,phases:worlds.reduce((n,w)=>n+w.phaseCount,0),distinctPlannedForms:new Set(worlds.flatMap(w=>w.phases.flatMap(p=>p.plannedForms.map(f=>f.form)))).size}};
 });
 return {schema:"lexorune.universal-knowledge-inventory.v1",scope:"editorial planning and authored content; no learner evidence; text matches require sense review",languages,authored,consumers,unresolvedConsumers,gameVocabulary,phaseUnits};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const data=universalInventory();
 console.log(JSON.stringify(process.argv.includes("--summary")?{schema:data.schema,scope:data.scope,languages:data.languages.map(x=>({language:x.language,...x.counts})),authoredUnits:data.authored.units.length,unresolved:data.authored.unresolved,consumers:data.consumers.length,phaseOnlyConsumers:data.consumers.filter(x=>x.coverage==="phase-only").length,unresolvedConsumerIds:data.unresolvedConsumers,gameVocabularyGaps:data.gameVocabulary.map(g=>({id:g.id,locale:g.locale,scope:g.scope,missing:g.terms.filter(t=>t.unresolved).map(t=>t.key)}))}:data,null,2));
}
