import test from "node:test";
import assert from "node:assert/strict";
import {activityEligibility,requiredCoverage,nextRequiredUnit} from "../src/lib/adaptive-knowledge.ts";
const p=id=>({id,minimum:"practised"});
const contract={fixed:[p("fridge"),p("please")],pools:[{id:"objects",minimum:2,items:[p("ball"),p("apple"),p("basket")]},{id:"actions",minimum:1,items:[p("take")]}]};
test("variable games require fixed core and minimum distinct items in every role",()=>{
 const e={fridge:"practised",please:"independent",apple:"practised",basket:"retained",take:"practised"};
 const result=activityEligibility(contract,e);
 assert.equal(result.ready,true);assert.deepEqual(result.pools[0].eligible,["apple","basket"]);
 assert.equal(activityEligibility(contract,{...e,fridge:"taught"}).ready,false);
 assert.equal(activityEligibility(contract,{...e,basket:"unknown"}).ready,false);
 assert.equal(activityEligibility(contract,{...e,take:"unknown"}).ready,false);
 assert.equal(activityEligibility({fixed:[],pools:[{id:"x",minimum:2,items:[p("a"),p("a")]}]},{a:"practised"}).ready,false);
});
test("interest cannot outrank deadline or bypass prerequisites",()=>{
 const units=[{id:"ball",deadline:1,minimum:"practised",prerequisites:[]},{id:"ticket",deadline:2,minimum:"practised",prerequisites:[]},{id:"interview",deadline:1,minimum:"practised",prerequisites:[p("ticket")]}];
 assert.equal(nextRequiredUnit(units,{},1,new Set(["ticket","interview"])).id,"ball");
 assert.deepEqual(requiredCoverage(units,{ball:"practised"},1),["interview"]);
 assert.equal(nextRequiredUnit(units,{ball:"practised"},1).id,"ticket");
 assert.equal(nextRequiredUnit(units,{ball:"practised",ticket:"practised"},1).id,"interview");
 assert.deepEqual(requiredCoverage(units,{ball:"practised",ticket:"practised",interview:"independent"},2),[]);
});
