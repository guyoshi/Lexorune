import test from "node:test";
import assert from "node:assert/strict";
import {gradeActivity,support,normaliseStudyAnswer} from "../src/lib/study/core.ts";
import * as legacy from "../src/lib/early-island.ts";
import {villageActivities,villageStudyPhases} from "../src/lib/village-study.ts";
import {normalCue} from "../src/lib/learning-cues.ts";
test("legacy API and both worlds share identical support, grading and normalisation",()=>{
 assert.equal(legacy.gradeActivity,gradeActivity);assert.equal(legacy.support,support);assert.equal(normalCue,normaliseStudyAnswer);
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
  const a=[...legacy.earlyPhases.flatMap(p=>legacy.makeActivities(p)),...villageStudyPhases(locale).flatMap(p=>villageActivities(p,"practice"))];
  for(const x of a){const answer=x.kind==="recall"?legacy.target(x.chunk,locale):x.chunk.id;const expected=["discover","repeat"].includes(x.kind)?"ungraded":"correct";assert.equal(gradeActivity(x,locale,answer),expected,x.id);}
 }
 assert.equal(normaliseStudyAnswer(" ¿Más despacio, por favor? "),"más despacio por favor");assert.notEqual(normaliseStudyAnswer("sí"),normaliseStudyAnswer("si"));
});
