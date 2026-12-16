import test from "node:test";import assert from "node:assert/strict";
import {hazelBooks} from "../src/lib/collections/hazel-books.ts";
import {validCollectionItem} from "../src/lib/collections/model.ts";
test("2 histórias × 3 variantes, todos válidos, sem es-MX",()=>{
 assert.equal(hazelBooks.length,6);
 for(const b of hazelBooks){assert.ok(validCollectionItem(b),b.id);assert.notEqual(b.locale,"es-MX");assert.equal(b.pages.length,7);assert.equal(b.questions.length,3);assert.ok(b.requiredPhases.some(p=>p.startsWith("forest.")));}
 assert.deepEqual([...new Set(hazelBooks.map(b=>b.id.replace(/-(en|es)-.*/,"")))].sort(),["hazels-morning","park-day"]);
});
test("glossário só cita fases exigidas e termos presentes no texto",()=>{
 for(const b of hazelBooks)for(const page of b.pages)for(const seg of page)for(const gl of seg.glossary??[]){assert.ok(seg.text.toLowerCase().includes(gl.term.toLowerCase()),b.id+" "+gl.term);if(gl.phaseId)assert.ok(b.requiredPhases.includes(gl.phaseId),b.id+" "+gl.phaseId);}
});
