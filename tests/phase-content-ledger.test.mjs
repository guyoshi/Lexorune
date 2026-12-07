import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
for(const lang of ["en","es"])test("phase content ledger preserves full curriculum and separates new from repeated "+lang,()=>{
 const plan=read("curriculum/planning/"+lang+"-prea1-b2.json"),ledger=read("curriculum/planning/"+lang+"-phase-content-ledger.json");
 assert.deepEqual(ledger.locales,plan.locales);assert.equal(ledger.status,"editorial-planning-only");assert.deepEqual(ledger.worlds.map(w=>w.id),plan.worlds.map(w=>w.id));const seen=new Map();
 for(const [i,w] of ledger.worlds.entries()){assert.deepEqual(w.phases.map(p=>p.id),plan.worlds[i].phases.map(p=>p.id));for(const [n,p] of w.phases.entries()){const original=plan.worlds[i].phases[n];assert.deepEqual(p.prerequisiteGroups,original.prerequisiteGroups);assert.deepEqual(p.macroSkills,original.macroSkills);assert.equal(p.grammar,original.grammar);assert.ok(p.task&&p.transfer&&p.retention&&p.phonologyFocus);assert.ok(p.newForms.length+p.reviewForms.length>=4);if(p.worldCheckpoint)assert.equal(p.newForms.length,0);for(const s of p.newForms){const k=s.normalize("NFC").toLowerCase();assert.ok(!seen.has(k),s);seen.set(k,p.id);}for(const s of p.reviewForms){const k=s.text.normalize("NFC").toLowerCase();if(s.firstPhase===null){assert.ok(p.worldCheckpoint&&s.authoringNote);}else assert.equal(seen.get(k),s.firstPhase);}}}
 assert.ok(seen.size>700,"substantial concrete editorial vocabulary");
});
