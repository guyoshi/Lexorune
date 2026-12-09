import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {legacyGreetingRevision,greetingRouteVersion,greetingLocales,resolveGreetingActivities,compileGreetingKeys,resumeGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {greetingContentRevision} from "../src/lib/worlds/island/greet-next.ts";
import {gradeActivity} from "../src/lib/study/core.ts";
const modes=["practice","transfer","retention"];
const scope=(locale,revision,mode,total,order=null,cursor=0)=>({target_locale:locale,route_version:greetingRouteVersion,phase_id:"island.greet",content_revision:revision,mode,cursor,total,activity_order:order});
for(const locale of greetingLocales)test("revision pins preserve greeting identity, keys and resume: "+locale,()=>{
 const n=locale.startsWith("es")?6:7;
 for(const [rev,count] of [[legacyGreetingRevision,3],[greetingContentRevision,n]])for(const mode of modes){
  const a=resolveGreetingActivities(locale,rev,mode),keys=compileGreetingKeys(locale,rev,mode);
  assert.equal(a.length,count*(mode==="practice"?5:1));
  assert.equal(keys.length,a.length);
  assert.equal(new Set(keys.map(k=>k.step_id)).size,a.length);
  for(const [i,k] of keys.entries()){
   assert.equal(k.ordinal,i);assert.equal(k.step_id,a[i].id);assert.equal(k.chunk_id,a[i].chunk.id);
   assert.equal(k.content_revision,rev);assert.equal(k.target_locale,locale);assert.equal(k.route_version,"0.1.0");
   assert.equal(k.phase_id,"island.greet");assert.equal(k.mode,mode);assert.equal(k.kind,a[i].kind);
   assert.ok(k.answers.length);
   for(const answer of k.answers)assert.equal(gradeActivity(a[i],locale,answer),["discover","repeat"].includes(k.kind)?"ungraded":"correct");
  }
  assert.deepEqual(resumeGreetingActivities(scope(locale,rev,mode,a.length,null,Math.floor(a.length/2))).map(x=>x.id),a.map(x=>x.id));
 }
 const legacy=resolveGreetingActivities(locale,legacyGreetingRevision,"practice");
 const order=[...legacy.keys(),1,7,12];
 assert.deepEqual(resumeGreetingActivities(scope(locale,legacyGreetingRevision,"practice",order.length,order,15)).map(x=>x.id),order.map(i=>legacy[i].id));
 const oldKeys=compileGreetingKeys(locale,legacyGreetingRevision,"practice"),newKeys=compileGreetingKeys(locale,greetingContentRevision,"practice");
 assert.ok(newKeys.every(k=>!oldKeys.some(o=>o.step_id===k.step_id)));
 assert.throws(()=>resumeGreetingActivities(scope(locale,greetingContentRevision,"practice",15,order)),/fixed segmented/);
 assert.throws(()=>resumeGreetingActivities(scope(locale,legacyGreetingRevision,"practice",16)),/invalid run/);
 assert.throws(()=>resumeGreetingActivities(scope(locale,legacyGreetingRevision,"practice",1,[99])),/ordinal/);
 assert.throws(()=>resumeGreetingActivities(scope(locale,legacyGreetingRevision,"practice",15,null,16)),/position/);
 assert.throws(()=>resolveGreetingActivities(locale,"unknown","practice"),/unknown content/);
 assert.throws(()=>resumeGreetingActivities({...scope(locale,legacyGreetingRevision,"practice",15),phase_id:"island.courtesy"}),/wrong route/);
});
test("private key compiler not imported by learner or active route",()=>{
 for(const path of ["IslandStudy.tsx","LearnerApp.tsx","lib/early-island.ts","lib/worlds/island/greet-next.ts"]){
  const content=readFileSync(new URL("../src/"+path,import.meta.url),"utf8");
  assert.doesNotMatch(content,/greeting-revision/);
 }
});
