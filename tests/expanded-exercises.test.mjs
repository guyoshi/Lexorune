import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {expandedModels,expandedDemo,expandedLessons,expandedTasks,compareExpandedAnswer,activeExpandedLocales} from "../src/lib/expanded-exercises.ts";
test("I-099 proposals cover every authored Island lesson and active Village phase without unknown chunks",()=>{
 for(const locale of activeExpandedLocales){
  const lessons=expandedLessons(locale);
  assert.equal(lessons.filter(x=>x.world===1).length,25);
  assert.equal(lessons.filter(x=>x.world===2).length,locale==="es-ES"?10:9);
  for(const lesson of lessons){
   const tasks=expandedTasks(lesson.id,locale),known=new Set(lesson.chunks.map(c=>c.id));
   assert.ok(tasks.length>0,locale+" "+lesson.id);
   assert.equal(expandedTasks(lesson.id,locale,new Set()).length,0);
   assert.deepEqual(expandedTasks(lesson.id,locale,known),tasks);
   for(const task of tasks){
    assert.ok(task.required.length&&task.required.every(id=>known.has(id)),task.id);
    assert.ok(task.expected.length&&task.examples.length&&task.prompt.pt&&task.prompt.en,task.id);
    assert.equal(task.mode==="blocked",false);
    assert.equal(compareExpandedAnswer(task,task.expected[0]),"correct",task.id);
    if(task.options)assert.ok(task.options.includes(task.expected[0]),task.id);
    if(task.steps)for(const step of task.steps)assert.ok(step.required.every(id=>known.has(id)));
   }
  }
  for(const model of expandedModels){
   const task=expandedDemo(model.id,locale);
   assert.ok(task,locale+" "+model.id);
   assert.equal(task.mode==="blocked",model.id==="shadowing");
  }
 }
 assert.equal(expandedLessons("es-MX").length,0);
 assert.equal(expandedDemo("smart-dictation","es-MX"),null);
});
test("open responses get a neutral comparison, not false negative or mastery",()=>{
 const t={mode:"text",expected:["I don't speak Spanish."],open:true};
 assert.equal(compareExpandedAnswer(t,"I don't speak Spanish"),"correct");
 assert.equal(compareExpandedAnswer(t,"I'm not a Spanish speaker."),"compare");
 assert.equal(compareExpandedAnswer(t,"I speak Spanish"),"compare");
 assert.equal(compareExpandedAnswer(t," "),"unassessed");
 assert.equal(compareExpandedAnswer({...t,open:false},"I speak Spanish"),"incorrect");
 assert.equal(compareExpandedAnswer({mode:"blocked",expected:[]},"anything"),"unassessed");
});
test("all candidates share the same renderer; both world previews remain isolated",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 for(const p of ["src/StudioExpandedExercises.tsx","src/LessonEnrichment.tsx","src/VillagePreview.tsx"])assert.match(read(p),/<ExpandedExercise\b/);
 assert.match(read("src/GreetingRevisionFlow.tsx"),/expandedPreview=\{!!previewClock\}/);
 const ui=read("src/ExpandedExercise.tsx");
 assert.match(ui,/<ExerciseAnswer\b/);assert.match(ui,/<ExerciseChoices\b/);
 assert.match(ui,/LessonFeedback/);assert.match(ui,/reportUnmatched/);
 assert.match(ui,/task\.mode==="blocked"/);
 assert.doesNotMatch(ui,/localStorage|sendRevisionReceipt|supabase/);
});

import {villageGuardianReference,villageResidentId} from "../src/lib/worlds/village/guardian.ts";
import {villageStudyPhases} from "../src/lib/village-study.ts";
import {villageManifestIds,villageManifest,villageAuthoringContext} from "../src/lib/worlds/village/authoring.ts";
import {validateLessonManifest} from "../src/lib/lesson-authoring.ts";
test("Village Guardian has four independent forms, with taught oral prompts and all modalities",()=>{assert.equal(villageResidentId,"dog");for(const v of activeExpandedLocales){const known=new Set(villageStudyPhases(v).flatMap(p=>p.chunks.map(c=>c.id)));for(let f=0;f<4;f++){const tasks=villageGuardianReference(f,v);assert.equal(tasks.length,15);assert.equal(new Set(tasks.map(x=>x.id)).size,15);assert.deepEqual(["speaking","listening","reading","writing"].map(m=>tasks.filter(t=>t.modality===m).length),[6,5,3,1]);for(const x of tasks.filter(x=>x.modality!=="reading"&&!x.id.includes(".recall-")))assert.ok(known.has(x.chunk.id),x.chunk.id);assert.equal(tasks.filter(x=>x.id.includes(".recall-")).length,2);}}});
test("Village authoring covers every phase without claiming release",()=>{assert.equal(villageManifestIds.length,11);for(const id of villageManifestIds){const m=villageManifest(id),r=validateLessonManifest(m,villageAuthoringContext(id));assert.deepEqual(r.errors,[],id);assert.equal(r.readyForReview,false);assert.equal(m.state,"draft");assert.ok(m.variants.every(v=>v.steps.some(s=>s.id.includes(".i099."))));}});
