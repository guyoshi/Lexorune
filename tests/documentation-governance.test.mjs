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
