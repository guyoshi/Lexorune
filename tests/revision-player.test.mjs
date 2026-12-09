import test from "node:test";
import assert from "node:assert/strict";
import {createRevisionPreview,revisionNext,sendRevisionReceipt,revisionKnown,revisionObservations,createRevisionTransport,revisionApplications,emptyNavigation} from "../src/lib/study/revision-player.ts";
import {greetingLocales,resumeGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {target} from "../src/lib/early-island.ts";
const key=(r,a)=>({id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:a.id});
for(const locale of greetingLocales)test("complete revision flow "+locale,async()=>{
 const p=createRevisionPreview(locale,()=>Date.parse("2026-12-09T12:00:00Z")),t=p.transport;
 let s=await t.status();assert.equal(revisionNext(s,emptyNavigation,p.now()),"lesson");
 await assert.rejects(t.start("transfer"),/practice required/);
 let run=await t.start("practice");
 const answer=(a)=>["discover","repeat"].includes(a.kind)?"continue":a.kind==="listen"||a.kind==="choose"?a.chunk.id:target(a.chunk,locale);
 while(!run.completed_at){const a=resumeGreetingActivities(run)[run.cursor],k=key(run,a),old=run;const r=await sendRevisionReceipt(t,run,k,answer(a));run=r.run;
  assert.equal((await t.recover(old,k)).receipt.id,k.id);
  await assert.rejects(t.submit(old,k,answer(a)),/duplicate|stale/);
 }
 const detail=await t.get(run),known=revisionKnown(detail);assert.equal(known.length,locale.startsWith("es")?6:7);
 assert.equal(revisionObservations(detail).length,known.length*2);
 assert.ok(revisionObservations(detail).every(x=>["writing","recognition"].includes(x.modality)));
 s=await t.status();assert.equal(revisionNext(s,emptyNavigation,p.now()),"oral");
 assert.equal(revisionNext(s,{oral:true,create:false},p.now()),"create");
 assert.equal(revisionNext(s,{oral:true,create:true},p.now()),"challenge");
 assert.ok(revisionApplications(locale).create.every(x=>known.some(c=>c.id===x.chunk.id)));
 for(const mode of ["transfer","retention"]){
  if(mode==="retention"){await assert.rejects(t.start(mode),/not due/);p.simulateDay();assert.equal(revisionNext(await t.status(),{oral:true,create:true},p.now()),"retention");}
  run=await t.start(mode);
  while(!run.completed_at){const a=resumeGreetingActivities(run)[run.cursor];run=(await sendRevisionReceipt(t,run,key(run,a),answer(a))).run;}
  assert.equal(run.passed,true);
  assert.equal(revisionNext(await t.status(),{oral:true,create:true},p.now()),mode==="transfer"?"waiting":"complete");
 }
});
test("lost response is recovered with same UUID without a second write",async()=>{
 const p=createRevisionPreview("en-GB"),t=p.transport,run=await t.start("practice"),a=resumeGreetingActivities(run)[0],k=key(run,a);
 let writes=0;const interrupted={...t,submit:async(...args)=>{writes++;await t.submit(...args);throw Error("lost response");}};
 const result=await sendRevisionReceipt(interrupted,run,k,"continue");assert.equal(result.run.cursor,1);assert.equal(writes,1);
 const retry=await sendRevisionReceipt(interrupted,run,k,"continue",true);assert.equal(retry.receipt.id,k.id);assert.equal(writes,1);
});
test("real transport uses scoped status and rejects mismatched payloads",async()=>{
 const p=createRevisionPreview("en-GB"),run=await p.transport.start("practice"),calls=[];
 const rpc=async(name,args)=>{calls.push({name,args});return {data:name==="lexorune_greeting_status_v1"?{enabled:true,runs:[run],revision_evidence:null}:{...run,target_locale:"es-ES"},error:null};};
 const t=createRevisionTransport(rpc,"adventure-a","en-GB");assert.equal((await t.status()).runs[0].id,run.id);
 assert.deepEqual(calls[0].args,{p_adventure_id:"adventure-a",p_target_locale:"en-GB",p_contract:"greeting-revision-v1"});
 await assert.rejects(t.start("practice"),/invalid revision run/);
});
