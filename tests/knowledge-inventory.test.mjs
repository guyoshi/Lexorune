import {test} from "node:test";
import assert from "node:assert/strict";
import {knowledgeInventory} from "../src/lib/knowledge-inventory.ts";
test("separates locales and deduplicates unit IDs while preserving forms, consumers and unresolved references",()=>{
 const v=(locale,form,classification="core")=>({language:{locale},units:[{id:"hello",form,aliases:[form],senses:["greeting"],classification}],steps:[{chunkIds:["hello","missing"],introduces:["hello"],modalities:["speaking"]}]});
 const r=knowledgeInventory([{lessonId:"a",variants:[v("en-GB","hello"),v("es-ES","hola")]},{lessonId:"b",variants:[v("en-GB","hi","reinforcement")]}]);
 assert.equal(r.units.length,2);
 assert.deepEqual(r.units[0].forms,["hello","hi"]);
 assert.deepEqual(r.units[0].usedIn,["a","b"]);
 assert.equal(r.units[0].core,true);
 assert.deepEqual(r.multipleForms,["en-GB:hello"]);
 assert.equal(r.unresolved.length,3);
});
