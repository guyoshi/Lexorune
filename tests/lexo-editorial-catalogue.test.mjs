import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {lexoEditorialCatalogue,linePool} from "../src/lib/lexo-lines.ts";
import {immersionEntries} from "../src/lib/lexo-immersion.ts";
import {islandReferenceLessons} from "../src/lib/worlds/island/reference-lessons.ts";
import {discoveriesFor} from "../src/lib/lexo-discoveries.ts";
import {fixedOccasions,movingOccasions} from "../src/lib/lexo-calendar.ts";
test("catalogue derives all recurring authored pairs and unique editorial IDs",()=>{
 const a=lexoEditorialCatalogue(),count=c=>a.filter(x=>x.category===c).length;
 assert.equal(new Set(a.map(x=>x.id)).size,a.length);
 assert.ok(a.every(x=>x.pt.trim()&&x.en.trim()));
 assert.equal(count("humour")+count("encouragement")+count("rest"),37);
 assert.equal(count("interest"),69);assert.equal(count("birthday"),7);assert.equal(count("practice"),32);assert.equal(count("ai"),6);assert.equal(count("immersion"),immersionEntries.length);for(const lesson of islandReferenceLessons)for(const unit of lesson.units)assert.ok(immersionEntries.some(e=>e.id===unit.chunk.id));
 assert.equal(count("discovery"),new Set(["en-GB","en-US","es-ES","es-MX"].flatMap(v=>discoveriesFor(v,1000)).map(x=>x.id)).size);
 for(const key of [...Object.keys(fixedOccasions),...Object.keys(movingOccasions)])assert.equal(a.filter(x=>x.category==="holiday"&&x.binding===key).length,3);
 for(const locale of ["pt-BR","en-GB"]){const pool=linePool({locale,country:"PT",practised:[],completed:0},new Date(2027,1,1,12));for(const row of pool.filter(x=>x.category==="general"))assert.equal(a.find(x=>x.id===row.id)[locale==="pt-BR"?"pt":"en"],row.text);}
});
test("Studio catalogue is behind existing authenticated snapshot and has no learner writes",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8"),studio=read("src/Studio.tsx"),catalogue=read("src/StudioLexoCatalogue.tsx");
 for(const route of ['section==="lexo"&&<StudioLexoCatalogue/>','section==="npc"&&<StudioNpcLab/>'])assert.ok(studio.indexOf("!snapshot?")>=0&&studio.indexOf(route)>studio.indexOf("!snapshot?"));
 assert.match(catalogue,/lexoEditorialCatalogue/);assert.doesNotMatch(catalogue,/supabase|localStorage|fetch\(/);
});
