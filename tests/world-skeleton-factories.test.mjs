import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {villageManifestIds,villageManifest,villageAuthoringContext} from "../src/lib/worlds/village/authoring.ts";
import {forestManifestIds,forestManifest,forestAuthoringContext} from "../src/lib/worlds/forest/authoring.ts";
import {villageReferenceActivities,villageReferenceRevision} from "../src/lib/worlds/village/reference-activities.ts";
import {forestReferenceActivities,forestReferenceRevision} from "../src/lib/worlds/forest/reference-activities.ts";
import {villageAudioInventory} from "../src/lib/worlds/village/audio-inventory.ts";
import {forestAudioInventory} from "../src/lib/worlds/forest/audio-inventory.ts";
import {villageGuardianReference} from "../src/lib/worlds/village/guardian.ts";
import {forestGuardianReference} from "../src/lib/worlds/forest/guardian.ts";
import {villageStudyPhases} from "../src/lib/village-study.ts";
import {forestStudyPhases} from "../src/lib/forest-study.ts";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
// Phase 4: Village and Forest declare only data/configuration; the repeated
// world skeleton (reference activities, manifest authoring, audio inventory
// and Guardian task construction) lives once in src/lib/worlds/shared/.
test("Village and Forest build their skeleton from the same shared factories",()=>{
 const factories={ "reference-activities.ts":"makeReferenceActivities","authoring.ts":"makeAuthoring","audio-inventory.ts":"makeAudioInventory","guardian.ts":"makeGuardianKit"};
 for(const [file,factory] of Object.entries(factories)){
  assert.match(read("src/lib/worlds/shared/"+file),new RegExp("export function "+factory+"\\b"),file);
  for(const world of ["village","forest"]){
   const source=read(`src/lib/worlds/${world}/${file}`);
   assert.match(source,new RegExp(factory+"\\(\\{"),`${world}/${file} configures ${factory}`);
   assert.match(source,new RegExp(`from "\\.\\./shared/${file}"`),`${world}/${file} imports the shared factory`);
  }
 }
 // The duplicated logic itself must not creep back into the world files.
 for(const world of ["village","forest"]){
  assert.doesNotMatch(read(`src/lib/worlds/${world}/reference-activities.ts`),/optionsFor|normaliseStudyAnswer/);
  assert.doesNotMatch(read(`src/lib/worlds/${world}/audio-inventory.ts`),/courseAudioKey|canonicalAudioText/);
  assert.doesNotMatch(read(`src/lib/worlds/${world}/authoring.ts`),/expandedManifestSteps|lessonEvidenceKeys/);
 }
});
test("factory outputs keep the established manifest, activity and guardian shapes",()=>{
 assert.equal(villageReferenceRevision,"village-reference-preview-2");
 assert.equal(forestReferenceRevision,"forest-reference-preview-1");
 for(const [ids,manifest,context,prefix] of [[villageManifestIds,villageManifest,villageAuthoringContext,"village."],[forestManifestIds,forestManifest,forestAuthoringContext,"forest."]]){
  assert.ok(ids.length>0);
  for(const id of ids){
   assert.ok(id.startsWith(prefix),id);
   const m=manifest(id);
   assert.equal(m.lessonId,id);
   assert.equal(m.schema,"lexorune.lesson.v1");
   assert.ok(m.variants.length>0,id);
   for(const variant of m.variants){
    assert.ok(variant.units.length>0,id);
    assert.ok(variant.steps.some(s=>s.stage==="celebration"),id);
    assert.equal(variant.media.length,variant.units.length,id);
   }
   const ctx=context(id);
   assert.deepEqual(ctx.expectedTargets,m.targetLocales,id);
   for(const locale of m.targetLocales)assert.ok(ctx.expectedRuntimeSteps[locale].length>0,id);
  }
 }
 for(const [phases,activities] of [[villageStudyPhases,villageReferenceActivities],[forestStudyPhases,forestReferenceActivities]]){
  for(const locale of ["en-GB","en-US","es-ES"])for(const phase of phases(locale))for(const mode of ["practice","transfer","retention"]){
   const list=activities(phase,locale,mode);
   assert.ok(list.length,phase.id);
   assert.equal(new Set(list.map(a=>a.id)).size,list.length,phase.id);
   for(const a of list)assert.ok(a.id.startsWith(phase.id+".preview2."+mode+"."+a.kind+"."),a.id);
  }
 }
 for(const [reference,prefix] of [[villageGuardianReference,"village.guardian."],[forestGuardianReference,"forest.guardian."]]){
  for(const locale of ["en-GB","en-US","es-ES"])for(let form=0;form<4;form++){
   const tasks=reference(form,locale);
   assert.ok(tasks.length>0);
   assert.deepEqual([...new Set(tasks.map(t=>t.modality))].sort(),["listening","reading","speaking","writing"]);
   for(const task of tasks)assert.ok(task.id.startsWith(prefix+form+"."),task.id);
  }
 }
});
test("factory audio inventories stay deduplicated, sorted and locale-scoped",async()=>{
 for(const inventory of [villageAudioInventory,forestAudioInventory]){
  const rows=await inventory();
  assert.ok(rows.length>100);
  assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
  assert.deepEqual(rows.map(r=>r.key),[...rows.map(r=>r.key)].sort((a,b)=>a.localeCompare(b)));
  for(const row of rows){
   assert.ok(["en-GB","en-US","es-ES"].includes(row.locale),row.key);
   assert.ok(row.lessons.length>0&&row.uses.length>0,row.key);
  }
 }
 const village=await villageAudioInventory();
 assert.ok(village.some(r=>r.uses.includes("discovery")));
 assert.ok(village.some(r=>r.uses.includes("guardian-dialogue")));
});
