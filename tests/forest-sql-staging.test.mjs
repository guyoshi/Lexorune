import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {generateForestSeed} from "../scripts/generate-forest-seed.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("staged Forest migration matches authored source and stays closed",()=>{
 const migration=read("supabase/migrations/20261216140000_stage_forest_routes_and_keys_disabled.sql");
 const statements=generateForestSeed().split(/;\n/).filter(s=>s.trim());
 assert.equal(statements.length,3);
 assert.ok(migration.startsWith(statements.map(s=>s+" ON CONFLICT DO NOTHING;").join("\n")));
 assert.match(migration,/forest staging mismatch/);
 assert.doesNotMatch(migration,/update public\.curriculum_worlds/i);
 assert.match(migration,/select enabled from public\.curriculum_worlds where id='forest'/);
});
test("Forest routes: chain from the last Village phase, four variants, keys for every mode",()=>{
 const sql=generateForestSeed();
 assert.match(sql,/'en-GB','forest\.routine','forest','0\.1\.0',40,false,'\[\["village\.profile"\]\]'/);
 assert.match(sql,/'es-ES','forest\.thirdperson','forest','0\.1\.0',41,false,'\[\["forest\.routine"\]\]'/);
 for(const v of ["en-GB","en-US","es-ES","es-MX"])for(const m of ["practice","transfer","retention"])assert.ok(sql.includes("('"+v+"','0.1.0','forest.schedule','"+m+"',0"),v+m);
 assert.equal((sql.match(/,'forest','0\.1\.0',\d+,false,/g)??[]).length,36);
 assert.doesNotMatch(sql,/'en-(GB|US)','forest\.reflexive'/);assert.doesNotMatch(sql,/'es-(ES|MX)','forest\.pronunciation'/);
});
test("Forest gate migration extends the four functions without enabling the world",()=>{
 const ddl=read("supabase/migrations/20261216140100_stage_forest_server_gates_disabled.sql");
 assert.equal((ddl.match(/CREATE OR REPLACE FUNCTION /g)??[]).length,4);
 assert.match(ddl,/world_id not in \('island','village','forest'\)/);
 assert.match(ddl,/req\.world_id not in \('island','village','forest'\)/);
 assert.match(ddl,/like 'forest\.%' then new\.activity_policy:='fixed-v1'/);
 assert.match(ddl,/village approval required/);
 assert.doesNotMatch(ddl,/curriculum_worlds set enabled/i);
 assert.doesNotMatch(ddl,/released=true/i);
});

import {readFileSync as readAct} from "node:fs";
test("Forest activation opens world, phases and routes but keeps the Guardian contract disabled",()=>{
 const sql=readAct(new URL("../supabase/migrations/20261216175000_activate_forest.sql",import.meta.url),"utf8");
 assert.match(sql,/update public\.curriculum_worlds set enabled=true where id='forest'/);
 assert.match(sql,/update public\.curriculum_phases set enabled=true where world_id='forest'/);
 assert.match(sql,/update public\.curriculum_locale_phases set released=true where world_id='forest'/);
 assert.ok(!/update public\.guardian_assessment_contracts/.test(sql)&&sql.includes("forest guardian must stay disabled"));
});
