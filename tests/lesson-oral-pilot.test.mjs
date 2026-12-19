import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {lessonPilotTask,gradeLessonPilot,lessonPilotLimits} from "../supabase/functions/_shared/lesson-oral-pilot.ts";
import {contextualGreetingActivities} from "../src/lib/worlds/island/greeting-activities.ts";
import {sharedSpokenLanguage} from "../supabase/functions/_shared/assessment-evidence.ts";
import {target} from "../src/lib/early-island.ts";
const payload=(text,language)=>({text,language,duration:1.5,segments:[{avg_logprob:-.1,no_speech_prob:.02,compression_ratio:1.1}]});
test("pilot only accepts actual independent oral tasks; all four variants and both stages",()=>{
 for(const v of ["en-GB","en-US","es-ES","es-MX"])for(const mode of ["transfer","retention"]){
  const bank=contextualGreetingActivities(v,mode);
  for(const a of bank){const t=lessonPilotTask(v,mode,a.id);if(a.kind!=="repeat"){assert.equal(t,null);continue;}assert.ok(t);const lang=v.startsWith("es")?"spanish":"english";
   assert.equal(gradeLessonPilot(t,payload(target(a.chunk,v),lang),500).verdict,"correct");
   assert.equal(gradeLessonPilot(t,payload(target(a.chunk,v),"portuguese"),500).verdict,sharedSpokenLanguage(target(a.chunk,v),v,"portuguese")?"correct":"inconclusive");
   assert.equal(gradeLessonPilot(t,payload(target(bank.find(b=>b.chunk.id!==a.chunk.id).chunk,v),lang),500).verdict,"inconclusive");
   assert.equal(gradeLessonPilot(t,payload(target(a.chunk,v),lang),500).official,false);
  }
 }
 assert.equal(lessonPilotTask("en-GB","practice","fake"),null);
 assert.deepEqual(lessonPilotLimits,{daily:12,lifetime:100});
});
test("server pilot has opt-in, free account, owner, bounded body, reservation, no official write",()=>{
 const s=readFileSync(new URL("../supabase/functions/lesson-oral-pilot/index.ts",import.meta.url),"utf8");
 for(const key of ["LEXORUNE_LESSON_ORAL_PILOT_ENABLED","LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED","LEXORUNE_AUDIO_ADMIN_ID","reserve_lesson_oral_pilot","betaNearSilence","quotaRetrySeconds"])assert.ok(s.includes(key),key);
 assert.doesNotMatch(s,/locale_phase_approvals|guardian_assessment_receipts|guardian_commit|upload.set\("prompt"|upload.set\("language"/);
 assert.match(s,/recogniseSpeech\(\{audio,locale:task.variant/);assert.equal((s.match(/api.groq.com/g)||[]).length,0);
 const shared=readFileSync(new URL("../supabase/functions/_shared/speech-recognition.ts",import.meta.url),"utf8");assert.equal((shared.match(/api.groq.com\/openai\/v1\/audio\/transcriptions/g)||[]).length,1);
});
