import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {standardLessonState} from "../src/lib/standard-lesson-template.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const policy=(kind,mode="practice",extra={})=>standardLessonState({kind,mode,audio:"idle",answer:"",...extra});
test("all ordinary modes use central visibility, listening and recording gates",()=>{
 for(const mode of ["practice","transfer","retention"]){
  const practice=mode==="practice";
  assert.equal(policy("discover",mode).showModel,practice);
  assert.equal(policy("discover",mode).explore,practice);
  assert.equal(policy("repeat",mode).showModel,practice);
  assert.equal(policy("repeat",mode).canSubmit,false);
  assert.equal(policy("repeat",mode,{recordingReady:true}).canSubmit,true);
  assert.equal(policy("repeat",mode,{recordingReady:true,silent:true}).canSubmit,false);
  assert.equal(policy("repeat",mode,{silent:true}).skipSpeech,true);
  assert.equal(policy("listen",mode).choices,false);
  assert.equal(policy("listen",mode,{answer:"hello"}).canSubmit,false);
  assert.equal(policy("listen",mode,{audio:"played",answer:"hello"}).canSubmit,true);
  assert.equal(policy("listen",mode,{audio:"played"}).showModel,false);
  assert.equal(policy("listen",mode,{audio:"fallback"}).textFallback,true);
  assert.equal(policy("listen",mode,{audio:"fallback"}).showModel,true);
  assert.equal(policy("choose",mode,{answer:"hello"}).showModel,false);
  assert.equal(policy("recall",mode,{answer:"  "}).canSubmit,false);
  assert.equal(policy("recall",mode,{answer:"hello",busy:true}).canSubmit,false);
  assert.equal(policy("recall",mode,{answer:"hello",feedback:true}).canSubmit,false);
 }
});
test("shared lesson rendering is wired to live transport and isolated previews",()=>{
 for(const name of ["IslandStudy","GreetingRevisionFlow","LocalStandardLesson","BlockPractice","Practice","CommandPractice","LexicalPractice","WorldKnowledge","LessonNaturalExpression","OralApplication"])assert.match(read("src/"+name+".tsx"),/<StandardLessonTemplate\b/);
 for(const name of ["VillageReferenceLesson","EarlyIslandLab","StudioExerciseLibrary","ExerciseMicroTask"])assert.match(read("src/"+name+".tsx"),/<LocalStandardLesson\b/);
 for(const name of ["Practice","CommandPractice","LexicalPractice","BlockPractice","WorldKnowledge"])assert.doesNotMatch(read("src/"+name+".tsx"),/<(?:ExerciseChoices|ExerciseAnswer|PronunciationPractice|LessonExpression)\b/);
 const local=read("src/LocalStandardLesson.tsx");
 assert.doesNotMatch(local,/supabase|savePhaseSteps|syncDaily|receipt_save/);
 for(const name of ["VillageReferenceLesson","EarlyIslandLab","StudioExerciseLibrary"])assert.doesNotMatch(read("src/"+name+".tsx"),/<(?:LessonExpression|PronunciationPractice|ExerciseChoices|ExerciseAnswer|LessonChunkExamples)\b/);
 const shared=read("src/StandardLessonTemplate.tsx");
 for(const name of ["LessonExpression","LessonChunkExamples","PronunciationPractice","GreetingSpeechCheck","ExerciseChoices","ExerciseAnswer","LessonFeedback"])assert.match(shared,new RegExp("<"+name+"\\b"));
});
