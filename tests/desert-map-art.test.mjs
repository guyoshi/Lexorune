import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

test("World 5 artwork is a real WebP alongside the other world maps",()=>{
 const file=readFileSync(new URL("../public/worlds/05-desert/map/map.webp",import.meta.url));
 assert.ok(file.length>100_000);
 assert.equal(file.toString("ascii",0,4),"RIFF");
 assert.equal(file.toString("ascii",8,12),"WEBP");
 const en=JSON.parse(readFileSync(new URL("../curriculum/planning/en-prea1-b2.json",import.meta.url)));
 const es=JSON.parse(readFileSync(new URL("../curriculum/planning/es-prea1-b2.json",import.meta.url)));
 for(const plan of [en,es]){
  const desert=plan.worlds.find(w=>w.id==="desert");
  assert.equal(desert.level,"A1");
  assert.equal(desert.phases.length,8);
 }
});
