import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {greetingContentRevision,greetingReleaseEnabled,greetingSegments,greetingActivities,greetingPrompt,gradeGreetingCandidate} from "../src/lib/worlds/island/greet-next.ts";
import {earlyPhases} from "../src/lib/early-island.ts";
const manifest=JSON.parse(readFileSync(new URL("../curriculum/v1/island-locale-routes.json",import.meta.url),"utf8"));
test("candidate isolated; released route and legacy chunk identities unchanged",()=>{
 assert.equal(greetingReleaseEnabled,false);
 assert.equal(manifest.version,"0.1.0");
 assert.deepEqual(earlyPhases.find(x=>x.id==="island.greet").chunks.map(x=>x.id),["hello","morning","bye"]);
 for(const file of ["IslandStudy.tsx","LearnerApp.tsx","lib/early-island.ts"]){
  assert.doesNotMatch(readFileSync(new URL("../src/"+file,import.meta.url),"utf8"),/greet-next/);
 }
});
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("staged greeting sequence and grading "+locale,()=>{
 const es=locale.startsWith("es"),segments=greetingSegments(locale),units=segments.flat(),n=es?6:7;
 assert.equal(units.length,n);assert.equal(new Set(units.map(u=>u.chunk.id)).size,n);
 const audit=JSON.parse(readFileSync(new URL("../curriculum/worlds/01-island/audit-"+(es?"es":"en")+".json",import.meta.url),"utf8"));
 for(const u of units)if(u.source!=="proposed")assert.ok(audit.entries.some(e=>e.source===u.source&&e.id===u.sourceId&&e.recommendedPhase==="island.greet"),u.sourceId);
 assert.equal(units.filter(u=>u.source==="proposed").length,es?0:1);
 const activities=greetingActivities(locale,"practice"),exposed=new Set();
 assert.equal(activities.length,n*5);
 assert.equal(new Set(activities.map(a=>a.id)).size,n*5);
 for(const a of activities){
  assert.ok(a.id.includes(greetingContentRevision));
  if(a.kind==="discover")exposed.add(a.chunk.id);
  else assert.ok(exposed.has(a.chunk.id));
  for(const o of a.options)assert.ok(exposed.has(o.id),"untaught distractor");
  if(a.options.length){
   assert.equal(new Set(a.options.map(o=>es?o.es:o.en)).size,a.options.length,"duplicate target answer");
   assert.equal(gradeGreetingCandidate(a,locale,a.chunk.id),"correct");
  }else if(a.kind==="recall"){
   assert.equal(gradeGreetingCandidate(a,locale,es?a.chunk.es:a.chunk.en),"correct");
   assert.equal(gradeGreetingCandidate(a,locale,"nonsense"),"incorrect");
  }else assert.equal(gradeGreetingCandidate(a,locale,""),"ungraded");
 }
 for(const segment of segments)for(const kind of ["listen","choose"]){
  const ids=new Set(segment.map(u=>u.chunk.id));
  const options=activities.filter(a=>kind===a.kind&&ids.has(a.chunk.id));
  assert.equal(new Set(options.map(a=>a.options.findIndex(o=>o.id===a.chunk.id))).size,segment.length);
 }
 for(const mode of ["transfer","retention"]){
  const set=greetingActivities(locale,mode);assert.equal(set.length,n);
  for(const a of set){
   assert.equal(a.kind,"recall");assert.equal(a.options.length,0);
   assert.equal(gradeGreetingCandidate(a,locale,es?a.chunk.es:a.chunk.en),"correct");
   for(const ui of ["pt-BR","en-GB"]){
    const prompts=["practice","transfer","retention"].map(m=>greetingPrompt(locale,m,a,ui));
    assert.equal(new Set(prompts).size,3);
   }
  }
 }
 const transfer=greetingActivities(locale,"transfer");
 const night=transfer.find(a=>a.chunk.id==="greet-night");
 if(es){
  assert.equal(gradeGreetingCandidate(night,locale,"Buenas noches"),"correct");
  assert.match(greetingPrompt(locale,"transfer",night,"en-GB"),/enter a restaurant/);
  assert.match(greetingPrompt(locale,"retention",night,"en-GB"),/before going to bed/);
 }else{
  const evening=transfer.find(a=>a.chunk.id==="greet-evening");
  assert.equal(gradeGreetingCandidate(evening,locale,"Good night"),"incorrect");
  assert.equal(gradeGreetingCandidate(night,locale,"Good evening"),"incorrect");
 }
});
