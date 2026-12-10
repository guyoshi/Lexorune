import test from "node:test";import assert from "node:assert/strict";
import {createRevisionPreview,availableRevisionReplays,revisionNext,emptyNavigation,sendRevisionReceipt} from "../src/lib/study/revision-player.ts";
import {resumeGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {target} from "../src/lib/early-island.ts";
const clock=()=>Date.parse("2026-12-10T09:00:00Z");
const done={oral:true,create:true};
const key=(r,a)=>({id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:a.id});
async function complete(t,mode,locale){let r=await t.start(mode);while(!r.completed_at){const a=resumeGreetingActivities(r)[r.cursor],value=a.kind==="discover"?"continue":a.kind==="repeat"?"skip":a.kind==="listen"||a.kind==="choose"?a.chunk.id:target(a.chunk,locale);r=(await sendRevisionReceipt(t,r,key(r,a),value)).run;}return r;}
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("completed stage replay preserves guided cursor and 24h evidence "+locale,async()=>{
 const p=createRevisionPreview(locale,clock,"contextual"),t=p.transport;
 assert.deepEqual(availableRevisionReplays(await t.status(),emptyNavigation),[]);
 await complete(t,"practice",locale);assert.deepEqual(availableRevisionReplays(await t.status(),emptyNavigation),["lesson"]);assert.equal(revisionNext(await t.status(),emptyNavigation,p.now()),"oral");
 assert.equal(revisionNext(await t.status(),{oral:true,create:false,creationIndex:1},p.now()),"create");
 await complete(t,"transfer",locale);const before=await t.status();assert.equal(revisionNext(before,done,p.now()),"waiting");assert.deepEqual(availableRevisionReplays(before,done),["lesson","oral","create","challenge"]);
 const replay=createRevisionPreview(locale,clock,"contextual","transfer");await complete(replay.transport,"transfer",locale);assert.equal((await replay.transport.status()).revision_evidence,null);assert.deepEqual(await t.status(),before);await assert.rejects(replay.transport.start("retention"),/wrong replay mode/);await assert.rejects(t.start("retention"),/not due/);
 p.simulateDay();assert.equal(revisionNext(await t.status(),done,p.now()),"retention");await complete(t,"retention",locale);assert.deepEqual(availableRevisionReplays(await t.status(),done),["lesson","oral","create","challenge","retention"]);
});
test("remedial practice run resumes rather than hiding behind prior completed lesson",async()=>{const p=createRevisionPreview("es-ES",clock,"contextual"),t=p.transport;await complete(t,"practice","es-ES");await t.start("practice");assert.equal(revisionNext(await t.status(),done,p.now()),"lesson");});
