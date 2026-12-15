import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {studioTests} from "../src/lib/studio.ts";
test("studio checklist items are complete and kept by the AI",()=>{
 const ids=new Set();
 for(const t of studioTests){assert.ok(!ids.has(t.id));ids.add(t.id);
  assert.match(t.since,/^\d{4}-\d{2}-\d{2}$/);assert.ok(["verified","partial","none"].includes(t.ai));
  assert.ok(["Aluno","Mundo","Sistema"].includes(t.area));
  for(const f of [t.title,t.steps,t.aiNote])assert.ok(f[0].length>3&&f[1].length>3,t.id);}
 for(const id of ["guardian","arrival","npc","world2","lexo-chat","studio-admin"])assert.ok(ids.has(id),id);
 assert.match(readFileSync(new URL("../AGENTS.md",import.meta.url),"utf8"),/src\/lib\/studio\.ts/);
});
