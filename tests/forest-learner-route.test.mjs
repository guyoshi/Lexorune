import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {activeWorld,forestUnlocked,villageUnlocked,worldRoute} from "../src/lib/world-route.ts";
import {forestRoute,forestSpacePosition} from "../src/lib/forest-preview.ts";
import {forestStudyPhases} from "../src/lib/forest-study.ts";
const ph=(id,state)=>({id,state});
const island=[..."123456789".split("").map(n=>ph("island.p"+n,"approved")),ph("island.p10","approved"),ph("island.p11","approved"),ph("island.boss","approved")];
const village=["identity","alphabet","profile"].map(n=>ph("village."+n,"approved"));
test("Forest stays closed while the server route has no Forest phases or the Village is unfinished",()=>{
 assert.equal(forestUnlocked([...island,...village]),false);
 assert.equal(forestUnlocked([...island,ph("village.identity","available")]),false);
 assert.equal(activeWorld([...island,...village],"forest.routine"),"village");
});
test("Forest opens when the Village is approved and Forest phases are listed",()=>{
 const route=[...island,...village,ph("forest.routine","available"),ph("forest.thirdperson","preparing")];
 assert.equal(villageUnlocked(route),true);
 assert.equal(forestUnlocked(route),true);assert.equal(activeWorld(route,"forest.routine"),"forest");assert.equal(worldRoute(route,"forest").length,2);
 assert.equal(activeWorld(route,"village.profile"),"village");
});
test("Forest map layout covers every phase of every locale and positions stay in bounds",()=>{
 for(const l of ["en-GB","en-US","es-ES","es-MX"]){
  const layout=forestRoute(l),phases=forestStudyPhases(l);
  assert.deepEqual(layout.map(p=>p.id),phases.map(p=>p.id));
  for(const p of layout){assert.ok(p.xy[0]>=0&&p.xy[0]<=100&&p.xy[1]>0&&p.xy[1]<100);assert.ok(p.name[0]&&p.name[1]);}
  for(const [i,parent] of ["forest.time","forest.schedule","forest.routine"].entries()){const xy=forestSpacePosition(parent,l,i);assert.ok(xy[0]>=6&&xy[0]<=94);}
 }
});
test("Forest learner map is wired but only opens through canForest",()=>{
 const av=[readFileSync(new URL("../src/AdventureView.tsx",import.meta.url),"utf8"),readFileSync(new URL("../src/AdventureMap.tsx",import.meta.url),"utf8")].join("\n"),st=readFileSync(new URL("../src/IslandStudy.tsx",import.meta.url),"utf8");
 assert.match(av,/localWorld==="forest"&&canForest/);assert.match(av,/id==="forest"&&!canForest/);
 const adapters=readFileSync(new URL("../src/lib/world-adapters.ts",import.meta.url),"utf8");assert.match(adapters,/activities:forestActivities/);assert.match(adapters,/forestAssessmentPrompt\(phaseId,activity\.chunk\.id,mode,ui\)/);assert.match(st,/adapterForPhase\(p\.id\)\.activities\(p,mode\)/);
});
