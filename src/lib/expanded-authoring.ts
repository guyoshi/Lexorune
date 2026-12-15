// Optional exercise bindings supplement the existing lesson contract. They do
// not change the official bank, revision IDs, or turn optional practice into evidence.
import type {ManifestStep,Modality} from "./lesson-authoring.ts";
import type {TargetLocale} from "./study/core.ts";
import {expandedModels,expandedModelRevision,expandedTasks} from "./expanded-exercises.ts";

export const expandedTemplateRefs=expandedModels.map(m=>({id:m.id,version:expandedModelRevision}));
export function expandedManifestSteps(id:string,locale:TargetLocale):ManifestStep[]{
 return expandedTasks(id,locale).filter(t=>t.mode!=="blocked").map(t=>{
  const modalities:Modality[]=t.mode==="oral"?["speaking"]:t.audio?.length?t.mode==="text"?["listening","writing"]:["listening"]:t.mode==="text"?["writing"]:["reading"];
  const answers=[...new Set(t.steps?t.steps.flatMap(s=>s.expected):t.expected)];
  return {id:t.id,stage:"create",purpose:"practice",chunkIds:[...new Set(t.required)],introduces:[],modalities,prompt:{"pt-BR":t.prompt.pt,"en-GB":t.prompt.en},context:t.scene??"optional-contextual-practice",template:{id:t.model,version:expandedModelRevision,binding:"planned"},rubric:{"pt-BR":t.open?"Reconhecer alternativas autoradas; comparar outras sem erro ou domínio.":"Verificar somente a resposta objetiva; não inferir domínio.","en-GB":t.open?"Recognise authored alternatives; compare others without an error or mastery claim.":"Check the objective answer only; do not infer mastery."},answers,fallback:"unassessed",fallbackGrantsMastery:false};
 });
}
