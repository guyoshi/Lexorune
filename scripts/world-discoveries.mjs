import {nativeClipFor,researchQueries} from "../src/lib/native-examples.ts";
import {postcardFilms} from "../src/lib/collections/postcard-films.ts";
import {laterDiscoveryIds,laterDiscoveryItems} from "../src/lib/later-discovery-items.ts";
import {villageSpaces} from "../src/lib/village-preview.ts";
// Authoring only. Never grants access or credit to learners.
import {readFileSync} from "node:fs";
import {activeExpressionLocales} from "./expression-research.mjs";
import {extraStages, extraItems, extraItemId, extraChoiceSet, eligibleExtras,
  isExtraItemId, postcardSource} from "../src/lib/expression-extras.ts";
import {forestSpaces,forestEligible,forestSpaceItems,forestSpacePostcard} from "../src/lib/forest-discoveries.ts";
import {villagePhoneticSlot,villagePhoneticContrasts,islandPhoneticSlot, phoneticEligible, phoneticContrasts} from "../src/lib/phonetic-discovery.ts";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const json = path => JSON.parse(read(path));
export const worlds = json("curriculum/worlds/catalog.json").worlds;
const expressions = [...read("docs/pedagogy/EXPRESSION_EXTRAS.md")
  .matchAll(/^\|[^|\n]+\|\s*([\w-]+\.extra\.\d+)\b/gm)].map(m => m[1]);
const postcards = json("curriculum/planning/cultural-postcard-editorial.json").units;
const sounds = json("curriculum/planning/phonetic-discoveries.json").worlds;

export function discoveryPlan(id) {
  if (!worlds.some(w => w.id === id)) throw Error("Unknown world: " + id);
  const groups = [
    expressions.filter(x => x.startsWith(id + ".")).map(id => ({id})),
    postcards.filter(p => p.world === id),
    sounds.filter(p => p.worldId === id).map(p => ({id:p.slotId,anchor:p.phaseParent,sound:true}))
  ];
  const plan = groups.flat();
  if (groups.some(g => !g.length) || new Set(plan.map(p => p.id)).size !== plan.length)
    throw Error("Missing discovery category or duplicate ID: " + id);
  return plan;
}

export function auditDiscoveries(id) {
  const plan = discoveryPlan(id);
  const folder = worlds.find(w => w.id === id).folder;
  const issues = new Set();
  for (const locale of activeExpressionLocales) {
    const parents = new Set(json("curriculum/worlds/" + folder + "/" + locale.slice(0,2) + ".json")
      .phases.map(p => p.shared.id));
    const keys = new Map();
    for (const stage of extraStages) {
      extraItems(stage,locale).forEach((_,i) => {
        const key = extraItemId(stage,locale,i);
        if (keys.has(key) && [stage.id,keys.get(key)].some(x => x.startsWith(id + ".")))
          issues.add(locale + " duplicate review ID: " + key);
        keys.set(key,stage.id);
      });
    }
    for (const slot of plan) {
      if (id === "forest") {
        // The Forest has its own playable catalogue (forestSpaces); same checks as the Island, world-specific data.
        const spaces = forestSpaces.filter(s => s.id === slot.id);
        if (spaces.length !== 1) { issues.add(slot.id + (spaces.length ? " duplicate registration" : " missing from playable catalogue")); continue; }
        const space = spaces[0], fail = why => issues.add(slot.id + " " + locale + ": " + why);
        if (!parents.has(space.parent) || (slot.anchor && slot.anchor !== space.parent)) fail("invalid parent");
        if (!forestEligible(space.parent, [space.parent], true) || forestEligible(space.parent, [], true) || forestEligible(space.parent, [space.parent], false)) fail("eligibility");
        const items = forestSpaceItems(slot.id, locale);
        if (!items.length) fail("empty activity");
        items.forEach((x, i) => { if (!x?.text || !x.meaning?.every(Boolean) || !x.note?.every(Boolean)) fail("incomplete item " + i); });
        if (slot.world && !forestSpacePostcard(slot.id, locale)?.source) fail("missing cultural source");
        continue;
      }
      if(slot.en){
        const film=postcardFilms.find(x=>x.slot===slot.id&&x.film.locale===locale);
        if(!film)issues.add(slot.id+" "+locale+": missing cultural film");
        else for(const asset of [film.film.video,film.film.live.data,film.film.live.timing,film.film.captions,film.film.supportCaptions.pt]){
         try{readFileSync(new URL("../public"+asset,import.meta.url));}catch{issues.add(slot.id+" "+locale+": missing "+asset);}
        }
      }
      if(slot.id===villagePhoneticSlot.id){
        const space=villageSpaces.find(s=>s.id===slot.id);
        if(!space||!parents.has(space.parent)||space.parent!==slot.anchor||!villagePhoneticContrasts(locale).length)issues.add(slot.id+" "+locale+": incomplete sounds or parent");
        continue;
      }
      if(laterDiscoveryIds.includes(slot.id)){
        const entries=laterDiscoveryItems(slot.id,locale);
        if(!entries.length||entries.some(e=>!e.entry.phrase||!e.entry.meaning.every(Boolean)||!isExtraItemId(e.id))) issues.add(slot.id+" "+locale+": incomplete playable items");
        if(slot.id.includes(".extra.")){for(const row of researchQueries(locale,slot.id,"candidate"))if(!nativeClipFor(row))issues.add(row.chunk+": verified phrase-level video pending; temporary spoken model only");}
        if(id==="village"){
          const space=villageSpaces.find(s=>s.id===slot.id);
          if(!space||!parents.has(space.parent)||(slot.anchor&&space.parent!==slot.anchor))issues.add(slot.id+" "+locale+": invalid map parent");
        }else issues.add(slot.id+": verify actual learner route and pack gate before acceptance");
        continue;
      }
      const matches = (slot.sound ? [islandPhoneticSlot] : extraStages).filter(s => s.id === slot.id);
      if (matches.length !== 1) {
        issues.add(slot.id + (matches.length ? " duplicate registration" : " missing from playable catalogue"));
        continue;
      }
      const stage = matches[0];
      const fail = why => issues.add(slot.id + " " + locale + ": " + why);
      if (!parents.has(stage.anchor) || (slot.anchor && slot.anchor !== stage.anchor)) fail("invalid parent");
      const open = (state,pack) => {
        const route = [{id:stage.anchor,state}];
        return slot.sound ? phoneticEligible(route,pack,locale)
          : eligibleExtras(route,pack).some(s => s.id === slot.id);
      };
      if (!open("approved",true) || open("locked",true) || open("approved",false)) fail("eligibility");
      if (slot.sound) {
        if (!phoneticContrasts(locale).length) fail("missing contrasts");
        continue;
      }
      if (slot.en && !postcardSource(stage.id,locale)) fail("missing cultural source");
      const items = extraItems(stage,locale);
      if (!items.length) fail("empty activity");
      items.forEach((item,i) => {
        if (!item?.phrase || !item.context?.every(Boolean) || !item.meaning?.every(Boolean))
          return fail("incomplete item " + i);
        const choices = extraChoiceSet(stage,i,locale);
        if (choices.length < 2 || choices.filter(c => c.correct).length !== 1) fail("invalid challenge " + i);
        if (!isExtraItemId(extraItemId(stage,locale,i))) fail("unrecognised review ID " + i);
      });
    }
  }
  return [...issues];
}
