import test from "node:test";
import assert from "node:assert/strict";
import {planPhaseLessons,practiceDependencies} from "../src/lib/adaptive-lesson-plan.ts";
import {islandReferenceLessons,referenceActivities} from "../src/lib/worlds/island/reference-lessons.ts";
import {contextualGreetingActivities} from "../src/lib/worlds/island/greeting-context.ts";
import {nextRequiredUnit} from "../src/lib/adaptive-knowledge.ts";
import {curriculumConsumers} from "../src/lib/curriculum-consumers.ts";
import {lessonManifestRegistry} from "../src/lib/lesson-manifests.ts";

const variants=["en-GB","en-US","es-ES"],now=Date.parse("2026-12-15T12:00:00Z");
test("all active lesson practice banks preserve mandatory introductions and eligible distractors",()=>{
 let count=0;
 for(const locale of variants)for(const id of ["island.greet",...islandReferenceLessons.map(l=>l.id)]){
  const bank=id==="island.greet"?contextualGreetingActivities(locale,"practice"):referenceActivities(id,locale,"practice");
  const d=practiceDependencies(bank);
  assert.ok(d.teaches.length>0,id);assert.ok(d.targets.every(k=>d.teaches.includes(k)||d.requiredBefore.includes(k)),id);
  count++;
 }
 assert.equal(count,variants.length*(1+islandReferenceLessons.length));
});
test("different goal profiles can prioritise eligible lessons, but all required lessons remain",()=>{
 for(const locale of variants)for(const goal of ["travel","work","study","other"]){
  const phases=[...new Set(islandReferenceLessons.map(l=>l.phase))];
  for(const phase of phases){
   const ids=islandReferenceLessons.filter(l=>l.phase===phase).map(l=>l.id),progress=ids.map(id=>({id,started:false,practiced:false}));
   // Simulate prior teaching, not human mastery.
   const known=[...new Set(ids.flatMap(id=>practiceDependencies(referenceActivities(id,locale,"practice")).requiredBefore))];
   const expected=new Set(ids);
   while(expected.size){
    const plan=planPhaseLessons(phase,locale,ids,progress,known,[],{goal,detail:""},now);
    assert.ok(plan.length>0,phase);const next=plan[0];assert.ok(expected.delete(next.id));
    progress.find(x=>x.id===next.id).practiced=true;known.push(...next.teaches);
   }
   assert.deepEqual(planPhaseLessons(phase,locale,ids,progress,known,[],undefined,now),[]);
  }
 }
});
test("resume and real difficulties outrank preferences, and unrelated phases are excluded",()=>{
 const phase="island.name",ids=islandReferenceLessons.filter(l=>l.phase===phase).map(l=>l.id),known=ids.flatMap(id=>practiceDependencies(referenceActivities(id,"en-GB","practice")).requiredBefore);
 assert.equal(ids.length,2);
 const progress=ids.map(id=>({id,started:false,practiced:false}));
 const distinct=practiceDependencies(referenceActivities(ids[1],"en-GB","practice")).targets.find(id=>!practiceDependencies(referenceActivities(ids[0],"en-GB","practice")).targets.includes(id));
 assert.ok(distinct);
 const e={id:"wrong",item_id:distinct,modality:"listening",result:"incorrect",created_at:"2026-12-14T12:00:00Z"};
 assert.equal(planPhaseLessons(phase,"en-GB",ids,progress,known,[e],undefined,now)[0].id,ids[1]);
 progress[0].started=true;
 assert.equal(planPhaseLessons(phase,"en-GB",[...ids,"island.greet"],progress,known,[e],undefined,now)[0].id,ids[0]);
 assert.equal(planPhaseLessons("island.greet","en-GB",ids,progress,known,[e],undefined,now).length,0);
});
test("prerequisites inherit an earlier deadline across a chain",()=>{
 const requirement=id=>({id,minimum:"practised"});
 const units=[{id:"urgent",deadline:1,minimum:"practised",prerequisites:[requirement("middle")]},{id:"middle",deadline:8,minimum:"practised",prerequisites:[requirement("base")]},{id:"base",deadline:9,minimum:"practised",prerequisites:[]},{id:"later",deadline:2,minimum:"practised",prerequisites:[]}];
 assert.equal(nextRequiredUnit(units,{},1,new Set(["later"])).id,"base");
 assert.equal(nextRequiredUnit(units,{base:"practised"},1).id,"middle");
});
test("consumer inventory distinguishes explicit knowledge from phase-only coverage",()=>{
 const graph=curriculumConsumers(lessonManifestRegistry.map(x=>x.build()));
 assert.ok(graph.consumers.some(x=>x.kind==="npc"&&x.coverage==="phase-only"));
 assert.ok(graph.consumers.some(x=>x.kind==="library"&&x.coverage==="phase-only"));
 assert.ok(graph.consumers.some(x=>x.kind==="games"&&x.pool?.minimum===3));
 assert.ok(graph.consumers.some(x=>x.kind==="lesson-assessment"));
 assert.ok(graph.phaseUnits.some(x=>x.key==="en-GB:island.greet"&&x.ids.includes("hello")));
 for(const x of graph.unresolvedConsumers)assert.ok(!graph.inventory.units.some(u=>u.locale===x.locale&&u.id===x.id));
});

import {personalisedGreetingCue} from "../src/lib/personalised-lesson-context.ts";
import {greetingContext} from "../src/lib/worlds/island/greeting-context.ts";
import {greetingFeedback} from "../src/lib/worlds/island/greeting-feedback.ts";
test("greeting personalisation keeps every communicative cue and independent assessment unchanged",()=>{
 for(const locale of variants)for(const mode of ["practice","transfer","retention"]){
  for(const a of contextualGreetingActivities(locale,mode)){
   const cue=greetingContext(a.chunk.id,locale,mode,a.kind,a.id.endsWith(".extra"));
   for(const goal of ["travel","work","study","culture","other"]){
    const personalised=personalisedGreetingCue({goal,detail:""},cue,mode,a.chunk.id);
    assert.deepEqual({...personalised,scene:cue.scene},cue);
    if(mode!=="practice")assert.deepEqual(personalised,cue);
   }
  }
 }
});
test("greeting inconclusive feedback does not claim that a student was wrong",()=>{
 const a=contextualGreetingActivities("es-ES","practice").find(a=>a.kind==="recall"&&a.chunk.id==="greet-night")??contextualGreetingActivities("es-ES","practice").find(a=>a.chunk.id==="greet-night");
 assert.ok(a);
 const neutral=greetingFeedback(a,"es-ES","",{result:"incorrect",assessment:{verdict:"inconclusive"}});
 assert.match(neutral.pt,/não significa que você errou/);
});
