import {loadCurriculum} from "../scripts/curriculum-data.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {villageRoute,villageExamples,villageEligible,villageLibrary,villageSpaces} from "../src/lib/village-preview.ts";
const variants=["en-GB","en-US","es-ES","es-MX"];
for(const locale of variants)test("World 2 preview matches official route: "+locale,()=>{
 const lang=locale.slice(0,2);
 const official=loadCurriculum(lang,"village").plan.worlds.find(x=>x.id==="village");
 const route=villageRoute(locale);
 assert.deepEqual(route.map(x=>x.id),official.phases.map(x=>x.id));
 assert.equal(route.length,lang==="en"?9:10);
 for(const p of route){const examples=villageExamples(p,locale);assert.ok(examples.length>=3);assert.equal(new Set(examples.map(x=>x.target)).size,examples.length);for(const n of p.xy)assert.ok(n>0&&n<100);}
 for(const s of villageSpaces)assert.ok(route.some(p=>p.id===s.parent));
});
test("Library and cinema need their respective stages and valid pack",()=>{
 assert.equal(villageLibrary.books.length,0);
 assert.equal(villageEligible(villageLibrary.parent,["village.identity"],false),false);
 assert.equal(villageEligible(villageLibrary.parent,["village.home"],true),false);
 assert.equal(villageEligible(villageLibrary.parent,["village.identity"],true),true);
 assert.equal(villageSpaces.length,7);assert.ok(villageSpaces.some(x=>x.kind==="phonetics"&&x.parent==="village.description"));assert.ok(villageSpaces.some(x=>x.kind==="cinema"&&x.parent==="village.ability"));
});
test("Studio preview has no server persistence or public course activation",()=>{
 const src=readFileSync(new URL("../src/VillagePreview.tsx",import.meta.url),"utf8");
 assert.doesNotMatch(src,/supabase|localStorage|world_approvals/);
 assert.match(src,/playSfx\("discovery"\)/);
 assert.match(src,/Simular aprovação da fase/);
 const studio=readFileSync(new URL("../src/Studio.tsx",import.meta.url),"utf8");
 assert.match(studio,/section==="world-two"&&<StudioWorldCatalogue\b/);
 assert.match(readFileSync(new URL("../src/StudioWorldCatalogue.tsx",import.meta.url),"utf8"),/<VillagePreview\b/);
});

test("Discovery content is locale-specific and sourced; books remain empty",async()=>{
 const {villageExpressions,villagePostcard}=await import("../src/lib/village-discoveries.ts");
 for(const locale of variants){
  for(const id of ["village.extra.01","village.extra.02"]){const list=villageExpressions(id,locale);assert.equal(list.length,id==="village.extra.01"&&locale!=="es-MX"?4:3);for(const x of list){assert.ok(x.text&&x.meaning[0]&&x.meaning[1]&&x.note[0]);}}
  for(const id of ["village.postcard.01","village.postcard.02"]){const p=villagePostcard(id,locale);assert.equal(p.words.length,3);assert.match(p.source,/^https:\/\//);assert.ok(p.fact[0]&&p.fact[1]);}
 }
 assert.notEqual(villageExpressions("village.extra.01","en-GB")[2].text,villageExpressions("village.extra.01","en-US")[2].text);
 assert.notEqual(villageExpressions("village.extra.01","es-ES")[2].text,villageExpressions("village.extra.01","es-MX")[2].text);
});

test("Village shares a wider internal map in Studio and learner view without changing availability",()=>{
 const css=readFileSync(new URL("../src/village-preview.css",import.meta.url),"utf8"),src=readFileSync(new URL("../src/VillageLearnerMap.tsx",import.meta.url),"utf8");
 assert.match(css,/\.village-map\{[^}]*width:max\(100%,1150px\)/);
 assert.match(src,/if\(!unlocked\)return/);
 assert.match(src,/spaces.map\(s=>\{/);assert.match(src,/villageSpaces.filter/);
 assert.match(src,/visible.map\(p=>/);
});


test("Village art is a separate 1600 × 760 image behind unchanged route layers",()=>{
 const art=readFileSync(new URL("../public/worlds/02-village/map/map-rooms-v2.svg",import.meta.url),"utf8");
 const landscape=readFileSync(new URL("../src/VillageLandscape.tsx",import.meta.url),"utf8");
 const preview=readFileSync(new URL("../src/VillagePreview.tsx",import.meta.url),"utf8");
 const learner=readFileSync(new URL("../src/VillageLearnerMap.tsx",import.meta.url),"utf8");
 assert.match(art,/<svg[^>]*width="1600" height="760" viewBox="0 0 1600 760"/);
 assert.match(art,/translate\(288 114\)/); // The library sits beneath its new marker.
 assert.match(landscape,/src="\/worlds\/02-village\/map\/map-rooms-v2\.svg"/);
 assert.match(preview,/<VillageLandscape\/>[\s\S]*className="village-map-paths"/);
 assert.match(learner,/<VillageLandscape\/>[\s\S]*className="village-map-paths"/);
 assert.match(learner,/villageSpaces.filter/);assert.deepEqual(villageSpaces.find(s=>s.kind==="library").xy,[18,15]);
});
