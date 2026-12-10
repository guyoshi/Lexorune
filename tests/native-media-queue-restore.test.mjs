import test from "node:test";
import assert from "node:assert/strict";
import {researchQueries} from "../src/lib/native-examples.ts";
import {createEditorialDraft,importEditorialDrafts,editorialDraftKey,greetingMediaQueue} from "../src/lib/native-media-research.ts";
const row=researchQueries("es-ES","island.greet","candidate")[0];
const draft=createEditorialDraft(row,"https://example.org/clip","Verify licence and speaker.");
const wrap=drafts=>JSON.stringify({schema:"lexorune-native-editorial-v1",status:"research-only",queue:greetingMediaQueue(),drafts});
test("editorial export can be restored without promoting candidates",()=>{
 assert.ok(draft);
 assert.deepEqual(importEditorialDrafts(wrap([draft,draft])),[draft]);
 assert.equal(importEditorialDrafts(wrap([draft]))[0].approved,false);
 assert.equal(greetingMediaQueue().length,26);
 assert.equal(greetingMediaQueue().filter(x=>x.priority==="first").length,16);
});
test("invalid or tampered drafts fail atomically",()=>{
 for(const bad of [{...draft,approved:true},{...draft,status:"approved"},{...draft,phrase:"not the authored phrase"},{...draft,sourceUrl:"javascript:alert(1)"},{...draft,sourceUrl:"https://person:password@example.org/"},{...draft,revision:"unknown"},{...draft,variant:"unknown"}])assert.equal(importEditorialDrafts(wrap([draft,bad])),null);
 assert.equal(importEditorialDrafts("not JSON"),null);
 assert.equal(importEditorialDrafts(wrap(Array(1001).fill(draft))),null);
 assert.equal(importEditorialDrafts(" ".repeat(2000001)),null);
});
test("distinct curriculum contexts retain distinct editorial identities",()=>{
 assert.notEqual(editorialDraftKey(draft),editorialDraftKey({...draft,variant:"es-MX"}));
});
