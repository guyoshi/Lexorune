import {planLessonReview} from "../src/lib/review.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {guardianFeedback,guardianMessage,nextGuardianForm,gradeGuardianPreview,guardianRescueKey} from "../src/lib/study/guardian.ts";
import {islandGuardian,islandGuardianForms,guardianSteps,islandGuardianReviewItems} from "../src/lib/worlds/island/guardian.ts";
import {earlyPhases,studyActivities} from "../src/lib/early-island.ts";
const forms=islandGuardianForms,def=islandGuardian,steps=guardianSteps(forms[0].activities),all=steps.map(s=>({step_id:s.id,result:"correct"}));
test("guardian feedback is based on complete receipts, not an invented score",()=>{
 assert.equal(guardianFeedback(def,steps,all).status,"strong");
 assert.equal(guardianFeedback(def,steps,all.slice(1)).status,"incomplete");
 assert.equal(guardianFeedback(def,steps,[...all.slice(1),all[1]]).status,"incomplete");
 assert.equal(guardianFeedback(def,steps,all.map(x=>({...x,result:"ungraded"}))).status,"incomplete");
 const one=guardianFeedback(def,steps,all.map((r,i)=>i===5?{...r,result:"incorrect"}:r));
 assert.equal(one.status,"focused");assert.deepEqual(one.gaps.map(x=>x.phaseId),["island.help"]);
 const none=guardianFeedback(def,steps,all.map(r=>({...r,result:"incorrect"})));
 assert.equal(none.status,"broad");assert.equal(none.correct,0);assert.match(guardianMessage(none,false).pt,/Obrigado/);
 assert.equal(guardianFeedback(def,steps,all.map((r,i)=>i===0?{...r,feedback_note:"spelling"}:r)).spelling[0].id,"greeting");
});
test("legacy transfer and retention items map to actual phases",()=>{
 const boss=earlyPhases.find(p=>p.id===def.id);
 for(const mode of ["transfer","retention"]){
  const legacy=guardianSteps(studyActivities(boss,mode));
  assert.equal(legacy.length,7);
  assert.ok(legacy.every(s=>def.skills.some(k=>k.id===s.skill&&earlyPhases.some(p=>p.id===k.phaseId))));
  assert.equal(guardianFeedback(def,legacy,legacy.map(s=>({step_id:s.id,result:"correct"}))).status,"strong");
 }
});
test("distinct synthetic forms cover the same skills and can be graded in four variants",()=>{
 assert.equal(new Set(forms.flatMap(f=>f.activities.map(a=>a.id))).size,14);
 for(const f of forms){
  assert.deepEqual(f.activities.map(a=>a.skill),def.skills.map(s=>s.id));
  for(const locale of ["en-GB","en-US","es-ES","es-MX"])for(const a of f.activities){
   const answer=locale.startsWith("es")?a.chunk.aliasesEs[0]:a.chunk.aliasesEn[0];
   assert.equal(gradeGuardianPreview(a,locale,answer).result,"correct");
   assert.equal(gradeGuardianPreview(a,locale,"__unknown__").result,"incorrect");
  }
 }
 assert.equal(nextGuardianForm(forms,[forms[0].id]).id,forms[1].id);
 assert.equal(nextGuardianForm(forms,forms.map(f=>f.id)),null);
});
test("rescue projection is scoped and idempotent and disabled unless authorized",()=>{
 const scope={adventureId:"synthetic",locale:"en-GB",approvedPhaseId:def.id,serverConfirmed:true,rescueEnabled:true};
 const key=guardianRescueKey(def,scope);assert.ok(key);assert.equal(key,guardianRescueKey(def,scope));
 assert.notEqual(key,guardianRescueKey(def,{...scope,locale:"es-MX"}));
 for(const patch of [{serverConfirmed:false},{rescueEnabled:false},{approvedPhaseId:"island.greet"},{adventureId:""}])assert.equal(guardianRescueKey(def,{...scope,...patch}),null);
});

test("targeted guardian review uses only taught chunks for failed competencies",()=>{const ids=islandGuardianReviewItems(["help","help","reading"]);assert.deepEqual(ids,["can-help","need-help","lost"]);assert.ok(ids.every(id=>earlyPhases.some(p=>p.chunks.some(c=>c.id===id))));assert.deepEqual(islandGuardianReviewItems(["reading"]),[]);});

test("manual guardian review scopes the queue to discovered requested items",()=>{const q=planLessonReview(["hello","morning","bye"],[],new Date("2026-12-10T12:00:00Z"),15,[],false,["hello","missing"]);assert.ok(q.length>0);assert.ok(q.every(x=>x.item_id==="hello"));assert.deepEqual(planLessonReview(["hello"],[],new Date("2026-12-10T12:00:00Z"),15,[],false,["missing"]),[]);});

import {readFileSync} from "node:fs";
test("guardian feedback exposes one primary action for every failed competency, scoped review and reading fallback",()=>{const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");const feedback=read("src/GuardianFeedback.tsx"),study=read("src/IslandStudy.tsx");assert.ok(feedback.includes("Revisar o que errei"));assert.ok(feedback.includes("onTargetedReview(result.gaps.map(s=>s.id))"));assert.ok(study.includes("only={guardianReview}"));assert.ok(study.includes('skills.includes("reading"))onReviewPhase?.(guardianFeedback.readingPhase)'));assert.ok(read("src/lib/world-adapters.ts").includes('readingPhase:"island.book"'));});
