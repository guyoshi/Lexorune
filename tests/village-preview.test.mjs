import {loadCurriculum} from "../scripts/curriculum-data.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {villageRoute,villageExamples,villageEligible,villageLibrary,villageSpaces,villageRoutePath,villageSidePath,villageGuardianPoint} from "../src/lib/village-preview.ts";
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
 const css=readFileSync(new URL("../src/village-preview.css",import.meta.url),"utf8"),src=readFileSync(new URL("../src/lib/village-learner-map-config.tsx",import.meta.url),"utf8")+readFileSync(new URL("../src/WorldLearnerMap.tsx",import.meta.url),"utf8");
 assert.match(css,/\.village-map\{[^}]*width:max\(100%,1150px\)/);
 assert.match(src,/if\(!unlocked\)return/);
 assert.match(src,/spaces.map\(s=>\{/);assert.match(src,/villageSpaces.filter/);
 assert.match(src,/visible.map\(p=>/);
});


test("Village painting is a separate optimised WebP behind the shared route layers",()=>{
 const art=readFileSync(new URL("../public/worlds/02-village/map/map.webp",import.meta.url));
 const landscape=readFileSync(new URL("../src/VillageLandscape.tsx",import.meta.url),"utf8");
 const preview=readFileSync(new URL("../src/VillagePreview.tsx",import.meta.url),"utf8");
 const learner=readFileSync(new URL("../src/lib/village-learner-map-config.tsx",import.meta.url),"utf8")+readFileSync(new URL("../src/WorldLearnerMap.tsx",import.meta.url),"utf8");
 assert.equal(art.toString("ascii",0,4),"RIFF");assert.equal(art.toString("ascii",8,12),"WEBP");assert.ok(art.length<800_000);
 assert.match(landscape,/src="\/worlds\/02-village\/map\/map\.webp"/);
 assert.match(landscape,/width=\{1600\} height=\{760\}/);
 for(const src of [preview,learner]){
  assert.match(src,/<VillageLandscape\/>[\s\S]*className="village-map-paths"/);
  assert.match(src,/d=\{villageRoutePath\(/);assert.match(src,/d=\{villageSidePath\(/);
 }
 assert.match(learner,/villageSpaces.filter/);
 assert.deepEqual(villageSpaces.find(s=>s.kind==="library").xy,[15.7,22.8]);
 assert.deepEqual(villageSpaces.find(s=>s.kind==="cinema").xy,[47.25,23.7]);
});
test("Painted routes retain all official edges, optional endpoints and tap separation",()=>{
 for(const locale of variants){
  const route=villageRoute(locale);
  const pts=[...route,...villageSpaces,villageGuardianPoint];
  for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
   const [x,y]=pts[i].xy,[a,b]=pts[j].xy;
   assert.ok(Math.hypot((x-a)*11.5,(y-b)*5.4625)>=44,"marker tap targets overlap");
  }
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],trail=villageRoutePath([a,b]);
   assert.ok(trail.startsWith("M"+a.xy.join(" ")));
   assert.ok(trail.endsWith(b.xy.join(" ")));
  }
  assert.equal(villageRoutePath(route.slice(0,1)),"");
  for(const s of villageSpaces)assert.ok(villageSidePath(s.id).endsWith(s.xy.join(" ")));
 }
});
