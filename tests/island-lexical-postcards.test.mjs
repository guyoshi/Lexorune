import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {lexicalSets,lexicalCatalogue,lexicalEntries,isLexicalItemId} from "../src/lib/island-lexical.ts";
import {earlyPhases,target} from "../src/lib/early-island.ts";
import {extraStages,postcardStages,extraItems,extraItemId,eligibleExtras,extraChoiceSet,postcardSource} from "../src/lib/expression-extras.ts";
import {planLessonReview} from "../src/lib/review.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const locales=["en-GB","en-US","es-ES","es-MX"];
test("64 authored lexical units per locale with explicit models, valid parent stages, and no duplicate IDs",()=>{
 const all=new Set();
 assert.equal(lexicalSets.length,11);
 for(const set of lexicalSets){assert.ok(earlyPhases.some(p=>p.id===set.phase&&p.chunks.length));assert.ok(set.rows.length>=5&&set.rows.length<=6);}
 for(const v of locales){const entries=lexicalCatalogue(v);assert.equal(entries.length,64);assert.equal(new Set(entries.map(e=>e.phrase)).size,64);
 for(const e of entries){assert.ok(e.meaning.every(Boolean));assert.ok(e.example.includes(e.phrase)||e.id.endsWith("-one")||e.id.endsWith("-afternoon")||e.id.endsWith("-night")||e.id.endsWith("-friend")||e.id.endsWith("-today")||e.id.endsWith("-tomorrow")||e.id.endsWith("-favour")||e.id.endsWith("-permission")||e.id.endsWith("-question")||e.id.endsWith("-speak")||e.id.endsWith("-listen")||e.id.endsWith("-hungry")||e.id.endsWith("-thirsty")||e.id.endsWith("-cold")||e.id.endsWith("-hot")||e.id.endsWith("-coffee")||e.id.endsWith("-juice")||e.id.endsWith("-call")||e.example.toLowerCase().includes(e.phrase.toLowerCase()),e.id);assert.ok(e.aliases.includes(e.phrase));assert.ok(isLexicalItemId(e.id));assert.ok(!all.has(e.id));all.add(e.id);}
 }
 assert.equal(all.size,256);
 assert.equal(lexicalCatalogue("es-MX").find(e=>e.id.endsWith("-juice")).phrase,"jugo");
 assert.equal(lexicalCatalogue("en-US").find(e=>e.id.endsWith("-surname")).phrase,"last name");
 assert.ok(lexicalCatalogue("es-MX").filter(e=>e.setId.startsWith("numbers")).every(e=>!e.example.includes("billete")));
});
test("postcards do not change phase gates and every locale has three distinct taught choices and a source",()=>{
 assert.equal(postcardStages.length,2);
 for(const s of postcardStages)for(const v of locales){assert.ok(postcardSource(s.id,v)?.startsWith("https://"));assert.equal(extraItems(s,v).length,3);for(let i=0;i<3;i++){const o=extraChoiceSet(s,i,v);assert.equal(o.length,3);assert.equal(o.filter(x=>x.correct).length,1);assert.equal(new Set(o.map(x=>x.text[0])).size,3);assert.equal(new Set(o.map(x=>x.text[1])).size,3);}}
 assert.equal(eligibleExtras([{id:"island.identify",state:"approved"}],false).length,0);
 assert.ok(eligibleExtras([{id:"island.identify",state:"approved"}],true).some(s=>s.id==="island.postcard.02"));
});
test("lexical evidence remains separate from core and enters automatic review at 24 hours",()=>{
 const id=lexicalCatalogue("en-GB")[0].id,first={id:"first",item_id:id,modality:"recognition",result:"correct",created_at:"2026-12-08T10:00:00Z"};
 assert.deepEqual(planLessonReview([id],[first],new Date("2026-12-09T09:59:59.999Z"),15,[],false,undefined,{dueOnly:true}),[]);
 assert.deepEqual(planLessonReview([id],[first],new Date("2026-12-09T10:00:00Z"),15,[],false,undefined,{dueOnly:true}),[{item_id:id,modality:"recognition"}]);
 const ui=read("src/LexicalPractice.tsx");assert.match(ui,/setMode\("recognise"\)/);assert.match(ui,/setMode\("write"\)/);assert.match(ui,/error_kind=grade==="note"\?"spelling":null/);assert.doesNotMatch(ui,/locale_phase_approvals|approve_phase/);
 assert.match(read("src/IslandStudy.tsx"),/if\(lexicalOpen\)return <LexicalPractice/);
 assert.match(read("src/lib/lesson-history.ts"),/lexicalCatalogue\(variant\)/);
});
