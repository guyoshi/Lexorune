import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {earlyPhases,target} from "../src/lib/early-island.ts";
import {lexicalCatalogue} from "../src/lib/island-lexical.ts";
import {frequencyScaffold} from "../src/lib/frequency-scaffolds.ts";
import {oralApplication} from "../src/lib/oral-application.ts";
import {loadCurriculum} from "../scripts/curriculum-data.mjs";
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const tokens=s=>s.normalize("NFC").toLowerCase().match(/[\p{L}\p{M}]+/gu)??[];
const core=earlyPhases.flatMap(p=>p.chunks.map(c=>({phase:p.id,c})));
const known=new Set(core.map(x=>x.c.id));
const ranks=read("curriculum/planning/high-frequency-100.json");
for(const lang of ["en","es"])test("Island audit covers every source ID and actual variant, without modifying curriculum gates: "+lang,()=>{
 const a=read("curriculum/worlds/01-island/audit-"+lang+".json"),phases=new Set(loadCurriculum(lang).plan.worlds.flatMap(w=>w.phases.map(p=>p.id)));
 assert.equal(a.status,"editorial-provisional-not-runtime");
 assert.equal(a.entries.length,203);assert.equal(new Set(a.entries.map(x=>x.source+":"+x.id)).size,203);
 assert.deepEqual(Object.fromEntries(["core","supplemental","priority"].map(k=>[k,a.entries.filter(x=>x.source===k).length])),{core:39,supplemental:64,priority:100});
 for(const [k,n] of Object.entries(a.counts))assert.equal(a.entries.filter(x=>x.decision===k).length,n);
 assert.equal(Object.values(a.counts).reduce((x,y)=>x+y,0),203);
 for(const e of a.entries){assert.ok(phases.has(e.recommendedPhase),e.id+" "+e.recommendedPhase);assert.ok(phases.has(e.currentPhase),e.id);assert.ok(e.rationale);}
 for(const locale of a.variants){
  const lex=lexicalCatalogue(locale),byId=new Map(lex.map(x=>[x.id,x]));
  assert.equal(lex.length,164);assert.equal(byId.size,164);
  const oral=new Map(earlyPhases.map(p=>[p.id,oralApplication(p.id,locale,known)?.chunks??[]]));
  for(const x of core){const e=a.entries.find(e=>e.source==="core"&&e.id===x.c.id);assert.ok(e);assert.equal(e.currentPhase,x.phase);assert.deepEqual(e.directOral,[...oral].filter(([p,ids])=>ids.includes(x.c.id)).map(([p])=>p));}
  for(const e of a.entries.filter(e=>e.source!=="core")){
   const x=byId.get("lex-"+locale.toLowerCase()+"-"+e.id);assert.ok(x,e.id);assert.equal(x.phase,e.currentPhase,e.id);
   if(e.source==="priority"){
    assert.equal(ranks[lang].find(r=>r.priority===e.rank).form,e.form,e.id);
    assert.deepEqual(e.literalCore[locale],core.filter(q=>tokens(target(q.c,locale)).includes(e.form)).map(q=>q.c.id),e.id);
    assert.deepEqual(e.scaffoldCore[locale],core.filter(q=>frequencyScaffold(q.c,locale,"pt-BR").some(n=>n.form===e.form)).map(q=>q.c.id),e.id);
    assert.equal(tokens(x.example).includes(e.form),e.modelHasForm,e.id);
   }
  }
 }
 assert.equal(a.entries.filter(e=>e.source==="core"&&e.directOral.length).length,13);
});
