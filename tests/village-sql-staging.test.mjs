import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {generateVillageSeed} from "../scripts/generate-village-seed.mjs";

test("staged Village migration matches authored source and remains closed",()=>{
 const migration=readFileSync(new URL("../supabase/migrations/20261209111142_stage_village_routes_and_keys_disabled.sql",import.meta.url),"utf8");
 const statements=generateVillageSeed().split(/;\n/).filter(s=>s.trim());
 assert.equal(statements.length,3);
 const expected=statements.map(s=>s+" ON CONFLICT DO NOTHING;").join("\n");
 assert.ok(migration.startsWith(expected));
 assert.match(migration,/village staging mismatch/);
 assert.match(migration,/where id='village'\) OR exists\(select 1 from public\.curriculum_locale_phases where world_id='village' and released\)/);
 const ddl=readFileSync(new URL("../supabase/migrations/20261209110955_stage_village_server_gates_disabled.sql",import.meta.url),"utf8");
 assert.equal((ddl.match(/CREATE OR REPLACE FUNCTION /g)??[]).length,5);
 assert.match(ddl,/when r\.world_id='village'/);
 assert.match(ddl,/if new\.world_id='village'/);
});

test("authenticated reads hide staged phases and routes without using legacy phase enabled",()=>{
 const sql=readFileSync(new URL("../supabase/migrations/20261209111458_hide_disabled_village_curriculum_from_authenticated.sql",import.meta.url),"utf8");
 assert.match(sql,/ALTER POLICY "curriculum read phases"/);
 assert.match(sql,/ALTER POLICY "read locale curriculum"/);
 assert.match(sql,/USING \(released AND EXISTS/);
 assert.match(sql,/w\.enabled AND w\.curriculum_version/);
 assert.doesNotMatch(sql,/USING \(enabled AND/);
});
