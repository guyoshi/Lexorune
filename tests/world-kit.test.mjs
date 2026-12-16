import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {parseChecklist,evaluate,fill,dossier,expressionSkeleton,folderFor} from "../scripts/world-kit.mjs";
const items=parseChecklist(readFileSync(new URL("../docs/standards/WORLD_CREATION_CHECKLIST.md",import.meta.url),"utf8"));
const kit=JSON.parse(readFileSync(new URL("../curriculum/world-kit.json",import.meta.url),"utf8"));
test("checklist vivo: todos os itens WQC são lidos",()=>{assert.ok(items.length>=13);for(const id of ["WQC-01","WQC-10a","WQC-12"])assert.ok(items.some(i=>i.id===id));});
test("todo item mapeado existe no checklist",()=>{for(const id of Object.keys(kit.checks))assert.ok(items.some(i=>i.id===id),id);});
test("Floresta tem autoria e pesquisa; itens sem mapa são manuais",()=>{
 const rows=evaluate({id:"forest",folder:folderFor("forest")},kit,items);
 for(const id of ["WQC-02","WQC-03","WQC-09","WQC-10"])assert.equal(rows.find(r=>r.id===id).status,"ok",id);
 assert.equal(rows.find(r=>r.id==="WQC-04").status,"manual");
});
test("mundo inexistente aparece como faltando",()=>{const rows=evaluate({id:"zzz",folder:"99-zzz"},kit,items);assert.equal(rows.find(r=>r.id==="WQC-09").status,"faltando");});
test("esqueletos: dossiê usa os textos do checklist; pesquisa passa no esquema",()=>{
 const d=dossier({id:"city"},items);assert.match(d,/WQC-01/);assert.match(d,/WQC-08/);assert.doesNotMatch(d,/WQC-09/);
 const j=JSON.parse(expressionSkeleton({id:"city"}));assert.equal(j.schema,"lexorune.expression-research.v1");assert.deepEqual(Object.keys(j.locales),["en-GB","en-US","es-ES"]);
 assert.equal(fill("a/{NN}/{id}",{id:"x",folder:"04-x"}),"a/04/x");
});
