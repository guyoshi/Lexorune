import test from "node:test";import assert from "node:assert/strict";
import {forestGuardianReference,forestGuardianId} from "../src/lib/worlds/forest/guardian.ts";
const locales=["en-GB","en-US","es-ES"];
test("Guardião da Floresta: 4 formas por variante, só unidades ensinadas, 4 modalidades",()=>{
 assert.equal(forestGuardianId,"forest.boss");
 for(const l of locales)for(let f=0;f<4;f++){
  const t=forestGuardianReference(f,l);
  assert.equal(t.length,15);
  assert.equal(new Set(t.map(x=>x.id)).size,t.length);
  for(const m of ["speaking","listening","writing","reading"])assert.ok(t.some(x=>x.modality===m),l+f+m);
  for(const x of t.filter(x=>x.modality==="listening"))assert.equal(x.options.length,4);
 }
});
test("formas diferentes não repetem a mesma pergunta de leitura",()=>{
 const p=[0,1,2,3].map(f=>forestGuardianReference(f,"en-GB").find(x=>x.modality==="reading").passage.en);
 assert.equal(new Set(p).size,4);
});
