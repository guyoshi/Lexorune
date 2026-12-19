import test from "node:test";
import assert from "node:assert/strict";
import {assessmentRevision,gradeClosedOral,observation,oralObservation,providerTranscript,summarizeAssessment} from "../supabase/functions/_shared/assessment-evidence.ts";
import {assessLessonAnswer,assessLessonProviderSpeech,gradeLessonSpeech,expectedModality} from "../supabase/functions/_shared/lesson-assessment.ts";
import {guardianAudioObservation} from "../supabase/functions/_shared/guardian-audio.ts";
import {contextualGreetingActivities} from "../src/lib/worlds/island/greeting-activities.ts";
import {target} from "../src/lib/early-island.ts";
import {createRevisionPreview,revisionAssessmentSummary} from "../src/lib/study/revision-player.ts";
import {resumeGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {emptyState,startRun,submit} from "../supabase/functions/_shared/island-revised-learning.ts";
const variants=["en-GB","en-US","es-ES","es-MX"],now="2026-12-13T09:00:00Z";
const audio=text=>({text,duration:1.2,segments:[{no_speech_prob:.02,avg_logprob:-.2,compression_ratio:1.1}]});
test("closed oral intent accepts full authored alternative, rejects known wrong function and does not guess",()=>{
 for(const v of variants){const bank=contextualGreetingActivities(v,"transfer");
  for(const a of bank.filter(a=>a.kind==="repeat")){
   assert.equal(gradeLessonSpeech(a,v,target(a.chunk,v),bank),"correct");
   assert.equal(gradeLessonSpeech(a,v,"say "+target(a.chunk,v),bank),"inconclusive");
   const other=bank.find(x=>x.chunk.id!==a.chunk.id);
   assert.equal(gradeLessonSpeech(a,v,target(other.chunk,v),bank),"incorrect");
   assert.equal(assessLessonProviderSpeech(a,v,audio(target(a.chunk,v)),bank,true).verdict,"correct");
  }
 }
 assert.equal(gradeClosedOral("Good morning, not good morning",["Good morning"]),"inconclusive");
});
test("same ASR quality guard for lesson and Guardian; silence not error or phonetics",()=>{
 const a=contextualGreetingActivities("en-GB","transfer").find(a=>a.kind==="repeat");
 const payload={...audio("Goodbye"),segments:[{no_speech_prob:.99,avg_logprob:-.2,compression_ratio:1.1}]};
 assert.equal(providerTranscript(payload),null);
 assert.equal(assessLessonProviderSpeech(a,"en-GB",payload,[a],true).verdict,"inconclusive");
 assert.equal(guardianAudioObservation(0,7,"en-GB",payload).verdict,"inconclusive");
 assert.equal(guardianAudioObservation(0,7,"en-GB",audio("Water, please")).pronunciation,"not-assessed");
});
test("fallback, recording, and unmatched written form have separate verdicts",()=>{
 const bank=contextualGreetingActivities("es-ES","transfer"),listen=bank.find(a=>a.kind==="listen"),speech=bank.find(a=>a.kind==="repeat"),write=bank.find(a=>a.kind==="recall");
 const fallback=assessLessonAnswer(listen,"es-ES","transfer","read:"+listen.chunk.id,bank,"practice");
 assert.equal(fallback.graded.result,"correct");assert.equal(fallback.assessment.expected,"listening");assert.equal(fallback.assessment.observed,"reading");assert.equal(fallback.assessment.independent,false);
 assert.equal(assessLessonAnswer(speech,"es-ES","transfer","continue",bank,"practice").assessment.verdict,"unassessed");
 assert.equal(assessLessonAnswer(write,"es-ES","transfer","una expresión distinta",bank,"practice").assessment.verdict,"inconclusive");
});
test("strict projection refuses missing, duplicate, foreign, browser, assisted and pronunciation-only evidence",()=>{
 const scope={runId:"r",revision:"rev",locale:"en-GB",mode:"transfer"},required=[{ordinal:0,stepId:"s",modality:"speaking",skill:"bye"}];
 const row={id:"receipt",runId:"r",revision:"rev",locale:"en-GB",ordinal:0,stepId:"s",observation:oralObservation("correct","provider-asr","official",true)};
 assert.equal(summarizeAssessment(scope,required,[row]).officialEligible,true);
 for(const rows of [[],[row,row],[{...row,runId:"foreign"}],[{...row,locale:"en-US"}],[{...row,observation:{...row.observation,source:"browser-asr"}}],[{...row,observation:{...row.observation,independent:false}}],[{...row,observation:{...row.observation,source:"reference-acoustic"}}],[{...row,observation:{...row.observation,verdict:"inconclusive"}}]])assert.equal(summarizeAssessment(scope,required,rows).officialEligible,false);
});
test("preview completion with skipped speech cannot become competence or official approval",async()=>{
 const p=createRevisionPreview("en-GB",()=>Date.parse(now),"contextual"),t=p.transport;
 for(const mode of ["practice","transfer"]){let r=await t.start(mode);while(!r.completed_at){const a=resumeGreetingActivities(r)[r.cursor],answer=a.kind==="discover"?"continue":a.kind==="repeat"?"skip":a.kind==="listen"?"read:"+a.chunk.id:a.kind==="choose"?a.chunk.id:target(a.chunk,"en-GB");r=(await t.submit(r,{id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:a.id},answer)).run;}if(mode==="transfer"){const report=revisionAssessmentSummary(await t.get(r));assert.equal(report.officialEligible,false);assert.equal(report.state,"needs-evidence");assert.ok(report.unassessed>0);}}
});
test("learner practice server only stores scoped evidence metadata, rejects browser transcript",async()=>{
 const s=emptyState(),id="island.greet",v="en-GB",r=await startRun(s,id,v,"practice",new Set(),now);
 const a=resumeGreetingActivities(r)[0],k={id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:a.id};
 const rec=await submit(s,id,r,k,"continue",now);assert.equal(rec.assessment.authority,"practice");assert.equal(rec.assessment.revision,assessmentRevision);assert.equal(rec.assessment.verdict,"unassessed");assert.ok(!("answer" in rec));
 const b=resumeGreetingActivities(r)[r.cursor];await assert.rejects(submit(s,id,r,{id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:b.id},"speech:"+target(b.chunk,v),now),/invalid_attempt/);
});

test("self report and fallback mistakes do not create observed oral or listening errors",()=>{const v="en-GB",bank=contextualGreetingActivities(v,"transfer"),a=bank.find(x=>x.kind==="repeat"),b=bank.find(x=>x.kind==="listen");const r=assessLessonAnswer(a,v,"transfer","speech:unknown",bank,"preview",true);assert.equal(r.observed,"speaking-skipped");assert.equal(r.assessment.verdict,"unassessed");const f=assessLessonAnswer(b,v,"transfer","read:"+b.options.find(x=>x.id!==b.chunk.id).id,bank,"practice");const scope={runId:"r",revision:"rev",locale:v,mode:"transfer"},required=[{ordinal:0,stepId:b.id,modality:"listening",skill:b.chunk.id}],rows=[{id:"rec",runId:"r",revision:"rev",locale:v,ordinal:0,stepId:b.id,observation:f.assessment}];const report=summarizeAssessment(scope,required,rows);assert.equal(report.incorrect,0);assert.equal(report.unassessed,1);});

test("spoken-only normalisation tolerates ASR accent spelling of reviewed shared forms",()=>{
 assert.equal(gradeClosedOral("Água, por favor.",["Agua, por favor."],[],true),"correct");
 assert.equal(gradeClosedOral("Água, por favor.",["Agua, por favor."]),"inconclusive");
 assert.equal(gradeClosedOral("Quero água, por favor.",["Agua, por favor."],[],true),"inconclusive");
});
