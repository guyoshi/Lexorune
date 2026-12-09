import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {villageStudyPhases,villageActivities,villageAssessmentPrompt} from "../src/lib/village-study.ts";
import {gradeActivity,target} from "../src/lib/early-island.ts";
import {comprehensionCue,normalCue} from "../src/lib/learning-cues.ts";
for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
 test("Village curriculum matches official route and has taught assessment targets: "+locale,()=>{
 const planned=JSON.parse(readFileSync(new URL("../curriculum/planning/"+locale.slice(0,2)+"-prea1-b2.json",import.meta.url),"utf8")).worlds.find(x=>x.id==="village");
 const phases=villageStudyPhases(locale);assert.deepEqual(phases.map(p=>p.id),planned.phases.map(p=>p.id));
 const all=new Set();
 for(const p of phases){
  assert.ok(p.chunks.length>=6);
  for(const c of p.chunks){assert.ok(!all.has(c.id));all.add(c.id);}
  const practice=villageActivities(p,"practice"),taught=new Set();
  for(const a of practice){
   if(a.kind==="discover")taught.add(a.chunk.id);
   else assert.ok(taught.has(a.chunk.id));
   if(a.kind==="listen"||a.kind==="choose"){assert.ok(a.options.length>=2&&a.options.length<=4);assert.ok(a.options.some(c=>c.id===a.chunk.id));assert.equal(gradeActivity(a,locale,a.chunk.id),"correct");}
   if(a.kind==="recall")assert.equal(gradeActivity(a,locale,target(a.chunk,locale)),"correct");
  }
  for(const mode of ["transfer","retention"]){
   const bank=villageActivities(p,mode);assert.ok(bank.length>=6);
   for(const a of bank){assert.equal(a.kind,"recall");assert.ok(taught.has(a.chunk.id));assert.equal(gradeActivity(a,locale,target(a.chunk,locale)),"correct");assert.equal(gradeActivity(a,locale,"__wrong__"),"incorrect");for(const ui of ["pt-BR","en-GB"]){assert.ok(villageAssessmentPrompt(p.id,a.chunk.id,locale,mode,ui));assert.notEqual(normalCue(villageAssessmentPrompt(p.id,a.chunk.id,locale,mode,ui)),normalCue(target(a.chunk,locale)));}}
  }
 }
 const alphabet=phases.find(p=>p.id==="village.alphabet");
 assert.equal(alphabet.chunks.filter(c=>c.id.startsWith("v-letter-")).length,locale.startsWith("es")?27:26);
 assert.equal(alphabet.chunks.filter(c=>c.id.startsWith("v-number-")).length,21);
 });
}
