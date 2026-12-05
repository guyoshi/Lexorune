import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {islandPhases,phaseState,nextPlayable} from "../src/lib/island-phases.ts";
import {validSnapshot,advance,emptySnapshot,steps} from "../src/lib/practice.ts";
const blueprint=JSON.parse(readFileSync(new URL("../curriculum/v1/island.blueprint.json",import.meta.url),"utf8"));
test("phase IDs, titles and prerequisites match the official blueprint",()=>{
 assert.deepEqual(islandPhases.map(({id,title,order,prerequisites})=>({id,title,order,prerequisites})),blueprint.phases.map(({id,title,order,prerequisites})=>({id,title,order,prerequisites})));
});
test("future blueprint phases cannot be played even with forged prerequisites",()=>{
 const all=new Set(islandPhases.map(x=>x.id));
 assert.equal(phaseState(islandPhases[1],all,all),"preparing");
 assert.equal(nextPlayable(all,all),undefined);
 assert.equal(nextPlayable(new Set(),new Set())?.id,"island.greet");
 assert.equal(phaseState(islandPhases[0],new Set(["island.greet"]),new Set()),"practised");
});
test("checkpoint validation supports a phase-specific step sequence, rejects cross-phase IDs",()=>{
 const other=[{id:"another-discovery",kind:"discover",chunk:0}];
 const outcome={id:"another-discovery",modality:"exposure",result:"observed",assisted:true};
 const snapshot=advance(emptySnapshot(),outcome,other);
 assert.equal(validSnapshot(snapshot,other),true);
 assert.equal(validSnapshot(snapshot,steps),false);
 assert.throws(()=>advance(snapshot,outcome,other));
});
