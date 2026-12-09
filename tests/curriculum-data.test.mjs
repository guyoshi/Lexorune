import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {loadCurriculum,project} from "../scripts/curriculum-data.mjs";
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const cat=read("curriculum/worlds/catalog.json");
test("one planning source per world and target language; projections retain separate field ownership",()=>{
 assert.equal(cat.worlds.length,15);
 assert.equal(new Set(cat.worlds.map(w=>w.folder)).size,cat.worlds.length);
 for(const lang of Object.keys(cat.languages)){
  const all=loadCurriculum(lang);
  for(const [i,w] of cat.worlds.entries()){
   const source=read("curriculum/worlds/"+w.folder+"/"+lang+".json"),single=loadCurriculum(lang,w.id);
   assert.equal(source.shared.id,w.id);
   assert.deepEqual(single.plan.worlds,[all.plan.worlds[i]]);
   assert.deepEqual(single.ledger.worlds,[all.ledger.worlds[i]]);
   assert.equal(single.plan.worlds[0].phases.length,source.phases.length);
   for(const [j,p] of source.phases.entries()){
    for(const kind of ["plan","ledger"]){
     assert.ok(Object.keys(p.shared).every(k=>!Object.hasOwn(p[kind],k)));
     assert.deepEqual(project(p,kind),single[kind].worlds[0].phases[j]);
    }
    assert.ok(Object.hasOwn(p.plan,"status")&&Object.hasOwn(p.ledger,"status"));
    assert.ok(p.plan.lexicalAnchors);assert.ok(Array.isArray(p.ledger.newForms));assert.ok(Array.isArray(p.ledger.reviewForms));
    for(const k of Object.keys(p.plan).filter(k=>Object.hasOwn(p.ledger,k)))assert.notDeepEqual(p.plan[k],p.ledger[k],k+" should be shared if equal");
   }
  }
  assert.equal(all.ledger.worlds.reduce((n,w)=>n+w.phases.length,0),all.ledger.counts.phases);
  for(const suffix of ["-prea1-b2.json","-phase-content-ledger.json"])assert.ok(!existsSync(new URL("../curriculum/planning/"+lang+suffix,import.meta.url)));
 }
});
test("unknown world/language and conflicting ownership fail explicitly",()=>{
 assert.throws(()=>loadCurriculum("unknown"));assert.throws(()=>loadCurriculum("en","unknown"));
 assert.throws(()=>project({shared:{id:"a"},plan:{id:"b"}},"plan"));
});
