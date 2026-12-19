import test from "node:test";
import assert from "node:assert/strict";
import {lessonManifestRegistry,reportRegisteredLesson} from "../src/lib/lesson-manifests.ts";
import {exerciseVariants} from "../src/lib/exercise-library.ts";
import {createRevisionPreview,revisionAssessmentSummary} from "../src/lib/study/revision-player.ts";
import {resumeGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {target} from "../src/lib/early-island.ts";
const islandManifests=lessonManifestRegistry.filter(x=>x.id.startsWith("island."));
test("all 25 lesson manifests are structurally valid but not falsely released",()=>{
 assert.equal(islandManifests.length,25);
 for(const {id} of islandManifests){const {manifest,report}=reportRegisteredLesson(id);assert.deepEqual(report.errors,[],id);assert.equal(report.readyForReview,false,id);assert.deepEqual(manifest.targetLocales,[...exerciseVariants]);assert.equal(report.blockers.some(x=>x.code==="assessment"),id!=="island.greet",id);}
});
test("96 isolated lesson and variant journeys preserve scoped receipts, resume and delayed practice",async()=>{
 for(const {id} of islandManifests)for(const locale of exerciseVariants){
  const p=createRevisionPreview(locale,()=>Date.parse("2026-12-13T09:00:00Z"),undefined,id==="island.greet"?undefined:id),t=p.transport;
  await assert.rejects(t.start("transfer"),/practice required/);
  for(const mode of ["practice","transfer","retention"]){
   if(mode==="retention"){await assert.rejects(t.start(mode),/retention not due/);p.simulateDay();}
   let run=await t.start(mode);
   while(!run.completed_at){const a=resumeGreetingActivities(run)[run.cursor],key={id:crypto.randomUUID(),run_id:run.id,revision:run.content_revision,ordinal:run.cursor,step_id:a.id};
    assert.equal((await t.start(mode)).id,run.id);
    const answer=a.kind==="discover"?"continue":a.kind==="repeat"?"skip":a.kind==="listen"?"read:"+a.chunk.id:a.kind==="choose"?a.chunk.id:target(a.chunk,locale);
    const r=await t.submit(run,key,answer);assert.equal(r.receipt.run_id,run.id);assert.deepEqual(await t.recover(run,key),r);await assert.rejects(t.submit(run,key,answer),/stale or duplicate/);run=r.run;
   }
   const detail=await t.get(run);assert.equal(detail.receipts.length,run.total);assert.equal(revisionAssessmentSummary(detail).officialEligible,false,id+":"+locale+":"+mode);
   if(mode==="transfer")assert.equal(run.passed,true,id+":"+locale);
  }
 }
});
