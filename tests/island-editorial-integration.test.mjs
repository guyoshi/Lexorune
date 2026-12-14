import test from "node:test";
import assert from "node:assert/strict";
import {exerciseFamilies,exerciseTemplates,exerciseVariants,exerciseFamilyId} from "../src/lib/exercise-library.ts";
import {contextualListening,contextualTaskData} from "../src/lib/worlds/island/contextual-listening.ts";
import {islandReferenceLessons,referenceChunks,referenceActivities} from "../src/lib/worlds/island/reference-lessons.ts";
import {taughtDialogueIds,dialogueChunk,dialoguePlan} from "../src/lib/worlds/island/reference-dialogues.ts";
import {referenceConfusion,referenceFeedback,referenceGuide} from "../src/lib/worlds/island/reference-feedback.ts";
import {compositionAvailable,compositionFor,compositionVariants,checkComposition} from "../src/lib/worlds/island/reference-compositions.ts";
import {enrichmentsFor} from "../src/lib/worlds/island/lesson-enrichment.ts";
import {microTask} from "../src/lib/exercise-micro-tasks.ts";
import {islandAudioInventory} from "../src/lib/worlds/island/island-audio-inventory.ts";
import {reportRegisteredLesson} from "../src/lib/lesson-manifests.ts";
import {target} from "../src/lib/early-island.ts";
test("ten families preserve all 15 approved mode identities",()=>{
 const modes=exerciseFamilies.flatMap(f=>f.modes);assert.equal(exerciseFamilies.length,10);assert.equal(new Set(modes).size,15);assert.deepEqual([...modes].sort(),exerciseTemplates.map(t=>t.id).sort());assert.equal(exerciseFamilyId("read-act"),exerciseFamilyId("listen-act"));assert.equal(exerciseFamilyId("listen-identify"),exerciseFamilyId("contextual-listen-identify"));
});
for(const variant of exerciseVariants)test("editorial review of all 24 Island lessons "+variant,()=>{
 const ids=["island.greet",...islandReferenceLessons.map(l=>l.id)];assert.equal(ids.length,24);
 for(const id of ids){
  const taught=taughtDialogueIds(id,variant),plan=dialoguePlan(id,variant);assert.deepEqual(plan.unlearned,[],id);
  const c=compositionFor(id);assert.ok(compositionAvailable(id,variant,taught),id);assert.equal(compositionAvailable(id,variant,new Set()),false);
  for(const key of [...c.first,...c.second]){assert.ok(taught.has(dialogueChunk(key,variant).id),id+":"+key);assert.deepEqual(compositionVariants(id,variant,key,new Set()),[]);}
  if(id==="island.greet")continue;
  const local=new Set(referenceChunks(id,variant).map(c=>c.id)),prior=referenceActivities(id,variant,"retention").filter(a=>!local.has(a.chunk.id));assert.equal(prior.length,2,id);
  for(const a of prior){assert.ok(taught.has(a.chunk.id));assert.ok(a.options.every(o=>taught.has(o.id)));}
  for(const chunk of referenceChunks(id,variant)){const note=referenceConfusion(chunk,variant);assert.ok(note.feedback.pt&&note.feedback.en);const a={id:"test",kind:"recall",chunk,options:[]};assert.equal(referenceFeedback(a,variant,"unknown",{result:"incorrect",assessment:{verdict:"inconclusive"}}),undefined);assert.ok(referenceFeedback(a,variant,"unknown",{result:"incorrect"})?.pt);}
  assert.ok(referenceGuide(id,"intro").pt&&referenceGuide(id,"intro").en);
  if(contextualListening[id]){
    const x=contextualTaskData(id,variant);assert.ok(x,id);assert.ok(x.required.every(k=>taught.has(k)));assert.ok(x.required.some(k=>!local.has(k)),id+" needs previous expression");assert.ok(x.sentence.includes(target(x.correct,variant)));assert.equal(contextualTaskData(id,variant,new Set()),undefined);
    assert.ok(enrichmentsFor(id,variant,taught).some(t=>t.id==="contextual-listen-identify"));assert.equal(microTask("contextual-listen-identify",variant,id).audio[0],x.sentence);
    const m=reportRegisteredLesson(id).manifest.variants.find(v=>v.language.locale===variant);assert.ok(m.steps.some(s=>s.template?.id==="contextual-listen-identify"&&s.template.binding==="integrated"));
  }
 }
});
test("contextual takes are included in audio inventory, without generation",async()=>{const rows=await islandAudioInventory();for(const id of Object.keys(contextualListening))for(const variant of exerciseVariants){const x=contextualTaskData(id,variant);assert.ok(x,id+variant);assert.ok(rows.some(r=>r.locale===variant&&r.text===x.sentence&&r.lessons.includes(id)&&r.uses.includes("contextual-listening")));}});
