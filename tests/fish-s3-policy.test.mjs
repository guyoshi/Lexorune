import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {resolveFishModel,freeS3EndsAt} from "../supabase/functions/course-audio/model-policy.ts";
test("S3 free until the final instant of 2026 UTC, paid choice from January 1",()=>{
 for(const config of ["","s3-auto","s3-pro","s3-pro-free"]){
 assert.deepEqual(resolveFishModel(config,freeS3EndsAt-1),{model:"s3-pro-free",modelValid:true,pricePerMillion:0,auto:true});
 assert.deepEqual(resolveFishModel(config,freeS3EndsAt),{model:"s3-pro",modelValid:true,pricePerMillion:15,auto:true});
 }
 assert.equal(resolveFishModel("drama-3",freeS3EndsAt).model,"drama-3");assert.equal(resolveFishModel("unknown",freeS3EndsAt).modelValid,false);
});
test("date change cannot bypass model-specific approval, budget or reservation",()=>{
 const s=readFileSync(new URL("../supabase/functions/course-audio/index.ts",import.meta.url),"utf8");
 assert.match(s,/JSON.stringify\(\[cat.digest,c.model,/);
 assert.match(s,/c.approved===digest/);
 assert.ok(s.indexOf('rpc("reserve_course_audio"')<s.indexOf('fetch("https://api.fish.audio/v1/tts'));
 assert.equal((s.match(/fetch\("https:\/\/api\.fish\.audio\/v1\/tts/g)||[]).length,1);
});

test("course audio identity survives synthesis model changes",async()=>{const {courseAudioKey}=await import("../src/lib/audio-key.ts");const a=await courseAudioKey("en-GB","Hello");assert.equal(a,await courseAudioKey("en-GB"," Hello "));assert.notEqual(a,await courseAudioKey("en-US","Hello"));assert.notEqual(a,await courseAudioKey("en-GB","Hi"));const source=readFileSync(new URL("../supabase/functions/course-audio/index.ts",import.meta.url),"utf8");assert.match(source,/if\(reservation.data==="existing"\)return reply\(\{status:"existing"\}\)/);assert.match(source,/upsert:false/);});
