import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {exerciseTemplates,exerciseVariants,exerciseReviewKey,parseExerciseReviews,filterExerciseTemplates} from "../src/lib/exercise-library.ts";
import {dialogueChunk,dialogueTurns,taughtDialogueIds} from "../src/lib/worlds/island/reference-dialogues.ts";
import {compositionFor,checkComposition} from "../src/lib/worlds/island/reference-compositions.ts";
import {target} from "../src/lib/early-island.ts";
test("templates are unique, versioned and use authored references in every variety",()=>{
 assert.equal(new Set(exerciseTemplates.map(t=>t.id)).size,exerciseTemplates.length);
 for(const t of exerciseTemplates)for(const v of exerciseVariants){
  assert.ok(t.version>0&&t.title.pt&&t.title.en&&t.rubric.pt&&t.rubric.en);
  if(t.chunk)assert.ok(taughtDialogueIds(t.lessonId,v).has(dialogueChunk(t.chunk,v).id));
  if(t.demo==="dialogue")assert.ok(dialogueTurns(t.lessonId).length>0);
  if(t.demo==="composition")assert.ok(compositionFor(t.lessonId));
 }
});
test("review drafts are scoped by version, target and interface",()=>{
 const t=exerciseTemplates[0],k=exerciseReviewKey(t,"en-GB","pt-BR");
 assert.notEqual(k,exerciseReviewKey(t,"en-US","pt-BR"));
 assert.notEqual(k,exerciseReviewKey(t,"en-GB","en-GB"));
 assert.deepEqual(parseExerciseReviews(JSON.stringify({[k]:"approved","unknown":"approved",[exerciseReviewKey(t,"es-MX","en-GB")]:"fake"})),{[k]:"approved"});
 assert.deepEqual(parseExerciseReviews("invalid"),{});
 assert.ok(filterExerciseTemplates("speaking").every(t=>t.modalities.includes("speaking")));
});
test("creation greeting baseline checks two ordered utterances, not an unrestricted judge",()=>{
 for(const v of exerciseVariants){
  const morning=target(dialogueChunk("morning",v),v),bye=target(dialogueChunk("bye",v),v);
  assert.equal(checkComposition("island.greet",v,[morning,bye]),true);
  assert.equal(checkComposition("island.greet",v,[bye,morning]),false);
  assert.equal(checkComposition("island.greet",v,[morning+" "+bye]),false);
 }
});
test("Studio mounts shared components without an adventure or learner write",()=>{
 const src=readFileSync(new URL("../src/StudioExerciseLibrary.tsx",import.meta.url),"utf8");
 for(const name of ["ReferenceCreation","ReferenceDialogue","LocalStandardLesson","ExerciseMicroTask","RetellExercise"])assert.ok(src.includes("<"+name));
 assert.doesNotMatch(src,/supabase|syncDaily|savePhaseSteps|adventure=/);
 assert.match(src,/exercise_review_save/);
 assert.match(readFileSync(new URL("../src/Studio.tsx",import.meta.url),"utf8"),/section==="exercises"&&<StudioExerciseLibrary/);
});

test("central approval is scoped to model version, not learner or device",()=>{
 const src=readFileSync(new URL("../supabase/functions/studio/index.ts",import.meta.url),"utf8");
 const sql=readFileSync(new URL("../supabase/migrations/20261213014233_studio_exercise_reviews.sql",import.meta.url),"utf8");
 assert.ok(src.indexOf("user.data.user.id!==uid")<src.indexOf('b.action==="exercise_review_save"'));
 for(const t of exerciseTemplates)assert.ok(src.includes(JSON.stringify([t.id,t.version])));
 assert.match(sql,/primary key\(admin_id,template_id,template_version\)/);
 assert.match(sql,/enable row level security/);
 assert.match(sql,/revoke all on public.studio_exercise_reviews from public, anon, authenticated/);
});

import {exerciseComponentBindings} from "../src/lib/exercise-library.ts";
test("oral-recall is bound to the shared SpeechRecallCheck component",()=>{
 assert.equal(exerciseComponentBindings["oral-recall"],"SpeechRecallCheck");
 assert.ok(exerciseTemplates.some(t=>t.id==="oral-recall"));
 for(const file of ["../src/StandardLessonTemplate.tsx","../src/ExpandedExercise.tsx","../src/ReferenceDialogue.tsx","../src/IslandCheckpointPreview.tsx"]){
  const src=readFileSync(new URL(file,import.meta.url),"utf8");
  assert.match(src,/import \{SpeechRecallCheck\} from "\.\/SpeechRecallCheck"/,file);
  assert.match(src,/<SpeechRecallCheck/,file);
 }
});

test("each approved model has a single named shared owner and the Studio exposes its reference lesson",()=>{
 assert.deepEqual(Object.keys(exerciseComponentBindings).sort(),exerciseTemplates.map(t=>t.id).sort());
 for(const component of new Set(Object.values(exerciseComponentBindings))){
  assert.match(readFileSync(new URL("../src/"+component+".tsx",import.meta.url),"utf8"),new RegExp("export function "+component+"\\b"));
 }
 const studio=readFileSync(new URL("../src/StudioExerciseLibrary.tsx",import.meta.url),"utf8");
 assert.match(studio,/data-exercise-renderer=\{exerciseComponentBindings\[template.id\]\}/);
 assert.match(studio,/exerciseUsesStandardFrame\(template.id\)\?" mobile-lesson lesson-fit"/);
 assert.match(studio,/onReference\(template.lessonId,variant\)/);
 assert.match(studio,/<ExerciseMicroTask [^\n]*lessonId=\{template.lessonId\}/);
 const navigation=readFileSync(new URL("../src/Studio.tsx",import.meta.url),"utf8");
 assert.match(navigation,/setLessonPreview\(id\);setSanctuaryLocale\(variant\);go\("greetings"\)/);
 assert.match(readFileSync(new URL("../src/LocalStandardLesson.tsx",import.meta.url),"utf8"),/correct=spokenMatch\(text,aliases\)/);
});
