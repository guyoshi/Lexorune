import test from "node:test";
import assert from "node:assert/strict";
import {microTask} from "../src/lib/exercise-micro-tasks.ts";
import {exerciseTemplates,exerciseVariants,parseCentralExerciseReviews,centralExerciseKey} from "../src/lib/exercise-library.ts";
import {gradeActivity} from "../src/lib/study/core.ts";
import {taughtDialogueIds} from "../src/lib/worlds/island/reference-dialogues.ts";
for(const v of exerciseVariants)test("micro-task examples and taught prerequisites "+v,()=>{
 for(const t of exerciseTemplates.filter(x=>x.demo==="micro")){
  const x=microTask(t.id,v);
  assert.ok(x.prompt.pt&&x.prompt.en&&x.help.pt&&x.help.en);
  if(x.kind==="route"){assert.equal(x.audio.length,x.route.length);assert.equal(x.route.length,2);}
  if(x.activity&&t.id!=="chunk-transformation"){const known=taughtDialogueIds(t.lessonId,v);assert.ok(known.has(x.activity.chunk.id));for(const o of x.activity.options)assert.ok(known.has(o.id));}
 }
 const x=microTask("chunk-transformation",v).activity;
 assert.equal(gradeActivity(x,v,v.startsWith("es")?"Necesito un mapa":"I need a map"),"correct");
 assert.equal(gradeActivity(x,v,v.startsWith("es")?"Necesito agua":"I need water"),"incorrect");
});
test("parse central decisions without promoting stale or fabricated versions",()=>{
 const t=exerciseTemplates[0],r={template_id:t.id,template_version:t.version,status:"approved",reviewed_variant:"en-GB",reviewed_interface:"pt-BR",updated_at:"2026-12-13"};
 assert.deepEqual(parseCentralExerciseReviews([r,{...r,template_version:999},{...r,template_id:"unknown"}]),{[centralExerciseKey(t.id,t.version)]:r});
 assert.throws(()=>parseCentralExerciseReviews({}));
});
