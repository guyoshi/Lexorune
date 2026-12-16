import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {parseRoute} from "../src/lib/locale-route.ts";
import {activeWorld,forestUnlocked,villageUnlocked,worldRoute} from "../src/lib/world-route.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const row=(phase_id,display_order,requirement_groups,state)=>({phase_id,display_order,requirement_groups,state});
test("Forest row whose Village prerequisite is hidden stays parseable; present prerequisites still come first",()=>{
 const route=parseRoute([
  row("island.greet",1,[],"approved"),
  row("island.boss",12,[["island.greet"]],"available"),
  row("forest.routine",40,[["village.profile"]],"locked"),
  row("forest.thirdperson",41,[["forest.routine"]],"locked")
 ]);
 assert.deepEqual(route.map(p=>p.id),["island.greet","island.boss","forest.routine","forest.thirdperson"]);
 assert.deepEqual(worldRoute(route,"island").map(p=>p.id),["island.greet","island.boss"]);
 assert.deepEqual(worldRoute(route,"forest").map(p=>p.id),["forest.routine","forest.thirdperson"]);
 assert.equal(villageUnlocked(route),false);
 assert.equal(forestUnlocked(route),false);
 assert.equal(activeWorld(route,"forest.routine"),"island");
 assert.throws(()=>parseRoute([row("island.a",1,[["island.a"]],"available")]),/invalid graph/);
 assert.throws(()=>parseRoute([row("island.b",1,[["island.a"]],"locked"),row("island.a",2,[],"locked")]),/invalid graph/);
 assert.throws(()=>parseRoute([row("island.a",1,[],"available"),row("island.b",1,[],"available")]),/duplicate/);
});
test("route RPC hides Forest rows until the Village is finished, so old clients also recover",()=>{
 const dir="supabase/migrations";
 const definitions=readdirSync(new URL("../"+dir,import.meta.url)).filter(f=>f.endsWith(".sql")&&/CREATE OR REPLACE FUNCTION public\.lexorune_locale_route/i.test(readFileSync(new URL("../"+dir+"/"+f,import.meta.url),"utf8"))).sort();
 assert.equal(definitions.at(-1),"20261216190000_forest_route_after_village.sql");
 const sql=read(`${dir}/${definitions.at(-1)}`);
 assert.match(sql,/and \(r\.world_id<>'forest' or \(exists\(select 1 from public\.guardian_rescues g/);
 assert.match(sql,/and not exists\(select 1 from public\.curriculum_locale_phases i where i\.world_id='village' and i\.target_locale=ad\.target_locale and i\.route_version='0\.1\.0' and i\.released and not exists\(select 1 from public\.locale_phase_approvals a/);
 assert.match(sql,/and \(r\.world_id<>'village' or exists\(select 1 from public\.guardian_rescues g/);
 assert.match(sql,/when r\.world_id='forest' and exists\(select 1 from public\.curriculum_locale_phases i where i\.world_id='village'/);
 assert.match(sql,/when r\.phase_id='island\.boss' then case when exists\(select 1 from public\.guardian_rescues g/);
 assert.doesNotMatch(sql,/update public\.|insert into public\.|delete from public\./i);
 assert.match(read("src/AdventureMap.tsx"),/remote\?\.failed\?<><p role="alert" className="hint">\{t\("Não conseguimos carregar as fases\."\)\}<\/p><button className="secondary" onClick=\{\(\)=>setRetry/);
 assert.match(read("src/lib/translations.ts"),/"Não conseguimos carregar as fases\.": "We couldn't load the stages\."/);
});
