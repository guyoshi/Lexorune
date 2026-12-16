import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {villageStudyPhases} from "../src/lib/village-study.ts";
import {forestStudyPhases} from "../src/lib/forest-study.ts";
import {isSchedulableItemId,planLessonReview} from "../src/lib/review.ts";
test("lesson-history review catalogue admits every Village and Forest chunk (ADR-0022)",()=>{
 const src=readFileSync(new URL("../src/lib/lesson-history.ts",import.meta.url),"utf8");
 assert.match(src,/villageStudyPhases\(variant\)[\s\S]{0,200}forestStudyPhases\(variant\)/);
});
test("every taught chunk in worlds 2 and 3 is schedulable and enters the review plan",()=>{
 for(const l of ["en-GB","en-US","es-ES","es-MX"]){
  const ids=[...villageStudyPhases(l),...forestStudyPhases(l)].flatMap(p=>p.chunks.map(c=>c.id));
  assert.ok(ids.length>150);assert.ok(ids.every(isSchedulableItemId),l);
  const plan=planLessonReview(ids,[],new Date("2026-12-16T10:00:00Z"),15,[]);
  assert.ok(plan.length>0&&plan.every(x=>ids.includes(x.item_id)));
 }
});
