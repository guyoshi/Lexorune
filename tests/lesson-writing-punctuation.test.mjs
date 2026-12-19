import test from "node:test";
import assert from "node:assert/strict";
import {normaliseStudyAnswer,gradeActivity} from "../src/lib/study/core.ts";
import {gradeCompactGreeting} from "../src/lib/worlds/island/greet-next.ts";
import {referenceActivities,islandReferenceLessons} from "../src/lib/worlds/island/reference-lessons.ts";
import {contextualGreetingActivities} from "../src/lib/worlds/island/greeting-activities.ts";
import {assessLessonAnswer} from "../supabase/functions/_shared/lesson-assessment.ts";
test("punctuation and spacing never invalidate an otherwise identical authored lesson response",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
  const bank=[...contextualGreetingActivities(locale,"practice"),...islandReferenceLessons.flatMap(l=>referenceActivities(l.id,locale,"practice"))];
  for(const a of bank.filter(a=>a.kind==="recall")){
   for(const form of locale.startsWith("es")?a.chunk.aliasesEs:a.chunk.aliasesEn){
    const unpunctuated=form.replace(/[,;:](?=\p{L})/gu," ").replace(/[.!?¡¿,;:]/g,"");
    assert.equal(gradeActivity(a,locale,unpunctuated),"correct",a.id+" "+form);
    assert.equal(assessLessonAnswer(a,locale,"practice",unpunctuated,bank,"practice").assessment.verdict,"correct",a.id+" "+form);
   }
  }
 }
 assert.equal(normaliseStudyAnswer("Un momento，por favor。"),normaliseStudyAnswer("Un momento, por favor."));
 assert.equal(normaliseStudyAnswer("Un momento,por favor"),normaliseStudyAnswer("Un momento por favor"));
 assert.notEqual(normaliseStudyAnswer("No quiero"),normaliseStudyAnswer("Quiero"));
 assert.notEqual(normaliseStudyAnswer("año"),normaliseStudyAnswer("ano"));
});
test("reported courtesy lesson accepts omitted punctuation and grades um/un as spelling, not a clean answer",()=>{
 for(const locale of ["es-ES","es-MX"]){
  const bank=referenceActivities("island.courtesy.2",locale,"practice");
  const a=bank.find(x=>x.kind==="recall"&&x.chunk.id==="island-ref-moment");
  assert.ok(a);
  for(const raw of ["Un momento por favor","Un momento, por favor.","UN MOMENTO POR FAVOR"]){
   const r=assessLessonAnswer(a,locale,"practice",raw,bank,"practice");
   assert.equal(r.graded.result,"correct");assert.equal(r.assessment.orthography,"clean");
  }
  const r=assessLessonAnswer(a,locale,"practice","Um momento por favor",bank,"practice");
  assert.equal(r.graded.result,"correct");assert.equal(r.graded.feedback_note,"spelling");assert.equal(r.graded.corrected_form,"Un momento, por favor.");assert.equal(r.assessment.orthography,"note");
  for(const raw of ["Una momento por favor","No quiero esperar","Um momento","Um instante por favor","Um momento um favor"])assert.equal(gradeCompactGreeting(a,locale,raw).result,"incorrect");
 }
});
