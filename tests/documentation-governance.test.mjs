import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
const read=p=>readFileSync(resolve(root,p),"utf8");
const inventory="docs/DOCUMENT_INDEX.md";
const routed=["AGENTS.md","docs/00_START_HERE.md","docs/01_PROJECT_CHARTER.md","docs/releases/VERSION_POLICY.md","docs/standards/DOCUMENTATION_STANDARD.md","docs/standards/CONTENT_ARCHITECTURE.md","docs/standards/WORLD_CREATION_STANDARD.md","docs/standards/BENCHMARK_STANDARD.md","docs/standards/PEDAGOGY_GAME_ROUTING.md","docs/management/MILESTONES.md","docs/management/IDEAS.md",inventory];
test("documentation and root Markdown local links resolve",()=>{
 const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[relative(root,resolve(dir,e.name)).split(sep).join("/")]);
 const all=[...new Set([...routed,...walk(resolve(root,"docs")).filter(p=>p.endsWith(".md")),"README.md","CHANGELOG.md"])];
 for(const file of all){
  for(const [,target] of read(file).matchAll(/\[[^\]\n]+\]\(([^)\n]+)\)/g)){
   if(/^(https?:|#|mailto:)/.test(target.trim()))continue;
   const dest=decodeURIComponent(target.trim().split("#")[0]);
   assert.ok(existsSync(resolve(root,dirname(file),dest)),file+" -> "+dest);
  }
 }
});
test("documentation index includes every docs file exactly once",()=>{
 const listed=[...read(inventory).matchAll(/^\- \[[^\]\n]+\]\(([^)\n]+)\)$/gm)].map(x=>"docs/"+x[1]);
 assert.equal(new Set(listed).size,listed.length);
 const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[relative(root,resolve(dir,e.name)).split(sep).join("/")]);
 assert.deepEqual(listed.sort(),walk(resolve(root,"docs")).sort());
});
test("every active docs page states its status",()=>{
 const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[relative(root,resolve(dir,e.name)).split(sep).join("/")]);
 const active=walk(resolve(root,"docs")).filter(p=>p.endsWith(".md")&&!p.startsWith("docs/history/"));
 for(const file of active){
  const head=read(file).split(/\r?\n/).slice(0,10);
  assert.ok(head.some(l=>/^[>\s*_#]*(?:Status|Estado)\b.*(?::|\u2014)/.test(l)),file+" needs a Status line under the title");
 }
});

test("milestone gates have unique rows and promotion requires cumulative evidence",()=>{
 const doc=read("docs/management/MILESTONES.md");
 const [definition,ledger]=doc.split("## Registro de evidência por gate");
 assert.ok(ledger);
 const ids=[...new Set(definition.match(/\bG(?:0[3-9]|10)-[1-5]\b/g))].sort();
 const rows=[...ledger.matchAll(/^\| (G\d{2}-\d) \| (pendente|em andamento|bloqueado|comprovado) \| (.*?) \| (.*?) \|$/gm)];
 assert.deepEqual(rows.map(x=>x[1]).sort(),ids);
 const [major,minor]=JSON.parse(read("package.json")).version.split(".").map(Number);
 for(const [,id,status,evidence,remaining] of rows){
  assert.ok(remaining.trim(),id);
  if(status==="comprovado")assert.match(evidence,/https?:\/\/|[a-f0-9]{7,40}|\[[^\]]+\]\([^)]+\)/,id+" needs evidence reference");
  if(major>=1||Number(id.slice(1,3))<=minor)assert.equal(status,"comprovado",id+" blocks version promotion");
 }
 const ideaIds=[...read("docs/management/IDEAS.md").matchAll(/^\| (I-\d+) \|/gm)].map(x=>x[1]);
 assert.equal(new Set(ideaIds).size,ideaIds.length);
});

