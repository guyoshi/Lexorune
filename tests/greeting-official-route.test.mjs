import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {greetingNaturalVariants,gradeGreetingAnswer,greetingOfficialLocales,isGreetingOfficialLocale} from "../src/lib/worlds/island/greet-next.ts";
import {contextualGreetingActivities,contextualGreetingRevision} from "../src/lib/worlds/island/greeting-activities.ts";
import {greetingLocales,resumeGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {createRevisionPreview,revisionNext,sendRevisionReceipt,emptyNavigation,revisionKnown} from "../src/lib/study/revision-player.ts";
import {phaseBetaBank} from "../supabase/functions/_shared/phase-beta.ts";
import {target} from "../src/lib/early-island.ts";
import {discoveryVisualFor} from "../src/lib/phase-scenes.ts";
import {recordingAttemptReady} from "../src/lib/pronunciation-practice.ts";
const key=(r,a)=>({id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:a.id});
const answer=(a,locale)=>a.kind==="discover"?"continue":a.kind==="repeat"?"skip":a.kind==="listen"?"read:"+a.chunk.id:a.kind==="choose"?a.chunk.id:target(a.chunk,locale);
for(const locale of greetingOfficialLocales)test("new learner: official lesson, multimodal challenge and delayed review "+locale,async()=>{
 const bank=contextualGreetingActivities(locale,"practice"),n=locale.startsWith("es")?6:7;
 assert.equal(bank.length,n*4);
 assert.equal(new Set(bank.map(a=>a.id)).size,bank.length);
 const taught=new Set();
 for(const a of bank){assert.ok(a.id.includes(contextualGreetingRevision));if(a.kind==="discover"){taught.add(a.chunk.id);assert.ok(discoveryVisualFor("island.greet",a.chunk.id));}else assert.ok(taught.has(a.chunk.id));for(const o of a.options)assert.ok(taught.has(o.id));}
 for(const id of taught){const a=bank.filter(x=>x.chunk.id===id);assert.deepEqual(a.map(x=>x.kind).filter(x=>x==="discover"||x==="repeat"||x==="recall"),["discover","repeat","recall"]);assert.equal(a.filter(x=>x.kind==="listen"||x.kind==="choose").length,1);}
 // Official challenge bank: four modalities, ES extra buenas-noches task.
 for(const mode of ["transfer","retention"]){
  const tasks=phaseBetaBank("island.greet",locale,mode);
  assert.deepEqual([...new Set(tasks.map(t=>t.modality))].sort(),["listening","reading","speaking","writing"],mode);
  assert.equal(tasks.filter(t=>t.activity.chunk.id==="greet-night").length,locale.startsWith("es")?2:1,mode);
 }
 const p=createRevisionPreview(locale,()=>Date.parse("2026-12-19T09:00:00Z")),t=p.transport;
 let run=await t.start("practice");
 assert.equal(run.content_revision,contextualGreetingRevision);
 const first=resumeGreetingActivities(run)[0],k=key(run,first);
 run=(await sendRevisionReceipt(t,run,k,"continue")).run;
 assert.deepEqual(await t.start("practice"),run);
 assert.equal((await t.recover(run,k)).receipt.id,k.id);
 async function finish(r,fail=false){while(!r.completed_at){const a=resumeGreetingActivities(r)[r.cursor];const value=fail&&r.cursor===0?"not a greeting":answer(a,locale);r=(await sendRevisionReceipt(t,r,key(r,a),value)).run;}return r;}
 run=await finish(run);assert.equal(revisionKnown(await t.get(run)).length,n);
 assert.equal(revisionNext(await t.status(),emptyNavigation,p.now()),"oral");
 assert.equal(revisionNext(await t.status(),{oral:true,create:false},p.now()),"create");
 assert.equal(revisionNext(await t.status(),{oral:true,create:true},p.now()),"challenge");
 run=await finish(await t.start("transfer"),true);assert.equal(run.passed,false);assert.equal((await t.status()).revision_evidence,null);
 run=await finish(await t.start("transfer"));assert.equal(run.passed,true);
 await assert.rejects(t.start("retention"),/not due/);assert.equal(revisionNext(await t.status(),{oral:true,create:true},p.now()),"waiting");
 p.simulateDay();assert.equal(revisionNext(await t.status(),{oral:true,create:true},p.now()),"retention");
 run=await finish(await t.start("retention"));assert.equal(run.passed,true);assert.equal(revisionNext(await t.status(),{oral:true,create:true},p.now()),"complete");
 const recall=contextualGreetingActivities(locale,"transfer"),get=id=>recall.find(x=>x.chunk.id===id);
 if(locale.startsWith("es")){assert.equal(gradeGreetingAnswer({...get("morning"),kind:"recall"},locale,"Buenos dias").feedback_note,"spelling");assert.equal(gradeGreetingAnswer({...get("bye"),kind:"recall"},locale,"Adios").result,"correct");assert.equal(gradeGreetingAnswer({...get("bye"),kind:"recall"},locale,"adeus").result,"incorrect");assert.equal(gradeGreetingAnswer({...get("bye"),kind:"recall"},locale,"Hasta luego").result,"correct");}
 else{assert.equal(gradeGreetingAnswer({...get("bye"),kind:"recall"},locale,"See you!").result,"correct");assert.equal(gradeGreetingAnswer({...get("hello"),kind:"recall"},locale,"Hi!").result,"correct");assert.equal(gradeGreetingAnswer({...get("greet-evening"),kind:"recall"},locale,"Good night").result,"incorrect");}
});
test("ES-MX is not activated by drag: frozen in client routing, server bank and migration",()=>{
 assert.equal(isGreetingOfficialLocale("es-MX"),false);
 assert.throws(()=>phaseBetaBank("island.greet","es-MX","transfer"),/locale_frozen/);
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 assert.match(read("src/lib/world-adapter-views.tsx"),/isGreetingOfficialLocale/);
 assert.match(read("supabase/functions/island-revised-learning/index.ts"),/locale_frozen/);
 const migration=read("supabase/migrations/20261219120000_greeting_official_route.sql");
 assert.match(migration,/official revised greeting route only/);
 assert.match(migration,/p_phase='island\.greet' and p_locale='es-MX'/);
 assert.doesNotMatch(migration,/delete from|drop table/i);
 // Retired revisions fail closed instead of remapping receipts.
 for(const revision of ["legacy-0.1.0","greet-core-candidate-1","greet-reference-preview-2"])
  assert.throws(()=>resumeGreetingActivities({target_locale:"en-GB",route_version:"0.1.0",phase_id:"island.greet",content_revision:revision,mode:"practice",cursor:0,total:1,activity_order:null}),/unknown content revision/);
});
test("legacy learner keeps evidence: history mapping and approvals preserved",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 assert.match(read("src/lib/lesson-history.ts"),/mapLegacyGreetingChunk/);
 assert.match(read("src/IslandRevisedLessons.tsx"),/locale_phase_approvals/);
 assert.deepEqual(greetingNaturalVariants("en-GB","hello"),["Hi!"]);
 assert.deepEqual(greetingNaturalVariants("es-MX","bye"),["¡Hasta luego!"]);
});
test("mic gate, no video dependency and session-only preview",()=>{
 assert.equal(recordingAttemptReady("idle",false,0,"unknown"),false);assert.equal(recordingAttemptReady("ready",true,200,"usable"),false);assert.equal(recordingAttemptReady("ready",true,1000,"quiet"),false);assert.equal(recordingAttemptReady("ready",true,1000,"usable"),true);
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 assert.match(read("src/StandardLessonTemplate.tsx"),/disabled=\{!view.canSubmit\}/);assert.match(read("src/lib/standard-lesson-template.ts"),/kind==="repeat"\?recordingReady&&!silent/);
 assert.match(read("src/ReferenceLessonFlow.tsx"),/recordingReady=\{oralRecorded\}/);
 assert.match(read("src/StudioReferenceLesson.tsx"),/previewNavigation=\{navigation\}/);
 assert.match(read("src/LessonDiscoveryMedia.tsx"),/onUnavailable=\{asset=>setFailed\(asset\?\?"native:"\+example.chunk\)\}/);
});
