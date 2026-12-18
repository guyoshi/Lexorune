import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {compactGreetingPreviewRevision,compactGreetingActivities,greetingActivities,greetingNaturalVariants,gradeCompactGreeting,greetingContentRevision,greetingReleaseEnabled} from "../src/lib/worlds/island/greet-next.ts";
import {greetingLocales,resumeGreetingActivities,resolveGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {createRevisionPreview,parseRevisionRun,revisionNext,sendRevisionReceipt,emptyNavigation,revisionKnown} from "../src/lib/study/revision-player.ts";
import {target} from "../src/lib/early-island.ts";
import {greetingVisualFor} from "../src/lib/greeting-visuals.ts";
import {recordingAttemptReady} from "../src/lib/pronunciation-practice.ts";
const key=(r,a)=>({id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:a.id});
const answer=(a,locale)=>a.kind==="discover"?"continue":a.kind==="repeat"?"skip":a.kind==="listen"||a.kind==="choose"?a.chunk.id:target(a.chunk,locale);
for(const locale of greetingLocales)test("compact reference: exact coverage, resume, failed challenge and delayed review "+locale,async()=>{
 const old=greetingActivities(locale,"practice"),bank=compactGreetingActivities(locale,"practice"),n=locale.startsWith("es")?6:7;
 assert.equal(old.length,n*5);assert.equal(bank.length,n*4);assert.equal(greetingReleaseEnabled,false);
 assert.equal(new Set(bank.map(a=>a.id)).size,bank.length);
 const taught=new Set();
 for(const a of bank){assert.ok(a.id.includes(compactGreetingPreviewRevision));if(a.kind==="discover"){taught.add(a.chunk.id);assert.ok(greetingVisualFor("island.greet",a.chunk.id));}else assert.ok(taught.has(a.chunk.id));for(const o of a.options)assert.ok(taught.has(o.id));}
 for(const id of taught){const a=bank.filter(x=>x.chunk.id===id);assert.deepEqual(a.map(x=>x.kind).filter(x=>x==="discover"||x==="repeat"||x==="recall"),["discover","repeat","recall"]);assert.equal(a.filter(x=>x.kind==="listen"||x.kind==="choose").length,1);}
 assert.ok(bank.some(a=>a.kind==="listen"));assert.ok(bank.some(a=>a.kind==="choose"));
 assert.throws(()=>resolveGreetingActivities(locale,compactGreetingPreviewRevision,"practice"),/unknown content/);
 const p=createRevisionPreview(locale,()=>Date.parse("2026-12-10T09:00:00Z"),true),t=p.transport;
 let run=await t.start("practice");assert.throws(()=>parseRevisionRun(run,locale),/invalid revision run/);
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
 const recall=compactGreetingActivities(locale,"transfer"),get=id=>recall.find(x=>x.chunk.id===id);
 if(locale.startsWith("es")){assert.equal(gradeCompactGreeting(get("morning"),locale,"Buenos dias").feedback_note,"spelling");assert.equal(gradeCompactGreeting(get("bye"),locale,"Adios").result,"correct");assert.equal(gradeCompactGreeting(get("bye"),locale,"adeus").result,"incorrect");assert.equal(gradeCompactGreeting(get("bye"),locale,"Hasta luego").result,"correct");}
 else{assert.equal(gradeCompactGreeting(get("bye"),locale,"See you!").result,"correct");assert.equal(gradeCompactGreeting(get("hello"),locale,"Hi!").result,"correct");assert.equal(gradeCompactGreeting(get("greet-evening"),locale,"Good night").result,"incorrect");}
});
test("mic gate, no video dependency and session-only preview",()=>{
 assert.equal(recordingAttemptReady("idle",false,0,"unknown"),false);assert.equal(recordingAttemptReady("ready",true,200,"usable"),false);assert.equal(recordingAttemptReady("ready",true,1000,"quiet"),false);assert.equal(recordingAttemptReady("ready",true,1000,"usable"),true);
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 assert.match(read("src/StandardLessonTemplate.tsx"),/disabled=\{!view.canSubmit\}/);assert.match(read("src/lib/standard-lesson-template.ts"),/kind==="repeat"\?recordingReady&&!silent/);
 assert.match(read("src/GreetingRevisionFlow.tsx"),/recordingReady=\{oralRecorded\}/);
 assert.match(read("src/StudioGreetingRevision.tsx"),/previewNavigation=\{navigation\}/);
 assert.match(read("src/StudioGreetingRevision.tsx"),/createRevisionPreview\(variant,\(\)=>Date.now\(\),"contextual"\)/);
 assert.match(read("src/LessonDiscoveryMedia.tsx"),/onUnavailable=\{asset=>setFailed\(asset\?\?"native:"\+example.chunk\)\}/);
 assert.deepEqual(greetingNaturalVariants("en-GB","hello"),["Hi!"]);assert.deepEqual(greetingNaturalVariants("es-MX","bye"),["¡Hasta luego!"]);
});