// The previous files no longer exist. Catch both literal paths and computed suffixes in active consumers.
test("active code does not consume removed curriculum projections",()=>{
 const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[relative(root,resolve(dir,e.name)).split(sep).join("/")]);
 for(const dir of ["src","scripts","tests"]){for(const p of walk(resolve(root,dir))){if(!/\.(?:mjs|js|ts|tsx|py)$/.test(p)||["tests/documentation-governance.test.mjs","tests/curriculum-data.test.mjs"].includes(p))continue;
 const s=read(p).replaceAll("expression-extras-prea1-b2","");
 assert.doesNotMatch(s,/(?:["']-phase-content-ledger|["']-prea1-b2|(?:en|es)-(?:phase-content-ledger|prea1-b2)\.json)/,p+" must use curriculum-data.mjs");
 }}
});


test("every registered idea has exactly one primary destination in the living roadmap",()=>{
 const doc=read("docs/management/MILESTONES.md");
 const routing=doc.split("### Roteamento de todas as ideias registradas")[1]?.split("### Regra permanente")[0];
 assert.ok(routing,"missing idea routing table");
 const registered=[...read("docs/management/IDEAS.md").matchAll(/^\| (I-\d+) \|/gm)].map(x=>x[1]).sort();
 const routedIds=routing.split("\n").filter(l=>/^\| (?:0\.\d+|1\.0|pós-1\.0|encerradas) \|/.test(l)).flatMap(l=>l.split("|")[3].match(/I-\d+/g)??[]).sort();
 assert.deepEqual(routedIds,registered,"every idea must be scheduled once, including pending decisions and rejected ideas");
 assert.match(doc,/\*\*Próxima unidade global: P\d{2}-\d{2}/);
 assert.match(read("AGENTS.md"),/destino primário de toda ideia/);
});
test("roadmap preserves the full ordered fifteen-world EN/ES curriculum and monotonic media targets",()=>{
 const doc=read("docs/management/MILESTONES.md");
 const section=doc.split("### Ordem dos 15 mundos")[1]?.split("### Metas cumulativas")[0];
 assert.ok(section);
 const worlds=[...section.matchAll(/^\| (\d+) \| .+? \| .+? \| (\d+) \/ (\d+) \| (0\.\d+) \|$/gm)];
 assert.deepEqual(worlds.map(w=>Number(w[1])),Array.from({length:15},(_,i)=>i+1));
 assert.equal(worlds.reduce((n,w)=>n+Number(w[2]),0),134);assert.equal(worlds.reduce((n,w)=>n+Number(w[3]),0),136);
 const targetSection=doc.split("### Metas cumulativas de acervo")[1]?.split("**Planejamento incremental:")[0];assert.ok(targetSection);
 const rows=targetSection.split("\n").filter(l=>/^\| (?:0\.[3-9]|1\.0) \|/.test(l)).map(l=>l.split("|").slice(1,-1).map(s=>s.trim()));
 assert.deepEqual(rows.map(r=>r[0]),["0.3","0.4","0.5","0.6","0.7","0.8","0.9","1.0"]);
 let previous=[0,0,0,0,0];
 for(const row of rows){const values=[1,3,4,5,6].map(i=>Number(row[i].match(/^\d+/)[0]));assert.ok(values.every((v,i)=>v>=previous[i]),"cumulative targets cannot decrease without explicit revised plan");previous=values;
  const n=worlds.filter(w=>Number(w[4])<=Number(row[0]));assert.equal(Number(row[1]),n.length);assert.equal(row[2],n.reduce((sum,w)=>sum+Number(w[2]),0)+" / "+n.reduce((sum,w)=>sum+Number(w[3]),0));
 }
 assert.deepEqual(rows.at(-1),["1.0","15","134 / 136","30","30","30","11"]);
});

test("world creation checklist remains mandatory, ordered and routed before authoring",()=>{
 const path="docs/standards/WORLD_CREATION_CHECKLIST.md";
 const doc=read(path);
 const [proposal,execution]=doc.split("## 2. Execução e verificação");
 const ids=section=>[...section.matchAll(/^- \[ \] \*\*(WQC-\d{2}) —/gm)].map(x=>x[1]);
 const expected=(from,to)=>Array.from({length:to-from+1},(_,i)=>"WQC-"+String(i+from).padStart(2,"0"));
 assert.deepEqual(ids(proposal),expected(1,8),"research and editorial decisions must precede implementation");
 assert.deepEqual(ids(execution),expected(9,12),"quality/evidence checkpoints must be preserved");
 for(const entry of ["AGENTS.md","docs/00_START_HERE.md","docs/standards/WORLD_CREATION_STANDARD.md","docs/pedagogy/LESSON_AUTHORING_CONTRACT.md","docs/management/MILESTONES.md","docs/management/IDEAS.md","docs/DOCUMENT_INDEX.md"])assert.match(read(entry),/WORLD_CREATION_CHECKLIST\.md/,entry+" must route agents to the checklist");
 for(const section of ["WQC-05","WQC-06","WQC-07","WQC-08"]){
  const block=proposal.split("**"+section+" —")[1]?.split("\n- [ ]")[0];
  assert.ok(block,section);
  assert.match(block,/Gui/,section+" requires creator discussion");
  assert.match(block,/aprovaç|aprovação/i,section+" requires explicit approval");
 }
 assert.match(proposal,/island\.greet/);
 assert.match(proposal,/catálogo de código/);
 assert.match(proposal,/ES-MX congelado/);
 assert.match(execution,/validat[e]:lessons/);
 assert.match(execution,/retenção real após 24h\/7d\/30d/);
 assert.match(doc,/Toda dimensão inferior exige correção/);
 assert.match(doc,/Um pedido genérico de criação não aprova automaticamente/);
 // These are governance invariants only. A passing test does not prove a world is authored, approved, or effective.
});
