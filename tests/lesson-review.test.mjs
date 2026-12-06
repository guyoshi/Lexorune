import test from "node:test";
import assert from "node:assert/strict";
import {lessonBudget,planLessonReview,lessonMemory,lessonKey} from "../src/lib/review.ts";
const now=new Date("2026-12-06T10:00:00Z");
const event=(id,item_id,modality,result,created_at)=>({id,item_id,modality,result,created_at});
test("no undiscovered cards, unique item per warm-up, bounded backlog at all durations",()=>{
 assert.deepEqual(planLessonReview([],[],now,15),[]);
 const ids=Array.from({length:200},(_,i)=>"word-"+i);
 for(const minutes of [5,15,30]){const q=planLessonReview(ids,[],now,minutes);assert.ok(q.length>0&&q.length<=lessonBudget(minutes).cap);assert.equal(new Set(q.map(x=>x.item_id)).size,q.length);assert.ok(q.every(x=>ids.includes(x.item_id)));assert.ok(q.reduce((s,x)=>s+(x.modality==="recognition"?15:30),0)<=lessonBudget(minutes).seconds);}
});
test("failed due card outranks unseen cards, modality is independent",()=>{
 const events=[event("a","help","writing","incorrect","2026-12-01T10:00:00Z"),event("b","help","listening","correct","2026-12-01T10:00:00Z")];
 assert.deepEqual(planLessonReview(["help","water"],events,now,5)[0],{item_id:"help",modality:"writing"});
 const m=lessonMemory(events,now);assert.equal(m.get("help:writing").errors,1);assert.equal(m.get("help:listening").errors,0);assert.equal(m.has("help:recognition"),false);
});
test("duplicate receipt is idempotent and only due or single early warm-up is selected",()=>{
 const e=event("a","hello","writing","correct","2026-12-06T09:59:59Z");
 assert.equal(lessonMemory([e,e],now).get(lessonKey(e)).revision,1);
 assert.equal(planLessonReview(["hello"],[e],now,30).length,1);
});
