import test from "node:test";
import assert from "node:assert/strict";
import {greetingManifest,greetingAuthoringContext} from "../src/lib/worlds/island/greeting-authoring.ts";
import {validateLessonManifest,lessonEvidenceKeys} from "../src/lib/lesson-authoring.ts";
import {lessonManifestRegistry,reportRegisteredLesson} from "../src/lib/lesson-manifests.ts";
const check=m=>validateLessonManifest(m,greetingAuthoringContext());
test("Greetings manifest reflects the contextual bank and reports honest blockers",()=>{
 const m=greetingManifest(),r=check(m);assert.deepEqual(r.errors,[]);assert.equal(r.structurallyValid,true);assert.equal(r.readyForReview,false);
 assert.deepEqual(m.variants.map(v=>v.units.length),[7,7,6,6]);assert.deepEqual(m.variants.map(v=>v.media.length),[7,7,7,7]);
 assert.ok(r.blockers.some(x=>x.code==="video"));
 // Etapa B: assessment integrated (official multimodal challenge), no longer a blocker.
 assert.equal(m.assessment.status,"integrated");assert.ok(!r.blockers.some(x=>x.code==="assessment"));
 for(const v of m.variants){assert.equal(Object.keys(v.evidence).length,lessonEvidenceKeys.length);assert.equal(v.steps.filter(s=>s.stage==="celebration").length,1);}
 assert.equal(lessonManifestRegistry.filter(x=>x.id.startsWith("island.")).length,25);assert.equal(lessonManifestRegistry.filter(x=>x.id.startsWith("village.")).length,11);assert.deepEqual(reportRegisteredLesson("island.greet").report,r);assert.ok(r.blockers.some(x=>x.code==="approval"&&x.path.includes(".i099.")));
});
test("reject missing locales, unknown templates, future knowledge and fabricated fallback",()=>{
 const m=greetingManifest();m.variants.pop();m.variants[0].steps[0].chunkIds.push("unknown");m.variants[0].steps[0].template.version=999;m.variants[0].steps[1].fallbackGrantsMastery=true;
 const r=check(m);for(const code of ["coverage","prerequisite","template","fallback"])assert.ok(r.errors.some(x=>x.code===code),code);
});
test("no false media or evidence, malformed input fails safely",()=>{
 const m=greetingManifest();m.variants[2].media.pop();m.variants[0].evidence.audio={status:"verified",reference:"",note:"claimed"};
 assert.ok(check(m).errors.some(x=>x.code==="media"));assert.ok(check(m).errors.some(x=>x.code==="evidenceRef"));
 assert.equal(validateLessonManifest(null,greetingAuthoringContext()).structurallyValid,false);
 assert.equal(validateLessonManifest({variants:[null]},greetingAuthoringContext()).structurallyValid,false);
});
test("exact template approval does not establish integration or readiness",()=>{
 const m=greetingManifest(),ctx=greetingAuthoringContext(),reviews=Object.fromEntries(ctx.templates.map(t=>[t.id+":v"+t.version,{status:"approved"}]));
 const r=validateLessonManifest(m,{...ctx,reviews});assert.ok(!r.blockers.some(x=>x.code==="approval"));assert.ok(r.blockers.some(x=>x.code==="binding"));assert.equal(r.readyForReview,false);
});
test("future scripts are explicit and independent from interface",()=>{
 for(const [tag,script,direction,input,readingSupport] of [["ja-JP","Jpan","ltr","ime","authored"],["ar-SA","Arab","rtl","direct","none"]]){
  const m=greetingManifest(),v=m.variants[0];m.targetLocales=[tag];m.variants=[v];v.language={...v.language,locale:tag,script,direction,input,readingSupport,segmentation:"language-specific"};v.voices.forEach(x=>x.locale=tag);
  const ctx={templates:greetingAuthoringContext().templates};
  assert.ok(!validateLessonManifest(m,ctx).errors.some(x=>x.code==="profile"));
  v.language.direction=direction==="rtl"?"ltr":"rtl";assert.ok(validateLessonManifest(m,ctx).errors.some(x=>x.code==="profile"));
 }
});
test("sequence and teaching order are validated",()=>{
 const m=greetingManifest();const a=m.variants[0].steps;[a[0],a[1]]=[a[1],a[0]];
 assert.ok(check(m).errors.some(x=>x.code==="prerequisite"));
 const n=greetingManifest();n.variants[0].steps=n.variants[0].steps.filter(s=>s.stage!=="create");assert.ok(check(n).errors.some(x=>x.code==="sequence"));
});

test("cannot seed fake prerequisites or swap runtime steps",()=>{
 const m=greetingManifest();m.variants[0].prerequisiteChunks=["morning"];assert.ok(check(m).errors.some(x=>x.path.endsWith("prerequisiteChunks")));
 const n=greetingManifest(),a=n.variants[0].steps;const first=a.findIndex(s=>s.stage==="challenge");[a[first],a[first+1]]=[a[first+1],a[first]];assert.ok(check(n).errors.some(x=>x.path.endsWith("runtimeSteps")));
});
