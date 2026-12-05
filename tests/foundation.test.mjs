import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("manifest has same-origin scope and offline fallback",()=>{
 const m=JSON.parse(read("public/manifest.webmanifest"));
 assert.equal(m.display,"standalone");assert.equal(m.scope,"/");assert.equal(m.start_url,"/");
 assert.ok(existsSync(new URL("../public/icon.svg",import.meta.url)));
 assert.match(read("public/sw.js"),/cache\.add\("\/offline\.html"\)/);
});
test("frontend only accepts publishable key",()=>{
 assert.match(read("src/lib/supabase.ts"),/startsWith\("sb_publishable_"\)/);
 assert.match(read("src/lib/supabase.ts"),/persistSession:true/);
});
test("draft has owner isolation and explicit grants",()=>{
 const sql=read("supabase/drafts/initial_profiles.sql");
 assert.match(sql,/enable row level security/i);
 assert.match(sql,/grant select,insert,update,delete.*authenticated/i);
 assert.match(sql,/for update.*using.*with check/i);
});
