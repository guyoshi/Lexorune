import test from "node:test";import assert from "node:assert/strict";import {existsSync,readFileSync} from "node:fs";
import {GUARDIAN_SCENES} from "../src/lib/guardian-scenes.ts";
const pub=p=>existsSync("public"+p);
test("todo mundo com Guardião usa a cena padrão completa",()=>{
 assert.ok(GUARDIAN_SCENES.island);
 for(const [id,s] of Object.entries(GUARDIAN_SCENES)){
  assert.equal(s.id,id);
  for(const f of [s.background,s.map,s.resident.image])assert.ok(pub(f),id+": arquivo ausente "+f);
  if(s.guardian){assert.ok(pub(s.guardian.image),id+": arte do Guardião ausente");for(const lang of ["en","es"])assert.ok(s.guardian.name[lang],id+" nome do Guardião "+lang);}
  assert.ok(s.spot.every(n=>n>0&&n<100),id+": ponto do Guardião em %");
  for(const lang of ["en","es"]){assert.ok(s.resident.name[lang],id+" nome "+lang);for(const k of ["greeting","no","thanks"])assert.ok(s.lines[lang][k],id+" fala "+lang+"."+k);}
  assert.ok(s.next.pt&&s.next.en&&s.next.es,id+": próximo lugar");
 }
});
test("a cinemática lê a cena do mundo e não referencia assets de um mundo fixo",()=>{
 const c=readFileSync("src/IslandGuardianCinematic.tsx","utf8");
 assert.match(c,/guardianScene\(world\)/);assert.doesNotMatch(c,/worlds\/01-island|faces\/rabbit/);
});
