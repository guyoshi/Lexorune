import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nativeReviewRows,blankNativeReview,validNativeReview,eligibleStagedClips,stagedNativeClips,reviewFlags} from "../src/lib/native-media-review.ts";
const rows=nativeReviewRows();
test("28 sense scopes, 24 candidate scopes, distinct Spanish night departure gaps",()=>{
 assert.equal(rows.length,28);assert.equal(rows.filter(r=>r.reviewKey).length,24);
 assert.equal(rows.filter(r=>r.sense==="night-farewell"&&r.variant.startsWith("es")&&!r.clip).length,2);
 assert.equal(new Set(rows.filter(r=>r.reviewKey).map(r=>r.reviewKey)).size,24);
 const server=readFileSync(new URL("../supabase/functions/studio/index.ts",import.meta.url),"utf8");
 for(const r of rows.filter(r=>r.reviewKey))assert.ok(server.includes(JSON.stringify(r.reviewKey)),r.reviewKey);
});
test("all five checks and evidence required; separate accent and sense",()=>{
 const r=rows.find(x=>x.reviewKey),d=blankNativeReview(r.reviewKey);
 assert.ok(validNativeReview(d));d.status="approved";assert.equal(validNativeReview(d),false);
 for(const k of reviewFlags)d[k]=true;
 assert.equal(validNativeReview(d),false);d.note="Human review reference";assert.ok(validNativeReview(d));
 d.review_key+=":unknown";assert.equal(validNativeReview(d),false);
});
test("approval alone never publishes remote media; staged local clip requires exact eligibility key",()=>{
 assert.equal(stagedNativeClips.length,0);
 const r=rows.find(x=>x.reviewKey),clip={id:"test-local",provider:"local",src:"/media/native/test.mp4",captions:"/media/native/test.vtt",source:r.clip.source,rights:"test evidence",reviewedOn:"2026-12-13",durationSeconds:3,transcript:r.phrase,approved:true,phase:r.phase,chunk:r.chunk,variant:r.variant,phrase:r.phrase,reviewKey:r.reviewKey,sense:r.sense};
 assert.equal(eligibleStagedClips(r,[r.reviewKey]).length,0);
 assert.equal(eligibleStagedClips(r,[],[clip]).length,0);
 assert.equal(eligibleStagedClips(r,[r.reviewKey],[clip]).length,1);
 assert.equal(eligibleStagedClips(r,[r.reviewKey],[{...clip,src:r.clip.src}]).length,0);
 assert.equal(eligibleStagedClips(r,[r.reviewKey],[{...clip,sense:"wrong"}]).length,0);
});
