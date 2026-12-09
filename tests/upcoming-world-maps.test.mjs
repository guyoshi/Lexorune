import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {upcomingRoute,upcomingWorlds,upcomingTrails,forestPortal} from "../src/lib/upcoming-world-maps.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("both previews use exact planned phase IDs and order for all four locales",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
 const plan=JSON.parse(read("curriculum/planning/"+locale.slice(0,2)+"-prea1-b2.json"));
 for(const world of ["forest","city"]){
 const route=upcomingRoute(world,locale),expected=plan.worlds.find(w=>w.id===world).phases;
 assert.deepEqual(route.map(p=>p.id),expected.map(p=>p.id));assert.equal(route.length,9);
 assert.equal(new Set(route.map(p=>p.xy.join(","))).size,9);
 for(const p of route)assert.ok(p.xy.every(x=>x>0&&x<100));
 for(const extra of upcomingWorlds[world].extras){assert.ok(route.some(p=>p.id===extra.anchor));assert.ok(extra.xy.every(x=>x>0&&x<100));}
 for(const trail of upcomingTrails[world])for(const point of trail)assert.ok(point.every(x=>x>=0&&x<=100));
 }
 }
 assert.equal(forestPortal.status,"proposal-not-approved");
});
test("optional spaces match editorial facilities; Studio preview is not a learner route",()=>{
 const editorial=JSON.parse(read("curriculum/planning/cultural-postcard-editorial.json"));
 for(const world of ["forest","city"]){
 for(const x of upcomingWorlds[world].extras.filter(p=>!p.proposedAnchor)){
 const e=[...editorial.units,...editorial.facilities].find(y=>y.id===x.id);assert.ok(e);assert.equal(x.anchor,e.anchor);
 }
 }
 assert.match(read("src/Studio.tsx"),/<UpcomingWorldPreview\/>/);
 assert.doesNotMatch(read("src/AdventureView.tsx"),/UpcomingWorldPreview/);
 assert.doesNotMatch(read("src/UpcomingWorldPreview.tsx"),/supabase|onStudy|rpc\(/);
});
