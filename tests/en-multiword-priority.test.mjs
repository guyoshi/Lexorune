import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {loadCurriculum} from "../scripts/curriculum-data.mjs";
const data=JSON.parse(readFileSync(new URL("../curriculum/planning/en-multiword-priority.json",import.meta.url),"utf8"));
test("English multiword inventory maps 150 reference forms and 100 priorities to real planned phases",()=>{
 const {plan}=loadCurriculum("en"),worlds=new Map(plan.worlds.map(w=>[w.id,w]));
 const forms=new Map(),ids=new Set();
 for(const x of data.items){
  assert.ok(!ids.has(x.id),x.id);ids.add(x.id);
  const w=worlds.get(x.world);assert.ok(w,x.world);assert.equal(x.level,w.chapter);assert.ok(w.phases.some(p=>p.id===x.phase),x.phase);
  assert.ok(x.meaningPt&&x.frequencyEvidence&&x.coverage==="planned-unverified");
  if(forms.has(x.form)){assert.equal(forms.get(x.form).phaveFormRank,x.phaveFormRank);assert.equal(forms.get(x.form).priority,x.priority);}
  else forms.set(x.form,x);
 }
 assert.equal(forms.size,202);
 assert.equal(data.items.length,204);
 const ranked=[...forms.values()].filter(x=>x.phaveFormRank!==null).sort((a,b)=>a.phaveFormRank-b.phaveFormRank);
 assert.deepEqual(ranked.map(x=>x.phaveFormRank),Array.from({length:150},(_,i)=>i+1));
 assert.equal([...forms.values()].filter(x=>x.priority==="core").length,100);
 assert.ok(ranked.slice(0,25).every(x=>x.priority==="core"));
 assert.equal(new Set(data.items.map(x=>x.world)).size,15);
 assert.equal(data.counts.distinctForms,forms.size);
 assert.equal(data.status,"editorial-plan-not-implemented");
 for(const x of data.expressions){
  assert.ok(!ids.has(x.id));ids.add(x.id);
  const world=worlds.get(x.phase.split(".")[0]);assert.ok(world?.phases.some(p=>p.id===x.phase));assert.equal(x.coverage,"planned-unverified");
 }
 assert.equal(data.expressions.length,30);
});
test("polysemy is planned as distinct meanings instead of counting the same form twice",()=>{
 for(const form of ["take off","break down"]){
  const senses=data.items.filter(x=>x.form===form);assert.equal(senses.length,2);
  assert.equal(new Set(senses.map(x=>x.meaningPt)).size,2);assert.equal(new Set(senses.map(x=>x.phase)).size,2);
 }
 assert.ok(data.expressions.some(x=>x.form==="See you!"));
 assert.ok(!data.items.some(x=>x.form==="See you!"||x.form==="Take care!"));
});
