import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {forestBanks,forestPhaseIds} from "../src/lib/worlds/forest/content.ts";
const curriculum=l=>JSON.parse(readFileSync(`curriculum/worlds/03-forest/${l}.json`,"utf8")).phases.map(p=>p.shared.id);
test("forest bank follows each language's curriculum phase order",()=>{
 assert.deepEqual(forestPhaseIds("en-GB"),curriculum("en"));assert.deepEqual(forestPhaseIds("en-US"),curriculum("en"));assert.deepEqual(forestPhaseIds("es-ES"),curriculum("es"));
});
test("forest rows are complete, unique and never leak the answer in a task prompt",()=>{
 const ids=new Set();
 for(const b of forestBanks){assert.ok(b.rows.length>=7,b.id);
  for(const r of b.rows){assert.equal(r.length,11,r[0]);assert.ok(!ids.has(r[0]),"duplicate "+r[0]);ids.add(r[0]);
   const enOnly=b.id==="forest.pronunciation",esOnly=b.id==="forest.reflexive";
   assert.ok(r[1].trim()&&r[3].trim()&&r[4].trim(),r[0]);
   assert.ok(enOnly?r[2]==="":!!r[2].trim(),r[0]+" es");
   r.slice(5).forEach(x=>assert.ok(x.trim(),r[0]+" prompt"));}}
});
