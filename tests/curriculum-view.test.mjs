import test from "node:test";
import assert from "node:assert/strict";
import {curriculumView,loadCurriculum} from "../scripts/curriculum-view.mjs";
for(const lang of ["en","es"])test("curriculum views are derived from canonical data and restricted to the requested world: "+lang,()=>{
 const {plan,ledger,extras}=loadCurriculum(lang);
 for(const w of plan.worlds){
  const z=ledger.worlds.find(x=>x.id===w.id),p=curriculumView(lang,"plan",w.id),l=curriculumView(lang,"ledger",w.id);
  assert.ok(p.includes(w.name));assert.ok(l.includes(w.name));
  assert.equal(p.split("\n").filter(x=>/^\| \d+\./.test(x)).length,w.phases.length);
  assert.deepEqual([...l.matchAll(/^### \d+\. .*? \(`([^`]+)`\)$/gm)].map(x=>x[1]),z.phases.map(x=>x.id));
  for(const q of z.phases){assert.ok(l.includes("- Gramática: "+q.grammar));assert.ok(l.includes("- Transferência: "+q.transfer));assert.ok(l.includes("- Novas formas: "+(q.newForms.join("; ")||"Nenhuma; integrar e avaliar.")));if(q.authoringFocus)assert.ok(l.includes("- Foco adicional: "+q.authoringFocus));}
  for(const u of extras.units)assert.equal(l.includes("| "+u.level+" | "+u.id+" · "),u.world===w.id);
  for(const other of plan.worlds.filter(x=>x.id!==w.id))assert.ok(!p.includes("## "+other.level+" · "+other.name+" ("+other.id+")"));
 }
 assert.equal(curriculumView(lang,"ledger","all").split("\n").filter(x=>x.startsWith("### ")).length,ledger.worlds.reduce((n,w)=>n+w.phases.length,0));
});
test("invalid or omitted world, language and view fail rather than silently selecting a course",()=>{
 for(const a of [["fr","ledger","island"],["en","wrong","island"],["en","ledger","unknown"],["en","plan",undefined]])assert.throws(()=>curriculumView(...a));
});
