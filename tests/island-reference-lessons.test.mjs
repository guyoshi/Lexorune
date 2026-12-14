import test from "node:test";
import assert from "node:assert/strict";
import {islandReferenceLessons,referenceActivities,referenceApplications,referencePhaseChunks,referenceChunks} from "../src/lib/worlds/island/reference-lessons.ts";
import {earlyPhases,target} from "../src/lib/early-island.ts";
import {gradeActivity} from "../src/lib/study/core.ts";
import {createRevisionPreview,parseRevisionRun,sendRevisionReceipt,revisionKnown} from "../src/lib/study/revision-player.ts";
import {resumeGreetingActivities,greetingLocales} from "../src/lib/study/greeting-revision.ts";
import {guardianReference,readingReference} from "../src/lib/worlds/island/reference-checkpoints.ts";
import {applicationScene} from "../src/lib/application-scenes.ts";
import {researchQueries} from "../src/lib/native-examples.ts";
test("reference curriculum preserves map and covers all legacy core chunks",()=>{
 assert.equal(islandReferenceLessons.length,24);
 assert.equal(earlyPhases.length,12);
 for(const locale of greetingLocales)for(const phase of earlyPhases.filter(p=>p.chunks.length)){
  const chunks=referencePhaseChunks(phase.id,locale);
  assert.ok(chunks.length,phase.id);
  for(const c of phase.chunks)assert.ok(chunks.some(x=>x.id===c.id),phase.id+":"+c.id);
  assert.ok(researchQueries(locale,phase.id,"candidate").length>=chunks.length);
 }
});
for(const locale of greetingLocales)test("all Island units and checkpoint forms: "+locale,async()=>{
 for(const lesson of islandReferenceLessons){
  assert.ok(lesson.units.length>=4&&lesson.units.length<=7);
  assert.ok(lesson.scenes.every(applicationScene));
  const p=createRevisionPreview(locale,()=>Date.parse("2026-12-11T09:00:00Z"),"contextual",undefined,lesson.id),t=p.transport;
  const bank=referenceActivities(lesson.id,locale,"practice");assert.equal(bank.length,4*referenceChunks(lesson.id,locale).length);assert.equal(new Set(bank.map(a=>a.id)).size,bank.length);
  const known=new Set(bank.filter(a=>a.kind==="discover").map(a=>a.chunk.id));
  const apps=referenceApplications(lesson.id,locale);assert.ok(known.has(apps.oral.chunk.id)&&apps.create.every(a=>known.has(a.chunk.id)));
  for(const mode of ["practice","transfer","retention"]){
   if(mode==="retention"){await assert.rejects(t.start(mode),/not due/);p.simulateDay();}
   let run=await t.start(mode);assert.throws(()=>parseRevisionRun(run,locale),/invalid revision run/);
   if(mode!=="practice")for(const kind of ["listen","choose","repeat","recall"])assert.ok(referenceActivities(lesson.id,locale,mode).some(a=>a.kind===kind));
   while(!run.completed_at){const a=resumeGreetingActivities(run)[run.cursor],answer=a.kind==="discover"?"continue":a.kind==="repeat"?"skip":a.kind==="listen"||a.kind==="choose"?a.chunk.id:target(a.chunk,locale);if(a.kind!=="discover"&&a.kind!=="repeat")assert.equal(gradeActivity(a,locale,answer),"correct",lesson.id+":"+a.id);run=(await sendRevisionReceipt(t,run,{id:crypto.randomUUID(),run_id:run.id,revision:run.content_revision,ordinal:run.cursor,step_id:a.id},answer)).run;}
   if(mode==="practice")assert.equal(revisionKnown(await t.get(run)).length,known.size);else assert.equal(run.passed,true);
  }
  assert.ok((await t.status()).revision_evidence.retained_at);
 }
 for(let f=0;f<4;f++){const tasks=guardianReference(f,locale);assert.equal(tasks.length,13);assert.equal(tasks.filter(t=>t.modality==="speaking"||t.modality==="listening").length,9);assert.ok(tasks.some(t=>t.audioSequence?.length===2));assert.equal(new Set(tasks.map(a=>a.phase)).size,11);for(const m of ["reading","listening","speaking","writing"])assert.ok(tasks.some(a=>a.modality===m));assert.equal(readingReference(f,locale).length,3);for(const a of tasks)assert.ok(applicationScene(a.scene));}
});
