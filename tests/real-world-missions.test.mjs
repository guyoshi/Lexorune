import test from "node:test";import assert from "node:assert/strict";import {eligibleWorldMissions,parseMissionChecks,worldMissions} from "../src/lib/real-world-missions.ts";
test("missions unlock by practised evidence, not mere exposure; checks never unlock",()=>{assert.equal(eligibleWorldMissions("island",{hello:"taught"}).length,0);assert.deepEqual(eligibleWorldMissions("island",{hello:"practised"}).map(m=>m.id),["island.greet-someone"]);assert.deepEqual(eligibleWorldMissions("village",{hello:"retained"}),[]);assert.deepEqual(parseMissionChecks(["island.greet-someone","bogus","island.greet-someone"],"island"),["island.greet-someone"]);});

import {readFileSync} from "node:fs";
test("mission task remains explicit while secondary guidance is tucked into shared tips",()=>{
 for(const m of worldMissions){for(const pair of [m.actionReal,m.actionAlternative,m.real,m.alternative])assert.ok(pair.length===2&&pair.every(s=>typeof s==="string"&&s.trim()));assert.ok(m.actionReal.join("").length<m.real.join("").length);assert.ok(m.actionAlternative.join("").length<m.alternative.join("").length);}
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8"),ui=read("src/RealWorldMissions.tsx"),css=read("src/real-world-missions.css");
 assert.match(ui,/actions=\{<Tip kind="info"/);assert.match(ui,/real\?m.actionReal:m.actionAlternative/);assert.match(ui,/<Tip label=\{l\("Detalhes da missão"/);assert.match(ui,/eligibleWorldMissions\(world,evidence\)/);assert.match(ui,/data-completed=\{checks.includes\(m.id\)\}/);assert.match(ui,/role="status"/);assert.doesNotMatch(ui,/className="hint"|<RuneCompanion/);
 assert.match(css,/background:var\(--surface-2\)/);assert.match(css,/background:var\(--surface-3\)/);assert.match(css,/background:var\(--good-bg\)/);assert.match(css,/label.mission-task\{display:flex/);assert.match(css,/accent-color:var\(--accent\)/);
});
