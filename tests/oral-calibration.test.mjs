import test from "node:test";
import assert from "node:assert/strict";
import {calibrationResult,calibrationSummary,calibrationReport,calibrationScenarios,importCalibrationReport} from "../src/lib/study/oral-calibration.ts";
const result=(verdict="correct")=>calibrationResult({verdict,official:false,pronunciation:"not-assessed",reason:"checked",model:"whisper-large-v3-turbo",rubric:"lesson-closed-intent-v1",transcript:"private",audio:"private",request:"private"});
const row=(variant,mode,scenario,expected,verdict)=>({variant,mode,step:"authored",scenario,expected,result:result(verdict)});
test("calibration distinguishes variants, stages, repeated trials, unreviewed and uncertain human labels",()=>{
 const rows=[row("en-GB","transfer","natural","correct","correct"),row("en-GB","transfer","natural","correct","inconclusive"),row("es-MX","retention","wrong","incorrect","correct"),row("es-ES","transfer","noise","","correct"),row("en-US","retention","silence","inconclusive","correct")];
 const s=calibrationSummary(rows);
 assert.equal(s.total,48);assert.equal(s.covered,3);assert.equal(s.reviewed,4);assert.equal(s.falseAccepts,1);assert.equal(s.unconfirmedAccepts,2);assert.equal(s.missedCorrect,1);assert.equal(s.confirmedCorrect,1);
 assert.equal(s.groups.find(g=>g.variant==="es-MX").falseAccepts,1);
 assert.equal(s.groups.find(g=>g.variant==="en-GB").covered,1);
 assert.equal(calibrationScenarios.length,6);
});
test("calibration report strips raw provider fields and cannot grant official authority",()=>{
 assert.equal(calibrationResult({verdict:"correct",official:true,pronunciation:"not-assessed"}),null);
 const r=calibrationReport([row("en-GB","transfer","natural","correct","correct")],"authored-revision");
 assert.equal(r.official,false);assert.equal(r.rows[0].variant,"en-GB");assert.equal(r.rows[0].result.model,"whisper-large-v3-turbo");assert.doesNotMatch(JSON.stringify(r),/private|transcript|request|audio"/);
});

test("metadata-only export can resume across days, but forged scope or approval is rejected",()=>{
 const valid=(_v,_m,s)=>s==="authored";
 const original=calibrationReport([row("en-GB","transfer","natural","correct","correct")],"v");
 const imported=importCalibrationReport(JSON.stringify({...original,summary:{covered:48}}),"v",valid);
 assert.equal(calibrationSummary(imported).covered,1);
 assert.equal(importCalibrationReport(JSON.stringify(original),"other",valid),null);
 assert.equal(importCalibrationReport(JSON.stringify({...original,official:true}),"v",valid),null);
 assert.equal(importCalibrationReport(JSON.stringify({...original,rows:[{...original.rows[0],step:"fake"}]}),"v",valid),null);
});
