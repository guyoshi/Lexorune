import test from "node:test";
import assert from "node:assert/strict";
import {worlds,discoveryPlan,auditDiscoveries} from "../scripts/world-discoveries.mjs";
import {spawnSync} from "node:child_process";

test("Inventory covers the editorial plans, including worlds without lesson manifests",()=>{
  const ids = worlds.flatMap(w => discoveryPlan(w.id).map(s => s.id));
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(ids.length >= 81);
  assert.ok(ids.includes("crossroads.extra.03"));
  assert.throws(()=>discoveryPlan("unknown"),/Unknown world/);
  assert.deepEqual(auditDiscoveries("island"),[]);
});

test("World acceptance reports each missing discovery and rejects incomplete authorship",t=>{
  const plan = discoveryPlan("village").map(p=>p.id);
  for (const id of ["extra.01","extra.02","postcard.01","postcard.02","secret.phonetics.01"])
    assert.ok(plan.includes("village."+id));
  const pending = auditDiscoveries("village");
  const result = spawnSync(process.execPath,["--experimental-strip-types","scripts/validate-expression-research.mjs","--world","village"],{encoding:"utf8"});
  assert.match(result.stdout,/village: \d+ structural errors/,result.stderr);
  if(pending.length) assert.equal(result.status,1);
  for(const issue of pending){
    assert.ok(result.stdout.includes("PENDING "+issue));
    t.diagnostic(issue);
  }
});
