// Enumerate ONLY authored, fixed reference phrases. No profile, AI text or learner data.
import {earlyPhases,target} from "../src/lib/early-island.ts";
import {oralApplication} from "../src/lib/oral-application.ts";
import {extraCatalogue} from "../src/lib/expression-extras.ts";
const variants=["en-GB","en-US","es-ES","es-MX"],result={en:new Set(),es:new Set()};
const known=new Set(earlyPhases.flatMap(p=>p.chunks.map(c=>c.id)));
for(const locale of variants){
 const set=result[locale.slice(0,2)];
 for(const p of earlyPhases){
  for(const c of p.chunks)set.add(target(c,locale));
  const m=oralApplication(p.id,locale,known);if(m)set.add(m.phrase);
 }
 for(const x of extraCatalogue(locale))set.add(x.entry.phrase);
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(result).map(([k,v])=>[k,[...v].filter(s=>s&&s.length<=160&&!s.includes("/")&&!s.includes("…")).sort()]))));
