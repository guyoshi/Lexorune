import {test} from "node:test";
import assert from "node:assert/strict";
import {knowledgeInventory} from "../src/lib/knowledge-inventory.ts";
test("separates locales and deduplicates unit IDs while preserving forms, consumers and unresolved references",()=>{
 const v=(locale,form,classification="core")=>({language:{locale},units:[{id:"hello",form,aliases:[form],senses:["greeting"],classification,source:"fixture",meaning:{"pt-BR":"olá"},function:{"pt-BR":"cumprimento"}}],steps:[{id:"s",stage:"learn",purpose:"practice",chunkIds:["hello","missing"],introduces:["hello"],modalities:["speaking"]}]});
 const r=knowledgeInventory([{lessonId:"a",revision:"r1",prerequisiteLessons:[],variants:[v("en-GB","hello"),v("es-ES","hola")]},{lessonId:"b",revision:"r1",prerequisiteLessons:["a"],variants:[v("en-GB","hi","reinforcement")]}]);
 assert.equal(r.units.length,2);
 assert.deepEqual(r.units[0].forms,["hello","hi"]);
 assert.deepEqual(r.units[0].usedIn,["a","b"]);
 assert.equal(r.units[0].core,true);
 assert.deepEqual(r.multipleForms,["en-GB:hello"]);
 assert.equal(r.unresolved.length,3);
 assert.equal(r.units[0].consumers.length,2);
 assert.equal(r.units[0].definitions[0].source,"fixture");
 assert.deepEqual(r.lessons[0].requiredBefore,["missing"]);
 assert.deepEqual(r.lessons[0].introducedIds,["hello"]);
});
