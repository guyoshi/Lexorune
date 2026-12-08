import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {villageRoute,villageExamples,villageEligible,villageLibrary,villageSpaces} from "../src/lib/village-preview.ts";
const variants=["en-GB","en-US","es-ES","es-MX"];
for(const locale of variants)test("World 2 preview matches official route: "+locale,()=>{
 const lang=locale.slice(0,2);
 const official=JSON.parse(readFileSync(new URL("../curriculum/planning/"+lang+"-prea1-b2.json",import.meta.url),"utf8")).worlds.find(x=>x.id==="village");
 const route=villageRoute(locale);
 assert.deepEqual(route.map(x=>x.id),official.phases.map(x=>x.id));
 assert.equal(route.length,lang==="en"?9:10);
 for(const p of route){const examples=villageExamples(p,locale);assert.ok(examples.length>=3);assert.equal(new Set(examples.map(x=>x.target)).size,examples.length);for(const n of p.xy)assert.ok(n>0&&n<100);}
 for(const s of villageSpaces)assert.ok(route.some(p=>p.id===s.parent));
});
test("Library is empty and needs profile plus pack",()=>{
 assert.equal(villageLibrary.books.length,0);
 assert.equal(villageEligible(villageLibrary.parent,["village.profile"],false),false);
 assert.equal(villageEligible(villageLibrary.parent,["village.home"],true),false);
 assert.equal(villageEligible(villageLibrary.parent,["village.profile"],true),true);
 assert.equal(villageSpaces.length,5);
});
test("Studio preview has no server persistence or public course activation",()=>{
 const src=readFileSync(new URL("../src/VillagePreview.tsx",import.meta.url),"utf8");
 assert.doesNotMatch(src,/supabase|localStorage|world_approvals/);
 assert.match(src,/playSfx\("discovery"\)/);
 assert.match(src,/Simular aprovação da fase/);
 const studio=readFileSync(new URL("../src/Studio.tsx",import.meta.url),"utf8");
 assert.match(studio,/section==="lessons"&&<><EarlyIslandLab embedded\/><VillagePreview\/>/);
});
