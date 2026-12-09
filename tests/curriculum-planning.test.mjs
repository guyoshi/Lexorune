import {loadCurriculum} from "../scripts/curriculum-data.mjs";
import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const universal=read("curriculum/v1/universal.json"),island=read("curriculum/v1/island-locale-routes.json"),coverage=read("curriculum/planning/coverage-map.json");
const levels=["Pre-A1","A1","A2","B1","B2"],modalities=["listening","reading","speaking","writing","interaction","mediation"];
const expected={en:[12,35,34,27,26],es:[12,36,34,28,26]};
for(const lang of ["en","es"])test("curriculum planning is traceable, acyclic, modality-aware and preserves active Island "+lang,()=>{
 const plan=loadCurriculum(lang).plan,lex=read("curriculum/planning/"+lang+"-lexical-anchors.json");
 assert.deepEqual(plan.worlds.map(w=>w.id),universal.worlds.slice(0,15).map(w=>w.id));
 assert.deepEqual(levels.map(l=>plan.worlds.filter(w=>w.level===l).reduce((n,w)=>n+w.phases.length,0)),expected[lang]);
 const seen=new Set(),mapped=new Set(),anchors=new Map();
 for(const [i,w] of plan.worlds.entries()){
  assert.equal(w.previousWorld,i?plan.worlds[i-1].id:null);assert.ok(w.name&&w.theme&&w.culture&&w.phonology&&w.worldCheckpoint);
  for(const rw of w.spiralReviewWorlds)assert.ok(plan.worlds.slice(0,i).some(x=>x.id===rw));
  const local=new Set();
  for(const [j,p] of w.phases.entries()){
   assert.equal(p.order,j+1);assert.ok(p.id.startsWith(w.id+".")&&!seen.has(p.id));assert.ok(p.grammar&&p.lexicalDomains&&p.task&&p.transfer&&p.retention&&p.phonologyFocus);
   assert.ok(p.modalities.length>0&&p.modalities.every(x=>modalities.includes(x)));
   assert.ok(p.prerequisiteGroups.every(g=>g.length>0&&g.every(x=>local.has(x))));
   assert.ok(p.macroSkills.length&&p.macroSkills.every(k=>universal.worlds[i].skills.some(s=>s.id===k)));p.macroSkills.forEach(k=>mapped.add(k));local.add(p.id);seen.add(p.id);
   for(const [kind,items] of [["verb",p.lexicalAnchors.verbs],["word-or-chunk",p.lexicalAnchors.words]])for(const item of items){const k=kind+":"+item;assert.ok(!anchors.has(k));anchors.set(k,p.id);}
   assert.equal(p.status,i?"planned":"written-core-implemented-oral-and-coverage-pending");
  }
  if(i)assert.ok(modalities.every(m=>w.phases.at(-1).modalities.includes(m)));
 }
 assert.equal(mapped.size,46);
 for(const variant of plan.locales){const active=island.routes[variant];assert.deepEqual(plan.worlds[0].phases.map(p=>[p.id,p.order,p.prerequisiteGroups]),active.map(p=>[p.phase_id,p.display_order,p.requirement_groups]));}
 for(const level of levels.slice(1))assert.ok(modalities.every(m=>plan.worlds.filter(w=>w.level===level).some(w=>w.phases.some(p=>p.modalities.includes(m)))));
 for(const family of coverage.families){assert.ok(family[lang].length);for(const id of family[lang])assert.ok(seen.has(id),id);}
 assert.equal(lex.items.length,anchors.size);for(const x of lex.items)assert.equal(anchors.get(x.kind+":"+x.item),x.phase);
 assert.ok(lex.counts.verbs>=50&&lex.counts.wordsOrChunks>=100);
});
