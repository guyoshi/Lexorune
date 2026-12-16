import {loadCurriculum} from "../scripts/curriculum-data.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {upcomingRoute,upcomingWorlds,upcomingTrails,roundedTrail,upcomingTrailPaths,forestPortal,readPreviewFocus,savePreviewFocus,previewPortalCrossing} from "../src/lib/upcoming-world-maps.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("all previews use exact planned phase IDs and order for all four locales",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
 const plan=loadCurriculum(locale.slice(0,2)).plan;
 for(const world of ["forest","city","desert"]){
 const route=upcomingRoute(world,locale),expected=plan.worlds.find(w=>w.id===world).phases;
 assert.deepEqual(route.map(p=>p.id),expected.map(p=>p.id));assert.equal(route.length,world==="desert"?8:9);
 assert.equal(new Set(route.map(p=>p.xy.join(","))).size,route.length);
 for(const p of route)assert.ok(p.xy.every(x=>x>0&&x<100));
 for(const extra of upcomingWorlds[world].extras){assert.ok(route.some(p=>p.id===extra.anchor));assert.ok(extra.xy.every(x=>x>0&&x<100));}
 for(const trail of upcomingTrails[world])for(const point of trail)assert.ok(point.every(x=>x>=0&&x<=100));
 }
 }
 assert.equal(forestPortal.status,"proposal-not-approved");
});
test("optional spaces match editorial facilities; Studio preview is not a learner route",()=>{
 const editorial=JSON.parse(read("curriculum/planning/cultural-postcard-editorial.json"));
 for(const world of ["forest","city","desert"]){
 for(const x of upcomingWorlds[world].extras.filter(p=>!p.proposedAnchor)){
 const e=[...editorial.units,...editorial.facilities].find(y=>y.id===x.id);assert.ok(e);assert.equal(x.anchor,e.anchor);
 }
 }
 assert.match(read("src/Studio.tsx"),/<StudioWorldCatalogue\b/);
 assert.match(read("src/StudioWorldCatalogue.tsx"),/<UpcomingWorldPreview\b/);
 assert.doesNotMatch(read("src/AdventureView.tsx")+read("src/AdventureMap.tsx"),/UpcomingWorldPreview/);
 assert.doesNotMatch(read("src/UpcomingWorldPreview.tsx"),/supabase|onStudy|rpc\(/);
});


test("forest, city and desert paintings are committed alongside island and village maps",()=>{
 for(const world of ["forest","city","desert"]){
  const path="public"+upcomingWorlds[world].src;
  const bytes=readFileSync(new URL("../"+path,import.meta.url));
  assert.ok(bytes.length>100_000,path+" has actual image bytes");
  assert.equal(bytes.toString("ascii",0,4),"RIFF");
  assert.equal(bytes.toString("ascii",8,12),"WEBP");
 }
 assert.ok(readFileSync(new URL("../public/worlds/01-island/map/map.webp",import.meta.url)).length>100_000);
 const villagePath=read("src/VillageLandscape.tsx").match(/src="(\/worlds\/02-village\/map\/map\.webp)"/)?.[1];
 assert.equal(villagePath,"/worlds/02-village/map/map.webp");
 const village=readFileSync(new URL("../public"+villagePath,import.meta.url));
 assert.ok(village.length>100_000);assert.equal(village.toString("ascii",0,4),"RIFF");assert.equal(village.toString("ascii",8,12),"WEBP");
});

test("Studio remembers the selected stage independently per world and locale",()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 savePreviewFocus("forest","en-GB",7,storage);savePreviewFocus("city","en-GB",4,storage);savePreviewFocus("forest","es-ES",2,storage);
 assert.equal(readPreviewFocus("forest","en-GB",storage),7);assert.equal(readPreviewFocus("city","en-GB",storage),4);assert.equal(readPreviewFocus("forest","es-ES",storage),2);assert.equal(readPreviewFocus("city","es-MX",storage),0);
 savePreviewFocus("forest","en-GB",99,storage);assert.equal(readPreviewFocus("forest","en-GB",storage),7);
 assert.ok(previewPortalCrossing("forest",3,4));assert.ok(previewPortalCrossing("forest",4,3));assert.ok(!previewPortalCrossing("city",3,4));
 assert.doesNotMatch(read("src/UpcomingWorldPreview.tsx"),/type="file"|URL.createObjectURL/);
});

test("Desert finishes with the A1 checkpoint and keeps its locale-specific seventh stage",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){const route=upcomingRoute("desert",locale);assert.equal(route[6].id,locale.startsWith("es")?"desert.spelling":"desert.connected");assert.equal(route[7].id,"desert.a1check");}
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 savePreviewFocus("desert","es-ES",7,storage);assert.equal(readPreviewFocus("desert","es-ES",storage),7);assert.equal(readPreviewFocus("forest","es-ES",storage),0);assert.equal(readPreviewFocus("desert","en-GB",storage),0);
 assert.equal(upcomingWorlds.desert.extras.length,5);assert.match(read("src/UpcomingWorldPreview.tsx"),/option value="desert"/);
 const planned=JSON.parse(read("curriculum/planning/expression-extras-prea1-b2.json")).units.filter(x=>x.world==="desert").map(x=>x.id);
 assert.deepEqual(upcomingWorlds.desert.extras.filter(x=>x.kind==="expression").map(x=>x.id),planned);
});

test("rounded trails preserve endpoints and pinned junctions without overshooting",()=>{
 assert.equal(roundedTrail([]),"");
 assert.equal(roundedTrail([[1,2]]),"M1 2");
 const trail=roundedTrail([[0,0],[10,0],[10,10],[20,10]],new Set(["10,10"]),1);
 assert.match(trail,/^M0 0 L/);assert.match(trail,/Q10 0 /);assert.match(trail,/L10 10/);assert.match(trail,/L20 10$/);
 for(const world of ["forest","city","desert"]){
 const paths=upcomingTrailPaths(world);assert.equal(paths.length,upcomingTrails[world].length);
 assert.ok(paths.some(p=>p.includes(" Q")));assert.ok(paths.every(p=>!p.includes("NaN")));
 }
 assert.match(read("src/UpcomingWorldPreview.tsx"),/upcomingTrailPaths\(world\).*<path/);
});
test("desert physical trail network joins all eight phase anchors exactly",()=>{
 const adjacency=new Map(),add=(a,b)=>{if(!adjacency.has(a))adjacency.set(a,new Set());adjacency.get(a).add(b);};
 for(const trail of upcomingTrails.desert)for(let i=1;i<trail.length;i++){
 const a=trail[i-1].join(","),b=trail[i].join(",");add(a,b);add(b,a);
 }
 const route=upcomingRoute("desert","en-GB"),start=route[0].xy.join(","),visited=new Set([start]),queue=[start];
 while(queue.length){for(const node of adjacency.get(queue.shift())??[])if(!visited.has(node)){visited.add(node);queue.push(node);}}
 assert.equal(visited.size,adjacency.size);
 assert.ok(route.every(p=>visited.has(p.xy.join(","))));
 assert.ok(adjacency.get("74,65").size>=3);assert.ok(adjacency.get("63,53").size>=3);
 assert.ok(!adjacency.has("74,63")&&!adjacency.has("69,66"));
});
