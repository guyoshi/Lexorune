import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
// Phase 3 unification: Village and Forest render from the single
// WorldLearnerMap engine with distinct per-world configuration, and the
// persisted revealed-space keys are exactly the pre-unification ones.
test("Village and Forest share one learner-map engine with distinct configs",()=>{
 assert.equal(existsSync(new URL("../src/VillageLearnerMap.tsx",import.meta.url)),false);
 assert.equal(existsSync(new URL("../src/ForestLearnerMap.tsx",import.meta.url)),false);
 const engine=read("src/WorldLearnerMap.tsx"),village=read("src/lib/village-learner-map-config.tsx"),forest=read("src/lib/forest-learner-map-config.tsx"),adventure=read("src/AdventureMap.tsx");
 assert.match(engine,/export function WorldLearnerMap\(/);
 assert.equal((adventure.match(/<WorldLearnerMap config=/g)||[]).length,2);
 assert.match(adventure,/<WorldLearnerMap config=\{villageLearnerMapConfig\} /);
 assert.match(adventure,/<WorldLearnerMap config=\{forestLearnerMapConfig\} key="forest" /);
 assert.match(adventure,/<WorldLearnerMap config=\{villageLearnerMapConfig\} key="village" /);
 assert.doesNotMatch(adventure,/VillageLearnerMap|ForestLearnerMap/);
 // The engine branches on capabilities/data, never on the world name.
 assert.doesNotMatch(engine,/world==="(?:village|forest)"/);
 assert.match(village,/world:"village"/);assert.match(forest,/world:"forest"/);
 // Distinct world identity: titles, classes, art and special nodes/rooms.
 assert.match(village,/title:\["Vila das Conexões","Village of Connections"\]/);
 assert.match(forest,/title:\["Floresta do Relógio","Clockwood Forest"\]/);
 assert.match(village,/mapClassName:"village-map learner-map"/);
 assert.match(forest,/mapClassName:"village-map forest-map learner-map"/);
 assert.match(village,/<VillageLandscape\/>/);
 assert.match(forest,/src="\/worlds\/03-forest\/map\/map\.webp"/);
 assert.match(village,/roomKinds:\["library","cinema"\]/);
 assert.doesNotMatch(forest,/roomKinds/);
 assert.match(forest,/extraNode:\{phaseId:"forest\.boss",label:\["Guardião do Relógio","Clock Keeper"\]/);
 assert.doesNotMatch(village,/extraNode/);
});
test("revealed-space localStorage keys are unchanged for both worlds",()=>{
 const engine=read("src/WorldLearnerMap.tsx"),village=read("src/lib/village-learner-map-config.tsx"),forest=read("src/lib/forest-learner-map-config.tsx");
 assert.match(village,/storageKeyPrefix:"lexorune:village-rooms:"/);
 assert.match(forest,/storageKeyPrefix:"lexorune:forest-rooms:"/);
 assert.match(engine,/const key=config\.storageKeyPrefix\+adventureId\+":"\+variant;/);
 assert.match(engine,/localStorage\.getItem\(key\+":revealed"\)/);
 assert.match(engine,/localStorage\.setItem\(key\+":revealed",JSON\.stringify\(next\)\)/);
 assert.match(engine,/playSfxOnce\("discovery",key\+":reveal:"\+id\)/);
});
