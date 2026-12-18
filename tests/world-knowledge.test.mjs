import test from "node:test";import assert from "node:assert/strict";
import {worldKnowledge,knowledgeStatus,catalogueAdmission,coreKnowledgeIds,collectionRows,collectionSeenKey} from "../src/lib/world-knowledge.ts";
import {planLessonReview} from "../src/lib/review.ts";
import {extraCatalogue} from "../src/lib/expression-extras.ts";
import {readFileSync} from "node:fs";
const date=new Date("2026-12-08T10:00:00Z");
test("world inventory distinguishes unobserved, covers current variants and never exposes unrevealed optional expressions",()=>{
 for(const v of ["en-GB","en-US","es-ES","es-MX"]){
 const a=worldKnowledge("island",v,"pt-BR"),ids=a.map(x=>x.id);
 assert.ok(a.length>=164);assert.equal(ids.length,new Set(ids).size);
 assert.ok(a.every(x=>x.phrase&&x.meaning&&x.aliases.length&&!x.optional));
 assert.ok(a.some(x=>x.id==="hello"));assert.ok(a.some(x=>x.id.includes("-freq-")));
 assert.equal(knowledgeStatus(a,[],[]).get("hello"),"unobserved");
 assert.equal(knowledgeStatus(a,[],[],[],date,["hello"]).get("hello"),"learn");
 assert.deepEqual(worldKnowledge("village",v,"pt-BR"),[]);
 const extra=extraCatalogue(v)[0];assert.ok(!ids.includes(extra.id));
 assert.ok(worldKnowledge("island",v,"pt-BR",[extra.id]).some(x=>x.id===extra.id&&x.optional));
 }
});
test("browsing or skipping does not admit items; actual recognition and a writing error lead to normal reinforcement",()=>{
 const known=new Set(),eligible=coreKnowledgeIds(),base={item_id:"hello",modality:"recognition",result:"correct",created_at:date.toISOString(),id:"a"};
 catalogueAdmission(known,[],eligible);assert.equal(known.size,0);
 catalogueAdmission(known,[{...base,result:"incorrect"},{...base,item_id:"invented"}],eligible);assert.equal(known.size,0);
 catalogueAdmission(known,[base],eligible);assert.deepEqual([...known],["hello"]);
 const err={...base,id:"b",modality:"writing",result:"incorrect",created_at:new Date(date.getTime()+1000).toISOString()};
 const now=new Date(date.getTime()+86400000);
 assert.equal(knowledgeStatus(worldKnowledge("island","en-GB","pt-BR"),[...known],[base,err],[],now).get("hello"),"reinforce");
 assert.ok(planLessonReview([...known],[base,err],now,15).some(x=>x.item_id==="hello"&&x.modality==="writing"));
 assert.equal(planLessonReview([],[],now,15).length,0);
});
test("catalogue practice writes independent review receipts, not gates or progress",()=>{
 const p=readFileSync(new URL("../src/WorldKnowledge.tsx",import.meta.url),"utf8"),h=readFileSync(new URL("../src/lib/lesson-history.ts",import.meta.url),"utf8");
 assert.match(p,/\.from\("lesson_review_attempts"\)\.insert/);
 assert.match(p,/record\("recognition",value===item.id\?"correct":"incorrect"\)/);
 assert.match(p,/writingFeedback\(value,item.aliases,variant\)/);
 assert.doesNotMatch(p,/approve_phase|locale_phase_approvals|island_study_receipts|world_approvals|\.rpc\(/);
 assert.match(h,/catalogueAdmission\(known,attempts,eligible\)/);
});

test("world catalogue has explicit map return, Escape and one active overlay",()=>{const p=readFileSync(new URL("../src/WorldKnowledge.tsx",import.meta.url),"utf8"),a=[readFileSync(new URL("../src/AdventureView.tsx",import.meta.url),"utf8"),readFileSync(new URL("../src/AdventureMap.tsx",import.meta.url),"utf8")].join("\n");assert.match(p,/back-chevron" onClick=\{\(\)=>\{if\(selected\)/);assert.match(p,/knowledge-return" onClick=\{close\}/);assert.match(p,/event.key!=="Escape"/);assert.match(p,/const close=\(\)=>\{player.current.stop\(\);onExit\(\);\}/);assert.equal((a.match(/if\(knowledgeWorld\)return <WorldKnowledge/g)??[]).length,1);assert.match(a,/onExit=\{\(\)=>\{setKnowledgeWorld\(null\);journey.retry\(\);\}\}/);});

test("undiscovered collection slots cannot leak through search or practice; markers scoped per adventure and locale",()=>{const items=worldKnowledge("island","es-ES","en-GB"),known=["hello"],rows=collectionRows(items,known,"all","");assert.equal(rows.length,items.length);assert.equal(rows.filter(x=>x.item).length,1);assert.equal(rows.find(x=>x.item)?.item.id,"hello");assert.equal(collectionRows(items,known,"all","gracias").length,0);assert.ok(collectionRows(items,known,"unobserved","").every(x=>x.item===null));assert.equal(collectionRows(items,known,"known","").length,1);assert.notEqual(collectionSeenKey("a","es-ES","island"),collectionSeenKey("a","es-MX","island"));const ui=readFileSync(new URL("../src/WorldKnowledge.tsx",import.meta.url),"utf8");assert.match(ui,/item=\{selected\} items=\{revealed\}/);assert.match(ui,/knowledge-locked/);assert.match(ui,/knowledge-new-dot/);});
