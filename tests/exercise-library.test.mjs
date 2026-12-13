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
 for(const name of ["IslandReferenceCreation","IslandReferenceDialogue","GreetingSpeechCheck","PronunciationPractice","LessonExpression"])assert.ok(src.includes("<"+name));
 assert.doesNotMatch(src,/supabase|syncDaily|savePhaseSteps|adventure=/);
 assert.match(readFileSync(new URL("../src/Studio.tsx",import.meta.url),"utf8"),/section==="exercises"&&<StudioExerciseLibrary/);
});
