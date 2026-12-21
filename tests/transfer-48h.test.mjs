import test from "node:test";import assert from "node:assert/strict";
import {transferCandidates,transferModality,transferScenario,transferVoice,classifyTransfer,transferSample,splitSilent,transferNotice} from "../src/lib/transfer-48h.ts";
const now=new Date("2026-12-21T12:00:00Z"),h=n=>new Date(now.getTime()-n*3600000).toISOString();
const ev=(item_id,modality,hoursAgo,id=item_id+modality+hoursAgo)=>({id,item_id,modality,result:"correct",created_at:h(hoursAgo)});
test("only taught items in the 44–96h window without a transfer are candidates; untaught items are never charged",()=>{
 const events=[ev("hello","writing",48),ev("thanks","listening",50),ev("secret","writing",48),ev("bye","writing",10),ev("map","writing",120),ev("water","writing",60)];
 const c=transferCandidates(["hello","thanks","bye","map","water"],events,new Set(["water"]),now);
 assert.deepEqual(c.map(x=>x.item_id),["thanks","hello"]);
 assert.equal(c.some(x=>x.item_id==="secret"),false);
});
test("transfer uses a different skill, a different scenario and a different voice; silent never asks speech",()=>{
 for(const m of ["writing","listening","recognition","speaking"])for(let s=0;s<4;s++)assert.notEqual(transferModality(m,false,s),m);
 for(let s=0;s<4;s++)assert.notEqual(transferModality("listening",true,s),"speaking"),assert.notEqual(transferModality("speaking",true,s),"speaking");
 assert.equal(transferScenario(3,[0,1],9),2);assert.equal(transferScenario(2,[0,1]),null);
 assert.notEqual(transferVoice(["a","b","c"],["a"],0),"a");assert.equal(transferVoice([],["a"]),null);assert.ok(["a","b"].includes(transferVoice(["a","b"],["a","b"],1)));
});
test("help never becomes independent success",()=>{
 assert.equal(classifyTransfer([{correct:true,helped:false}]),"independent_first_try");
 assert.equal(classifyTransfer([{correct:true,helped:true}]),"correct_with_help");
 assert.equal(classifyTransfer([{correct:false,helped:false},{correct:true,helped:false}]),"correct_with_help");
 assert.equal(classifyTransfer([{correct:false,helped:false},{correct:false,helped:true}]),"error_with_explanation");
 assert.equal(classifyTransfer([]),null);
});
test("sample reports size and honest proportion with the non-certification notice",()=>{
 const r=(o)=>({item_id:"x",outcome:o,at:0,skill:"writing"});
 const s=transferSample([r("independent_first_try"),r("independent_first_try"),r("correct_with_help"),r("error_with_explanation")]);
 assert.deepEqual([s.total,s.independent,s.helped,s.errors,s.proportion,s.enough],[4,2,1,1,50,false]);
 assert.equal(transferSample([]).proportion,null);assert.match(transferNotice[0],/não é certificação nem fluência/);
});
test("silent mode defers speaking tasks without error or receipt",()=>{
 const tasks=[{item_id:"a",skill:"speaking"},{item_id:"b",skill:"writing"}];
 assert.deepEqual(splitSilent(tasks,true),{run:[tasks[1]],deferred:["a"]});assert.equal(splitSilent(tasks,false).run.length,2);
});
