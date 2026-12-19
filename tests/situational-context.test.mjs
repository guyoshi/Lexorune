import test from "node:test";import assert from "node:assert/strict";
import {contextualGreetingActivities,contextualGreetingRevision} from "../src/lib/worlds/island/greeting-activities.ts";
import {authoredSituationalCues,lessonSituationalCue,lessonSituationalMeaningCue} from "../src/lib/worlds/island/reference-situational-cues.ts";
import {situationalCue,situationalMeaningCue,situationalCueLabel} from "../src/lib/situational-context.ts";
import {compactGreetingActivities} from "../src/lib/worlds/island/greet-next.ts";
import {createRevisionPreview,parseRevisionRun,sendRevisionReceipt} from "../src/lib/study/revision-player.ts";
import {resolveGreetingActivities,resumeGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {target} from "../src/lib/early-island.ts";
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("contextual reference: four modalities, no extra vocabulary, preview only "+locale,async()=>{
 const practice=contextualGreetingActivities(locale,"practice"),old=compactGreetingActivities(locale,"practice"),ids=new Set(practice.map(a=>a.chunk.id));
 assert.equal(practice.length,old.length);assert.deepEqual([...ids],[...new Set(old.map(a=>a.chunk.id))]);
 for(const mode of ["transfer","retention"]){const bank=contextualGreetingActivities(locale,mode);assert.deepEqual(new Set(bank.map(a=>a.kind)),new Set(["listen","choose","repeat","recall"]));assert.deepEqual(new Set(bank.map(a=>a.chunk.id)),ids);assert.equal(new Set(bank.map(a=>a.id)).size,bank.length);for(const a of bank){assert.ok(a.options.every(o=>ids.has(o.id)));if(a.options.length)assert.equal(new Set(a.options.map(o=>situationalCueLabel(lessonSituationalMeaningCue("island.greet",o.id,locale),"pt-BR"))).size,a.options.length);}}
 if(locale.startsWith("es")){const oral=contextualGreetingActivities(locale,"transfer").find(a=>a.id.endsWith(".extra"));assert.equal(lessonSituationalCue("island.greet",oral.chunk.id,locale,"transfer",oral.kind,true).action,"leave");}
 assert.throws(()=>resolveGreetingActivities(locale,contextualGreetingRevision,"practice"),/unknown content/);
 const p=createRevisionPreview(locale,()=>Date.parse("2026-12-10T09:00:00Z"),"contextual"),t=p.transport;
 async function finish(mode){let r=await t.start(mode);assert.throws(()=>parseRevisionRun(r,locale));while(!r.completed_at){const a=resumeGreetingActivities(r)[r.cursor],value=a.kind==="discover"?"continue":a.kind==="repeat"?"skip":a.kind==="listen"?"read:"+a.chunk.id:a.kind==="choose"?a.chunk.id:target(a.chunk,locale);r=(await sendRevisionReceipt(t,r,{id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:a.id},value)).run;}return t.get(r);}
 await finish("practice");const detail=await finish("transfer");assert.equal(detail.run.passed,true);assert.ok(detail.receipts.some(r=>r.observed_modality==="speaking-skipped"&&r.result==="ungraded"));assert.ok(detail.receipts.some(r=>r.observed_modality==="reading"));assert.ok(!detail.receipts.some(r=>r.observed_modality==="listening"));p.simulateDay();await finish("retention");
});

test("any reference lesson can declare situational cues as data",()=>{
 // Synthetic lesson fixture: declaration is pure data, no lesson-owned code.
 const cues={
  "synthetic-arrive":{scenes:["station","cafe","street"],hours:["07:30","12:00","18:45"],action:"arrive"},
  "synthetic-night":{scenes:["cafe","meetup","information"],hours:["21:00","22:00","23:00"],night:true,
   action:[{locale:"es",kind:"recall",action:"leave"},{action:"arrive"}],
   meaningAction:[{locale:"es",action:"night"},{action:"arrive"}]}
 };
 assert.deepEqual(situationalCue(cues,"synthetic-arrive","en-GB","practice","recall"),{scene:"station",hour:"07:30",action:"arrive"});
 assert.deepEqual(situationalCue(cues,"synthetic-arrive","es-ES","retention","repeat"),{scene:"street",hour:"18:45",action:"arrive"});
 assert.deepEqual(situationalCue(cues,"synthetic-night","es-ES","transfer","recall"),{scene:"meetup",hour:"22:00",action:"leave",night:true});
 assert.deepEqual(situationalCue(cues,"synthetic-night","en-GB","transfer","recall"),{scene:"meetup",hour:"22:00",action:"arrive",night:true});
 assert.equal(situationalMeaningCue(cues,"synthetic-night","es-ES").action,"night");
 assert.equal(situationalCueLabel(situationalCue(cues,"synthetic-arrive","en-GB","practice","recall"),"pt-BR"),"07:30 · Chegada");
 // Undeclared chunks and lessons get no cue: the lesson keeps its scene only.
 assert.equal(situationalCue(cues,"undeclared","en-GB","practice","recall"),undefined);
 assert.equal(lessonSituationalCue("island.courtesy.1","thanks","en-GB","practice","recall"),undefined);
 assert.deepEqual(Object.keys(authoredSituationalCues),["island.greet"]);
});
test("Cumprimentos authored cue data is preserved exactly",()=>{
 const cue=(id,locale,mode,kind,extra)=>lessonSituationalCue("island.greet",id,locale,mode,kind,extra);
 assert.deepEqual(cue("hello","en-GB","practice","choose"),{scene:"meetup",action:"meet"});
 assert.deepEqual(cue("morning","en-GB","practice","recall"),{scene:"bakery",hour:"08:00",action:"arrive"});
 assert.deepEqual(cue("morning","es-ES","transfer","listen"),{scene:"information",hour:"09:00",action:"arrive"});
 assert.deepEqual(cue("greet-afternoon","en-US","retention","choose"),{scene:"station",hour:"16:00",action:"arrive"});
 assert.deepEqual(cue("greet-evening","en-GB","transfer","repeat"),{scene:"cafe",hour:"21:00",action:"arrive",night:true});
 assert.deepEqual(cue("greet-night","en-GB","practice","choose"),{scene:"cafe",hour:"22:00",action:"leave",night:true});
 assert.deepEqual(cue("greet-night","es-ES","practice","choose"),{scene:"cafe",hour:"22:00",action:"arrive",night:true});
 assert.deepEqual(cue("greet-night","es-ES","practice","recall"),{scene:"cafe",hour:"22:00",action:"leave",night:true});
 assert.deepEqual(cue("greet-night","es-MX","retention","repeat"),{scene:"information",hour:"23:00",action:"leave",night:true});
 assert.deepEqual(cue("greet-night","es-ES","transfer","repeat",true),{scene:"meetup",hour:"21:00",action:"leave",night:true});
 assert.deepEqual(cue("bye","es-ES","retention","recall"),{scene:"street",action:"leave"});
 assert.deepEqual(cue("greet-day","en-GB","practice","repeat"),{scene:"cafe",hour:"10:00",action:"wish"});
 assert.equal(lessonSituationalMeaningCue("island.greet","greet-night","es-ES").action,"night");
 assert.equal(lessonSituationalMeaningCue("island.greet","greet-night","en-GB").action,"leave");
 assert.equal(situationalCueLabel(cue("greet-day","en-GB","practice","repeat"),"en-GB"),"10:00 · Wish a good day");
});
