import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,existsSync} from "node:fs";
import {phaseCompetencies,phaseCompetency} from "../src/lib/phase-scenes.ts";
const root=new URL("../",import.meta.url);
// Regra permanente (Gui, 21/12/2026): o mapa mostra a competência abaixo do nome poético de TODA fase, bloqueada ou não.
// Um mundo novo (pasta src/lib/worlds/<mundo>/) só passa neste teste se cada fase do currículo tiver competência em phase-scenes.ts,
// com o texto PT-BR igual ao título do currículo.
test("phaseCompetency returns the language of the interface",()=>{
 assert.equal(phaseCompetency("island.help","pt-BR"),"Pedir ajuda");
 assert.equal(phaseCompetency("island.help","en-GB"),"Ask for help");
 assert.equal(phaseCompetency("unknown.phase","pt-BR"),undefined);
});
test("every phase of every released world has a competency equal to its curriculum title",()=>{
 const worldsDir=new URL("src/lib/worlds/",root),curriculumDir=new URL("curriculum/worlds/",root);
 const released=readdirSync(worldsDir,{withFileTypes:true}).filter(d=>d.isDirectory()&&d.name!=="shared").map(d=>d.name);
 assert.ok(released.length>=3);
 for(const world of released){
  const folder=readdirSync(curriculumDir).find(n=>n.replace(/^\d+-/,"")===world);
  assert.ok(folder,"curriculum/worlds/NN-"+world+" must exist");
  const file=new URL(folder+"/en.json",curriculumDir);assert.ok(existsSync(file));
  const phases=JSON.parse(readFileSync(file,"utf8")).phases;
  assert.ok(phases.length>0);
  for(const p of phases){
   const c=phaseCompetencies[p.shared.id];
   assert.ok(c,p.shared.id+" needs an entry in phaseCompetencies (src/lib/phase-scenes.ts)");
   assert.equal(c[0],p.shared.title,p.shared.id+" PT competency must equal the curriculum title");
   assert.ok(c[1].trim()&&c[1]!==c[0],p.shared.id+" needs an English competency");
  }
 }
});
test("the map renders the competency below the name for open and locked phases",()=>{
 const map=readFileSync(new URL("src/AdventureMap.tsx",root),"utf8"),nodes=readFileSync(new URL("src/ArchipelagoMap.tsx",root),"utf8"),world=readFileSync(new URL("src/WorldLearnerMap.tsx",root),"utf8"),css=readFileSync(new URL("src/styles.css",root),"utf8");
 assert.match(map,/className="phase-competency">\{competency\(current\)\}/);
 assert.match(map,/className="phase-competency">\{competency\(detail\)\}/);
 assert.match(nodes,/onPeek\?\.\(p\.id\)/);
 assert.match(world,/phaseCompetency\(current\.id,locale\)/);
 assert.match(css,/\.map-screen \.phase-detail>\.phase-competency\{order:-3\}/);
});
