// Enumerate ONLY authored, fixed reference phrases. No profile, AI text or learner data.
import {earlyPhases,target} from "../src/lib/early-island.ts";
import {oralApplication} from "../src/lib/oral-application.ts";
import {extraCatalogue} from "../src/lib/expression-extras.ts";
import {referenceUnits,regionalUnit} from "../src/lib/worlds/island/reference-units.ts";
import {allPhoneticContrasts} from "../src/lib/phonetic-discovery.ts";
import {banks as villageBanks,overrides as villageOverrides,extraAlphabet} from "../src/lib/worlds/village/content.ts";
import {forestBanks} from "../src/lib/worlds/forest/content.ts";
const variants=["en-GB","en-US","es-ES","es-MX"],result={en:new Set(),es:new Set()};
const known=new Set(earlyPhases.flatMap(p=>p.chunks.map(c=>c.id)));
for(const locale of variants){
 const lang=locale.slice(0,2),set=result[lang];
 for(const p of earlyPhases){
  for(const c of p.chunks)set.add(target(c,locale));
  const m=oralApplication(p.id,locale,known);if(m)set.add(m.phrase);
 }
 for(const u of referenceUnits)set.add(target(regionalUnit(u,locale),locale));
 for(const x of extraCatalogue(locale))set.add(x.entry.phrase);
 for(const c of allPhoneticContrasts(locale)){for(const w of c.words)set.add(w);set.add(c.phrase);}
 for(const b of villageBanks)for(const r of b.rows)set.add(villageOverrides[locale]?.[r[0]]??(lang==="es"?r[2]:r[1]));
 for(const r of extraAlphabet(locale))set.add(lang==="es"?r[2]:r[1]);
 for(const b of forestBanks)for(const r of b.rows)set.add(lang==="es"?r[2]:r[1]);
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(result).map(([k,v])=>[k,[...v].filter(s=>s&&s.length<=160&&!s.includes("/")&&!s.includes("…")).sort()]))));
