import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {forestDiscoveryIds,forestExpressions,forestPostcard} from "../src/lib/forest-discoveries.ts";
import {forestBanks} from "../src/lib/worlds/forest/content.ts";
const active=["en-GB","en-US","es-ES"];
test("every forest discovery has content in each active variety and none in es-MX",()=>{
 for(const id of forestDiscoveryIds)for(const l of active){
  const items=id.includes("postcard")?forestPostcard(id,l)?.words:forestExpressions(id,l);
  assert.ok(items?.length>=2,id+" "+l);
  for(const x of items){assert.ok(x.text&&x.meaning[0]&&x.meaning[1]&&x.note[0]&&x.note[1],id);}
 }
 for(const id of forestDiscoveryIds){assert.deepEqual(forestExpressions(id,"es-MX"),[]);assert.equal(forestPostcard(id,"es-MX"),undefined);}
});
test("postcards cite an https source and a sourced fact",()=>{
 for(const id of ["forest.postcard.01","forest.postcard.02"])for(const l of active){
  const p=forestPostcard(id,l);assert.match(p.source,/^https:\/\//);assert.ok(p.fact[0].length>40&&p.fact[1].length>40);assert.equal(p.words.length,3);}
});
test("phonetic secret only reuses sentences already taught in the forest banks",()=>{
 const taught=new Set(forestBanks.flatMap(b=>b.rows.flatMap(r=>[r[1],r[2]])).map(x=>String(x).trim()));
 for(const l of active)for(const x of forestExpressions("forest.secret.phonetics.01",l))assert.ok(taught.has(x.text),l+": "+x.text);
});
test("researched expressions are the ones taught in the extras",()=>{
 const r=JSON.parse(readFileSync("curriculum/worlds/03-forest/expression-research.json","utf8"));
 for(const l of active){const extras=r.locales[l].candidates.filter(c=>c.classification==="extra");assert.deepEqual(extras.map(c=>c.id).sort(),["forest.extra.01","forest.extra.02"]);
  for(const c of extras){assert.ok(forestExpressions(c.id,l).some(x=>x.text.replace(/[.!?]/g,"").toLowerCase()===c.expression.replace(/[.!?]/g,"").toLowerCase()),l+c.id);}}
});
