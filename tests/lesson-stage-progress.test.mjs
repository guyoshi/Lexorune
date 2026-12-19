import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {lessonSteps,lessonStepState} from "../src/lib/phase-steps.ts";
import {officialStageAction} from "../src/lib/study/official-stage-action.ts";
const state=(current,finished=[])=>lessonStepState(lessonSteps,current,finished).map(p=>p.state);
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("three lesson steps, current name only, stable positions and completion",()=>{
 assert.deepEqual(state("lesson"),["current","pending","pending"]);
 assert.deepEqual(state("oral",["lesson"]),["done","current","pending"]);
 assert.deepEqual(state("create",["lesson","oral"]),["done","done","current"]);
 assert.deepEqual(state(null,lessonSteps),["done","done","done"]);
 for(const step of ["challenge","retention","map"])assert.deepEqual(state(step,lessonSteps),[]);
 assert.deepEqual(lessonStepState(["lesson","challenge","retention"],"lesson",[]),[{step:"lesson",state:"current"}]);
});
test("official challenge stays locked until all lessons finish; preserve existing attempts and approval",()=>{
 const progress={approval:null,legacyPracticed:false,openTransfer:false,openRetention:false};
 assert.equal(officialStageAction(false,progress),null);
 assert.equal(officialStageAction(true,progress),"challenge");
 assert.equal(officialStageAction(true,null),null);
 assert.equal(officialStageAction(false,{...progress,openTransfer:true}),"resume");
 assert.equal(officialStageAction(false,{...progress,approval:{transfer_at:new Date().toISOString(),retained_at:null}}),"passed");
});
test("phase list exposes actual total, all objectives and a persistent challenge card",()=>{
 const s=read("src/IslandRevisedLessons.tsx"),c=read("src/StageFlow.tsx");
 assert.match(s,/lessons\.every\(x=>fullyDone\(x\.id\)\)/);
 assert.match(s,/PhaseLessonCount total=\{lessons\.length\}/);
 assert.match(s,/lessons\.map\(\(lesson,index\)/);
 assert.match(s,/support\(ref\.objective,locale\)/);
 assert.match(s,/<PhaseChallengeCard[^>]+locked=\{!action\}/);
 assert.match(c,/disabled=\{locked\|\|passed\}/);
 assert.match(c,/aria-current=\{state==="current"\?"step"/);
 assert.doesNotMatch(read("src/styles.css"),/phase-checklist li:not\(\.is-current\)\s*\{\s*display\s*:\s*none/);
 assert.match(read("src/stage-flow.css"),/prefers-reduced-motion:reduce/);
});


test("lesson cards distinguish completed and locked states",()=>{assert.match(read("src/IslandRevisedLessons.tsx"),/done\?" lesson-entry-done":locked\?" lesson-entry-locked"/);assert.match(read("src/stage-flow.css"),/\.lesson-entry-card\.lesson-entry-done\{background:color-mix/);assert.match(read("src/stage-flow.css"),/\.lesson-entry-card\.lesson-entry-locked\{background:color-mix/);});
test("24h review due is the highlighted turquoise action on top, continue secondary below",()=>{
 const c=read("src/StageFlow.tsx"),css=read("src/stage-flow.css");
 const due=c.slice(c.indexOf('data-state="review-due"'));
 assert.ok(due.indexOf("phase-review-action")<due.indexOf("Continuar aventura"),"review button renders before continue");
 assert.match(due,/className="secondary" onClick=\{onContinue\}/);
 assert.match(css,/\.phase-review-action\{background:var\(--review\);color:#fff\}/);
 // No review due: original order/highlight unchanged.
 assert.match(c,/passed\?<><p className="phase-challenge-note">\{l\("Fase aprovada!"/);
 assert.match(read("src/IslandRevisedLessons.tsx"),/reviewDue=\{action==="review"\}/);
 assert.match(read("src/IslandStudy.tsx"),/reviewDue=\{!!approval&&due\}/);
 assert.doesNotMatch(read("src/IslandRevisedLessons.tsx"),/action==="review"&&<button className="secondary"/);
});
