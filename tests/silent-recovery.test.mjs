import test from "node:test";
import assert from "node:assert/strict";
import {parseDeferred,separateSpeech} from "../src/lib/silent-mode.ts";
import {recoveredDifficulties} from "../src/lib/learning-recovery.ts";
test("silent queue defers only speaking, deduplicates, retains original modalities",()=>{const q=[{item_id:"hello",modality:"speaking"},{item_id:"hello",modality:"listening"},{item_id:"bye",modality:"writing"}];assert.deepEqual(separateSpeech(q,true),{available:q.slice(1),deferred:["hello"]});assert.deepEqual(separateSpeech(q,false).available,q);assert.deepEqual(parseDeferred(["hello","hello",null,"<>"]),[{item_id:"hello",modality:"speaking"}]);});
test("recognise repeated mistakes only after clean delayed review retests, not exposure or one success",()=>{const base=Date.parse("2026-12-01T10:00:00Z"),day=86400000,now=new Date(base+5*day);const e=(id,result,d)=>({id,item_id:"hello",modality:"listening",result,created_at:new Date(base+d*day).toISOString()});const errors=[e("1","incorrect",0),e("2","incorrect",1)],retests=[e("3","correct",2),e("4","correct",3)];assert.equal(recoveredDifficulties([...errors,...retests],retests,["hello"],now).length,1);assert.equal(recoveredDifficulties([...errors,...retests],retests.slice(0,1),["hello"],now).length,0);assert.equal(recoveredDifficulties([...errors,...retests,e("5","incorrect",4)],retests,["hello"],now).length,0);assert.equal(recoveredDifficulties([...errors,...retests],retests,[],now).length,0);});

import {contextualGreetingActivities} from "../src/lib/worlds/island/greeting-activities.ts";
import {referenceActivities,islandReferenceLessons} from "../src/lib/worlds/island/reference-lessons.ts";
import {assessLessonAnswer} from "../supabase/functions/_shared/lesson-assessment.ts";
import {isSilent,setSilent,deferSpeech,deferredSpeech,clearDeferredSpeech,deferredPriority} from "../src/lib/silent-mode.ts";
test("all current revised lessons across the three active varieties can defer every repetition as unassessed",()=>{
 let count=0,repeatCount=0;
 for(const variant of ["en-GB","en-US","es-ES"]){
  const lessons=[contextualGreetingActivities(variant,"practice"),...islandReferenceLessons.map(l=>referenceActivities(l.id,variant,"practice"))];
  assert.equal(new Set(islandReferenceLessons.map(l=>l.id)).size,islandReferenceLessons.length);assert.equal(lessons.length,1+islandReferenceLessons.length);
  for(const bank of lessons){count++;
   assert.ok(bank.some(a=>a.kind!=="repeat"));
   for(const a of bank.filter(a=>a.kind==="repeat")){repeatCount++;const r=assessLessonAnswer(a,variant,"practice","skip",bank,"practice");assert.equal(r.graded.result,"ungraded");assert.equal(r.observed,"speaking-skipped");assert.equal(r.assessment.verdict,"unassessed");}
  }
 }
 assert.equal(count,3*(1+islandReferenceLessons.length));assert.ok(repeatCount>0);console.log("SILENT_AUDIT",JSON.stringify({lessonVarieties:count,repetitionActivities:repeatCount}));
});
test("local deferred speech is scoped by adventure and variety; only the recovered item is removed",()=>{
 const old=globalThis.localStorage,win=globalThis.window,store=new Map();
 globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
 globalThis.window={dispatchEvent:()=>true};
 try{const a={id:"a",target_locale:"en-GB"},b={id:"b",target_locale:"en-GB"},es={id:"a",target_locale:"es-ES"};assert.equal(setSilent(a,true),true);assert.equal(isSilent(a),true);assert.equal(isSilent(b),false);assert.equal(isSilent(es),false);deferSpeech(a,["hello","bye","hello"]);assert.deepEqual(deferredSpeech(a).map(x=>x.item_id),["hello","bye"]);assert.deepEqual([...deferredPriority(a,["hello"])],["hello:speaking"]);setSilent(a,false);assert.equal(deferredSpeech(a).length,2);clearDeferredSpeech(a,"hello");assert.deepEqual(deferredSpeech(a).map(x=>x.item_id),["bye"]);assert.equal(deferredSpeech(es).length,0);}
 finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;if(win===undefined)delete globalThis.window;else globalThis.window=win;}
});
