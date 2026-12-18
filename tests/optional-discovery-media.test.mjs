import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {extraStages,extraLocales,extraCatalogue} from "../src/lib/expression-extras.ts";
import {researchQueries} from "../src/lib/native-examples.ts";
import {nativeCoverageReport} from "../src/lib/native-media-coverage.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("all optional expression and postcard variants have their own traceable video coverage",()=>{
 const rows=nativeCoverageReport().rows.filter(r=>extraStages.some(s=>s.id===r.phase));
 assert.equal(rows.length,48);
 for(const variant of extraLocales)for(const e of extraCatalogue(variant).filter(x=>x.stageId.startsWith("island."))){
  const r=rows.find(x=>x.variant===variant&&x.chunk===e.id);
  assert.ok(r);assert.equal(r.phrase,e.entry.phrase);assert.equal(r.phase,e.stageId);
  assert.ok(r.fallbackId);assert.ok(researchQueries(variant,e.stageId,"candidate").some(x=>x.chunk===e.id));
 }
});
test("short secret oral practice and video fallback do not create false core mastery",()=>{
 const ui=read("src/ExpressionDiscovery.tsx");
 assert.match(ui,/nativeClipFor\(example\)/);
 assert.match(ui,/onUnavailable=\{asset=>setVideoFailed\(asset\?\?"native:"\+example.chunk\)\}/);assert.match(ui,/asset=\{videoFailed\}/);
 assert.match(ui,/setMode\("speak"\)/);assert.match(ui,/mode==="speak"\?<>[\s\S]*?<PronunciationPractice/);
 assert.match(read("src/lib/discovery-receipt.ts"),/modality:"recognition"/);assert.doesNotMatch(ui,/approve_phase|locale_phase_approvals/);
});
test("three real scene photos carry individual source and licence metadata",()=>{
 const rows=JSON.parse(read("src/lib/external-media.json")).filter(x=>x.id.startsWith("guardian-"));
 assert.deepEqual(rows.map(x=>x.sceneId).sort(),["cafe","station","street"]);
 assert.ok(rows.every(x=>x.license==="CC0-1.0"&&x.author&&x.sourcePage&&x.fallback===x.sceneId));
});
