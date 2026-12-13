import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {audioCostSummary,audioEstimate,audioComparison} from "../src/lib/audio-cost.ts";
import {freeS3EndsAt} from "../supabase/functions/course-audio/model-policy.ts";
test("audio costs exclude ready, reserved and failed rows; distinguish selection and whole catalogue",()=>{
 const rows=[{state:"ready",bytes:1000},{state:"missing",bytes:100},{state:"missing",bytes:300},{state:"reserved",bytes:900},{state:"failed",bytes:800}];
 assert.deepEqual(audioCostSummary(rows,[rows[2],rows[0],rows[4]]),{total:5,ready:1,missing:2,blocked:2,missingBytes:400,selected:1,selectedBytes:300});
 assert.equal(audioEstimate(400,15),.006);assert.equal(audioEstimate(400,0),0);assert.equal(audioEstimate(400,null),null);
 assert.equal(audioEstimate(0,15),0);assert.equal(audioEstimate(400,NaN),null);
});
test("model comparison respects promotion boundary and policy reference prices",()=>{
 assert.deepEqual(audioComparison(freeS3EndsAt-1).map(x=>[x.model,x.pricePerMillion]),[["s3-pro-free",0],["s3-pro",15],["s2.1-pro",15],["s2-pro",15],["drama-3",50]]);
 assert.equal(audioComparison(freeS3EndsAt).some(x=>x.model==="s3-pro-free"),false);
});
test("both audio catalogues use the shared cost summary and keep generation confirmation",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 for(const p of ["src/AudioAdmin.tsx","src/StudioFixedAudioBatch.tsx"]){const s=read(p);assert.ok(s.includes("<AudioCostSummary rows={plan.rows} selection={missing}"));assert.ok(s.includes("bytes>plan.maxBytes-plan.usedBytes"));assert.ok(s.includes("confirm:true"));}
 assert.ok(read("src/StudioFixedAudioBatch.tsx").includes("plan.pricePerMillion!==0"));
});
