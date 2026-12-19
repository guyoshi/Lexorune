import test from "node:test";
import assert from "node:assert/strict";
import {planPhaseLessons,practiceDependencies} from "../src/lib/adaptive-lesson-plan.ts";
import {islandReferenceLessons,referenceActivities} from "../src/lib/worlds/island/reference-lessons.ts";
import {contextualGreetingActivities} from "../src/lib/worlds/island/greeting-activities.ts";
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

import {personalisedSituationalCue} from "../src/lib/personalised-lesson-context.ts";
import {lessonSituationalCue} from "../src/lib/worlds/island/reference-situational-cues.ts";
import {referenceFeedback} from "../src/lib/worlds/island/reference-feedback.ts";
const greetingFeedback=(a,v,answer,receipt)=>referenceFeedback(a,v,answer,receipt,"island.greet");
test("greeting personalisation keeps every communicative cue and independent assessment unchanged",()=>{
 for(const locale of variants)for(const mode of ["practice","transfer","retention"]){
  for(const a of contextualGreetingActivities(locale,mode)){
   const cue=lessonSituationalCue("island.greet",a.chunk.id,locale,mode,a.kind,a.id.endsWith(".extra"));
   for(const goal of ["travel","work","study","culture","other"]){
    const personalised=personalisedSituationalCue({goal,detail:""},cue,mode,a.chunk.id);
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

import {phaseLessonSchedule} from "../src/lib/adaptive-lesson-plan.ts";
import {readFileSync} from "node:fs";
test("adaptive schedule accounts for all unfinished authored lessons and excludes other phases",()=>{
 for(const locale of variants)for(const goal of ["travel","work","study","other"]){
  const ids=["island.greet",...islandReferenceLessons.map(l=>l.id)];
  const phases=["island.greet",...new Set(islandReferenceLessons.map(l=>l.phase))];
  const known=new Set(),progress=ids.map(id=>({id,started:false,practiced:false}));
  for(const phase of phases){
   const phaseIds=ids.filter(id=>id==="island.greet"?phase===id:islandReferenceLessons.find(l=>l.id===id)?.phase===phase);
   const completed=new Set();
   while(completed.size<phaseIds.length){
    const schedule=phaseLessonSchedule(phase,locale,ids,progress,[...known],[],{goal,detail:""},now);
    assert.equal(schedule.remaining,phaseIds.length-completed.size);
    assert.deepEqual([...schedule.eligible,...schedule.blocked.map(b=>b.id)].sort(),phaseIds.filter(id=>!completed.has(id)).sort());
    assert.ok(schedule.recommended,locale+":"+phase+" missing "+JSON.stringify(schedule.blocked));
    assert.ok(completed.add(schedule.recommended));
    const bank=schedule.recommended==="island.greet"?contextualGreetingActivities(locale,"practice"):referenceActivities(schedule.recommended,locale,"practice");
    for(const id of practiceDependencies(bank).teaches)known.add(id);
    progress.find(p=>p.id===schedule.recommended).practiced=true;
   }
   assert.equal(phaseLessonSchedule(phase,locale,ids,progress,[...known],[],undefined,now).remaining,0);
  }
  assert.ok(progress.every(p=>p.practiced));
 }
});
test("server schedule reads scoped rows only after verifying available phase; client never uses it for official approval",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const server=read("supabase/functions/island-revised-learning/index.ts");
 assert.ok(server.includes('.eq("user_id",uid)'));assert.ok(server.includes('target_locale:locale,contract'));
 assert.ok(server.indexOf('return reply({error:"phase_locked"},403)')<server.indexOf("const schedule=phaseLessonSchedule("));
 assert.ok(server.includes("memoryProjection(r.lesson_id,locale,r.state as State)"));
 const client=read("src/IslandRevisedLessons.tsx");
 assert.ok(client.includes("schedule.eligible.includes(p.id)"));
 assert.ok(client.includes("lessons.every(x=>fullyDone(x.id))"));
 assert.ok(client.includes("officialStageAction(ready,official)"));
});
