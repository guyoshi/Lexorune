import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {greetingOfficialLocales,isGreetingOfficialLocale,legacyGreetingChunkMap,mapLegacyGreetingChunk,greetingSegments,greetingBankActivities,greetingPrompt,gradeGreetingAnswer} from "../src/lib/worlds/island/greet-next.ts";
import {contextualGreetingActivities,contextualGreetingRevision} from "../src/lib/worlds/island/greeting-activities.ts";
import {earlyPhases} from "../src/lib/early-island.ts";
const manifest=JSON.parse(readFileSync(new URL("../curriculum/v1/island-locale-routes.json",import.meta.url),"utf8"));
test("official activation scope: active variants only, ES-MX frozen, legacy ids mapped",()=>{
 assert.deepEqual([...greetingOfficialLocales],["en-GB","en-US","es-ES"]);
 assert.equal(isGreetingOfficialLocale("es-MX"),false);
 assert.equal(manifest.version,"0.1.0");
 // Legacy lesson taught hello/morning/bye; official lesson kept those ids.
 assert.deepEqual(earlyPhases.find(x=>x.id==="island.greet").chunks.map(x=>x.id),["hello","morning","bye"]);
 assert.deepEqual(legacyGreetingChunkMap,{hello:"hello",morning:"morning",bye:"bye",goodbye:"bye"});
 for(const id of ["hello","morning","bye"])assert.ok(greetingSegments("en-GB").flat().some(u=>u.chunk.id===mapLegacyGreetingChunk(id)));
 assert.equal(mapLegacyGreetingChunk("greet-afternoon"),null);
});
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("official greeting sequence and grading "+locale,()=>{
 const es=locale.startsWith("es"),segments=greetingSegments(locale),units=segments.flat(),n=es?6:7;
 assert.equal(units.length,n);assert.equal(new Set(units.map(u=>u.chunk.id)).size,n);
 const audit=JSON.parse(readFileSync(new URL("../curriculum/worlds/01-island/audit-"+(es?"es":"en")+".json",import.meta.url),"utf8"));
 for(const u of units)if(u.source!=="proposed")assert.ok(audit.entries.some(e=>e.source===u.source&&e.id===u.sourceId&&e.recommendedPhase==="island.greet"),u.sourceId);
 assert.equal(units.filter(u=>u.source==="proposed").length,es?0:1);
 const activities=contextualGreetingActivities(locale,"practice"),exposed=new Set();
 // Etapa A shortening kept: 28 EN / 24 ES practice activities.
 assert.equal(activities.length,n*4);
 assert.equal(new Set(activities.map(a=>a.id)).size,n*4);
 for(const u of units){
  const mine=activities.filter(a=>a.chunk.id===u.chunk.id);
  assert.deepEqual(mine.map(a=>a.kind).filter(k=>k==="discover"||k==="repeat"||k==="recall"),["discover","repeat","recall"],u.chunk.id);
  assert.equal(mine.filter(a=>a.kind==="listen"||a.kind==="choose").length,1,u.chunk.id);
 }
 assert.ok(activities.filter(a=>a.kind==="listen").length>activities.filter(a=>a.kind==="choose").length,"listening priority");
 for(const a of activities){
  assert.ok(a.id.includes(contextualGreetingRevision));
  if(a.kind==="discover")exposed.add(a.chunk.id);
  else assert.ok(exposed.has(a.chunk.id));
  for(const o of a.options)assert.ok(exposed.has(o.id),"untaught distractor");
  if(a.options.length)assert.equal(new Set(a.options.map(o=>es?o.es:o.en)).size,a.options.length,"duplicate target answer");
  else if(a.kind==="recall"){
   assert.equal(gradeGreetingAnswer(a,locale,es?a.chunk.es:a.chunk.en).result,"correct");
   assert.equal(gradeGreetingAnswer(a,locale,"nonsense").result,"incorrect");
  }else assert.equal(gradeGreetingAnswer(a,locale,"").result,"ungraded");
 }
 for(const segment of segments)for(const kind of ["listen","choose"]){
  const ids=new Set(segment.map(u=>u.chunk.id));
  const options=activities.filter(a=>kind===a.kind&&ids.has(a.chunk.id));
  assert.equal(new Set(options.map(a=>a.options.findIndex(o=>o.id===a.chunk.id))).size,options.length);
 }
 // Challenge/retention are multimodal, never written-only (Etapa B).
 for(const mode of ["transfer","retention"]){
  const set=contextualGreetingActivities(locale,mode);
  assert.equal(set.length,es?7:7);
  assert.deepEqual([...new Set(set.map(a=>a.kind))].sort(),["choose","listen","recall","repeat"],mode);
  for(const ui of ["pt-BR","en-GB"]){
   const prompts=["practice","transfer","retention"].map(m=>greetingPrompt(locale,m,set[0],ui));
   assert.equal(new Set(prompts).size,3);
  }
 }
 if(es){
  // Both senses of buenas noches assessed: extra task in each mode.
  for(const mode of ["transfer","retention"]){
   const night=contextualGreetingActivities(locale,mode).filter(a=>a.chunk.id==="greet-night");
   assert.equal(night.length,2,mode);assert.ok(night.some(a=>a.id.endsWith(".extra")));
  }
 }else{
  const evening=contextualGreetingActivities(locale,"transfer").find(a=>a.chunk.id==="greet-evening");
  const night=contextualGreetingActivities(locale,"transfer").find(a=>a.chunk.id==="greet-night");
  assert.equal(gradeGreetingAnswer({...evening,kind:"recall"},locale,"Good night").result,"incorrect");
  assert.equal(gradeGreetingAnswer({...night,kind:"recall"},locale,"Good evening").result,"incorrect");
 }
 // Bank builder is the single source of the practice bank.
 assert.deepEqual(greetingBankActivities(locale,"practice",contextualGreetingRevision),activities);
});
