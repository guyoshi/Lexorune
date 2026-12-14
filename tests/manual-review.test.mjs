import test from "node:test";import assert from "node:assert/strict";
import {requestManualReview,readManualReview,completeManualReview} from "../src/lib/manual-review.ts";
import {planLessonReview} from "../src/lib/review.ts";
test("manual request deduplicates, survives reload and joins mixed review",()=>{
 const old=globalThis.localStorage,m=new Map();globalThis.localStorage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 try{const a={id:"a",target_locale:"en-GB"},b={...a,target_locale:"es-ES"},known=["hello","morning","bye"];
 assert.deepEqual(requestManualReview(a,"hello",known),["hello"]);assert.deepEqual(requestManualReview(a,"hello",known),["hello"]);assert.deepEqual(requestManualReview(a,"unknown",known),["hello"]);assert.deepEqual(readManualReview(b),[]);
 const q=planLessonReview(known,[],new Date("2026-12-14"),15,[],false,undefined,{dueOnly:true,priorityItems:new Set(readManualReview(a))});assert.equal(q.filter(x=>x.item_id==="hello").length,1);assert.ok(q.some(x=>x.item_id!=="hello"));
 completeManualReview(a,"hello");assert.deepEqual(readManualReview(a),[]);
 }finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;}
});
