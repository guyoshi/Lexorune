import {loadCurriculum} from "../scripts/curriculum-data.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

test("World 5 artwork is a real WebP alongside the other world maps",()=>{
 const file=readFileSync(new URL("../public/worlds/05-desert/map/map.webp",import.meta.url));
 assert.ok(file.length>100_000);
 assert.equal(file.toString("ascii",0,4),"RIFF");
 assert.equal(file.toString("ascii",8,12),"WEBP");
 const en=loadCurriculum("en").plan;
 const es=loadCurriculum("es").plan;
 for(const plan of [en,es]){
  const desert=plan.worlds.find(w=>w.id==="desert");
  assert.equal(desert.level,"A1");
  assert.equal(desert.phases.length,8);
 }
});
