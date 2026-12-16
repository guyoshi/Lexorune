import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {firstJourney} from "../src/lib/journey-map.ts";
import {cameraPosition,firstJourneyIds,lexolandSize,worldLandmarks,worldRoutes} from "../src/lib/lexoland-map.ts";

test("every first-journey world has one in-bounds landmark and a continuous route",()=>{
 assert.deepEqual(firstJourneyIds,firstJourney.map(w=>w.id));
 assert.deepEqual(Object.keys(worldLandmarks).sort(),firstJourneyIds.toSorted());
 assert.equal(worldRoutes.length,firstJourneyIds.length-1);
 for(const [i,route] of worldRoutes.entries()){
  assert.equal(route.from,firstJourneyIds[i]);assert.equal(route.to,firstJourneyIds[i+1]);
  assert.match(route.d,/^M\d+ \d+ /);assert.ok(route.d.length>30);
 }
 assert.deepEqual(worldRoutes.filter(r=>r.kind==="sea").map(r=>r.from),["island","workshop","debate"]);
 for(const point of Object.values(worldLandmarks)){
  assert.ok(point.x>0&&point.x<lexolandSize.width&&point.y>0&&point.y<lexolandSize.height);
 }
 const image=statSync(new URL("../public/worlds/atlas/map.webp",import.meta.url));
 assert.ok(image.size>100_000&&image.size<800_000,"the map should retain detail without a multi-megabyte download");
});

test("camera keeps the selected point in view and clamps near all four edges",()=>{
 for(const scale of [.68,.84,1,1.22])for(const point of Object.values(worldLandmarks)){
  const {left,top}=cameraPosition(point,scale,360,450);
  assert.ok(left>=0&&top>=0);
  assert.ok(left<=lexolandSize.width*scale-360&&top<=lexolandSize.height*scale-450);
  assert.ok(point.x*scale>=left&&point.x*scale<=left+360);
  assert.ok(point.y*scale>=top&&point.y*scale<=top+450);
 }
});

test("world selection is a visible state separate from server-approved access",()=>{
 const atlas=readFileSync(new URL("../src/WorldAtlas.tsx",import.meta.url),"utf8");
 assert.match(atlas,/aria-pressed=\{active\}/);
 assert.match(atlas,/active\?"selected":""/);
 assert.match(atlas,/here\?"Mundo atual":"Em prepara/);
 assert.match(atlas,/prefers-reduced-motion|reducedMotion\(\)/);
 assert.ok(!atlas.includes("onStudy("),"atlas cannot open an unimplemented lesson");
});
