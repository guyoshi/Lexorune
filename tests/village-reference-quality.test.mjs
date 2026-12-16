import test from "node:test";
import assert from "node:assert/strict";
import {villageStudyPhases,villageActivities} from "../src/lib/village-study.ts";
import {villageReferenceActivities,villageReferencePrompt,villageConfusion} from "../src/lib/worlds/village/reference-activities.ts";
import {dialoguePlan,dialogueChunk,turnAvailable,dialogueIntent} from "../src/lib/worlds/island/reference-dialogues.ts";
import {compositionFor,compositionAvailable,checkComposition} from "../src/lib/worlds/island/reference-compositions.ts";
import {overheardForLesson,requiresOverheard} from "../src/lib/worlds/island/overheard-dialogues.ts";
import {villageManifest,villageAuthoringContext} from "../src/lib/worlds/village/authoring.ts";
import {validateLessonManifest} from "../src/lib/lesson-authoring.ts";
import {target} from "../src/lib/early-island.ts";
import {normaliseStudyAnswer} from "../src/lib/study/core.ts";
import {referenceConfusion} from "../src/lib/worlds/island/reference-feedback.ts";
import {referenceChunks} from "../src/lib/worlds/island/reference-lessons.ts";
import {lessonManifestRegistry} from "../src/lib/lesson-manifests.ts";
for(const locale of ["en-GB","en-US","es-ES"]){
 test("all Island draft lessons sustain Greetings' four modalities and explicit confusions: "+locale,()=>{
  const models=lessonManifestRegistry.filter(x=>x.id.startsWith("island."));
  assert.equal(models.length,25);
  for(const entry of models){const m=entry.build(),v=m.variants.find(x=>x.language.locale===locale);
   assert.ok(v,entry.id);assert.ok(v.steps.some(s=>s.stage==="real-life"),entry.id);assert.ok(v.steps.some(s=>s.stage==="create"),entry.id);
   assert.deepEqual(new Set(v.steps.filter(s=>s.stage==="challenge").flatMap(s=>s.modalities)),new Set(["listening","speaking","reading","writing"]),entry.id);
   assert.equal(v.confusions.length,v.units.length,entry.id);
   for(const c of referenceChunks(entry.id,locale))assert.ok(!referenceConfusion(c,locale).feedback.pt.startsWith("Observe a intenção"),c.id);
  }
 });
 test("Village complete preview has prior teaching, useful modes, spoken application and composition: "+locale,()=>{
  for(const p of villageStudyPhases(locale)){
   const bank=villageReferenceActivities(p,locale,"practice"),taught=new Set();
   assert.ok(bank.length<=villageActivities(p,"practice").length,p.id);
   for(const a of bank){
    if(a.kind==="discover")taught.add(a.chunk.id);
    else assert.ok(taught.has(a.chunk.id),a.id);
    for(const o of a.options)assert.ok(taught.has(o.id),a.id+" distractor "+o.id);
    if(a.kind==="listen"||a.kind==="choose"){assert.ok(a.options.length>=2,a.id);assert.equal(new Set(a.options.map(x=>normaliseStudyAnswer(target(x,locale)))).size,a.options.length,a.id);}
   }
   assert.deepEqual(taught,new Set(p.chunks.map(c=>c.id)),p.id);
   for(const mode of ["transfer","retention"]){
    const tasks=villageReferenceActivities(p,locale,mode);
    assert.deepEqual(new Set(tasks.map(a=>a.kind)),new Set(["listen","repeat","recall","choose"]),p.id);
    for(const a of tasks){assert.ok(taught.has(a.chunk.id),a.id);assert.ok(villageReferencePrompt(p.id,a,locale,mode).pt);assert.ok(!a.id.includes("fixed-v1"));}
   }
   const plan=dialoguePlan(p.id,locale);assert.deepEqual(plan.unlearned,[],p.id);assert.equal(plan.turns.length,4,p.id);assert.ok(plan.initiativeTurns>=1,p.id);
   for(const t of plan.turns){assert.ok(turnAvailable(t,locale,plan.known),p.id);if(t.kind==="speak"){const first=t.answers[0],model=target(dialogueChunk(first,locale),locale);assert.equal(dialogueIntent(t,locale,model,plan.known),"correct",p.id+" "+first);}}
   const spec=compositionFor(p.id);assert.ok(compositionAvailable(p.id,locale,plan.known));assert.equal(checkComposition(p.id,locale,[target(dialogueChunk(spec.first[0],locale),locale),target(dialogueChunk(spec.second[0],locale),locale)]),true);
   if(requiresOverheard(p.id,locale)){const scenes=overheardForLesson(p.id,locale);assert.ok(scenes.length,p.id);assert.ok(scenes.every(s=>s.lines.every(x=>plan.known.has(x.id))));}
   assert.ok(p.chunks.every(c=>villageConfusion(c,locale).feedback.pt&&villageConfusion(c,locale).feedback.en));
   const m=villageManifest(p.id),report=validateLessonManifest(m,villageAuthoringContext(p.id));assert.deepEqual(report.errors,[],p.id);assert.equal(report.readyForReview,false);
  }
 });
}
