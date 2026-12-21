import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {demoVariant,isDemoRequest,demoActivities,demoResultLine} from "../src/lib/demo-mission.ts";
import {earlyPhases,studyActivities} from "../src/lib/early-island.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("demo link selects only active variants and never the frozen ES-MX",()=>{
 assert.equal(demoVariant("?demo=1"),"en-GB");assert.equal(demoVariant("?demo=1&v=es-ES"),"es-ES");assert.equal(demoVariant("?v=es-MX"),"en-GB");assert.equal(demoVariant("?v=<x>"),"en-GB");
 assert.equal(isDemoRequest("?demo=1"),true);assert.equal(isDemoRequest("?x=1"),false);
});
test("demo mission teaches before it asks, has no mandatory microphone step and is short",()=>{
 const list=demoActivities(studyActivities(earlyPhases[0],"practice")),taught=new Set();
 assert.ok(list.length>=4&&list.length<=9);
 for(const a of list){assert.notEqual(a.kind,"repeat");if(a.kind==="discover")taught.add(a.chunk.id);else assert.ok(taught.has(a.chunk.id),a.id+" asked before taught");}
});
test("result line is honest: no mastery claim, no price",()=>{
 for(const ui of ["pt-BR","en-GB"]){const t=demoResultLine(2,6,ui);assert.match(t,/2/);assert.doesNotMatch(t,/R\$|\$|£|€|assin|subscri|domina todo|fluen/i);}
});
test("demo uses the shared no-evidence renderer, no account call and records funnel events",()=>{
 const s=read("src/DemoMission.tsx").replace(/\/\/.*$/gm,"");
 assert.match(s,/LocalStandardLesson/);assert.doesNotMatch(s,/supabase|rpc\(|receipt|recibo/i);
 assert.match(s,/recordFunnel\("demo_started"/);assert.match(s,/recordFunnel\("mission_completed"/);
 assert.match(read("src/App.tsx"),/isDemoRequest\(location\.search\)\?/);
});
