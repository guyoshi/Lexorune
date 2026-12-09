import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {villageUnlocked,activeWorld,worldRoute} from "../src/lib/world-route.ts";
import {generateVillageSeed} from "../scripts/generate-village-seed.mjs";
const island=["greet","courtesy","name","repair","state","identify","have","need","location","help","book","boss"].map((id,i)=>({id:"island."+id,order:i+1,state:"approved",groups:[]}));
const village=[{id:"village.identity",order:13,state:"locked",groups:[["island.boss"]]}];
test("no Village navigation until complete real Island route and released Village",()=>{
 assert.equal(villageUnlocked(island),false);
 assert.equal(villageUnlocked([...island,...village]),true);
 assert.equal(villageUnlocked([...island.slice(0,-1),{...island.at(-1),state:"available"},...village]),false);
 assert.equal(villageUnlocked([...island,{...village[0],state:"preparing"}]),false);
 assert.equal(activeWorld([...island,...village],"island.boss"),"village");
 assert.equal(activeWorld([...island,...village],"island.greet"),"island");
 assert.equal(worldRoute([...island,...village],"island").length,12);
});
test("staged seed preserves disabled state, contains four routes and private keys",()=>{
 const sql=generateVillageSeed();
 assert.match(sql,/lexorune_private.locale_activity_keys/);
 assert.doesNotMatch(sql,/update public.curriculum_worlds/i);
 assert.match(sql,/'en-GB','village.identity','village','0.1.0',13,false,'\[\["island.boss"\]\]'/);
 for(const variant of ["en-GB","en-US","es-ES","es-MX"])assert.ok(sql.includes("'"+variant+"','village.profile'"));
 const server=readFileSync(new URL("../supabase/pending/village-server-functions.sql",import.meta.url),"utf8");
 assert.match(server,/island checkpoint required/);
 assert.match(server,/auth.uid\(\)/);
 assert.match(server,/new.activity_policy:='fixed-v1'/);
 assert.match(server,/i.target_locale=req.target_locale/);
});
