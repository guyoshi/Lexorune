import test from "node:test";import assert from "node:assert/strict";
import {auditWorld,worlds} from "../scripts/world-coverage.mjs";
import {islandImmersionLines} from "../src/lib/lexo-immersion.ts";
test("Lexo cobre todas as fases da Vila e da Floresta (regressão da regra do Gui)",()=>{
 for(const w of ["village","forest"])assert.equal(auditWorld(w).find(x=>x.check==="falas do Lexo").ok,true,w);
});
test("falas do Lexo da Floresta usam o texto da variante e só com evidência",()=>{
 assert.equal(islandImmersionLines("es-ES","pt-BR",[]).length,0);
 const l=islandImmersionLines("es-ES","pt-BR",["f3-bus"]);assert.equal(l.length,1);assert.match(l[0].phrase,/coge el autobús/);
 assert.match(islandImmersionLines("en-US","pt-BR",["f-favourite"])[0].phrase,/favorite/);
});
test("mundo fora do registro falha e a auditoria detecta fase sem recuperação",()=>{
 assert.equal(auditWorld("zzz")[0].ok,false);
 const reg=[worlds[0],{id:"x",phases:()=>[{id:"x.a",chunks:[{id:"x1"}]}],dialogues:{"x.a":[{audio:[],answers:["x1"]}]},guardian:()=>[]}];
 const r=auditWorld("x",reg);assert.equal(r.find(c=>c.check==="recuperação nos diálogos").ok,false);assert.equal(r.find(c=>c.check==="recuperação no Guardião").ok,false);
});
