import test from "node:test";
import assert from "node:assert/strict";
import {forestAudioInventory} from "../src/lib/worlds/forest/audio-inventory.ts";
import {forestStudyPhases} from "../src/lib/forest-study.ts";
import {catalogue} from "../supabase/functions/course-audio/catalog.ts";
import {courseAudioKey} from "../src/lib/audio-key.ts";
import {target} from "../src/lib/early-island.ts";
test("Forest audio inventory is complete, deduplicated and merged into the Studio catalogue",async()=>{
 const inv=await forestAudioInventory(),{rows}=await catalogue(),byKey=new Map(rows.map(r=>[r.key,r]));
 assert.equal(rows.length,byKey.size);assert.ok(inv.length>200);assert.ok(inv.every(x=>x.locale!=="es-MX"));
 for(const r of inv){assert.equal(r.key,await courseAudioKey(r.locale,r.text,r.voiceRole));assert.deepEqual(byKey.get(r.key)?.forestLessons,r.lessons);assert.deepEqual(byKey.get(r.key)?.forestUses,r.uses);}
 for(const v of ["en-GB","en-US","es-ES"]){for(const p of forestStudyPhases(v))for(const c of p.chunks){const key=await courseAudioKey(v,target(c,v));assert.ok(byKey.get(key)?.forestLessons.includes(p.id),v+" "+c.id);}
  assert.ok(inv.some(r=>r.locale===v&&r.voiceRole&&r.uses.includes("overheard-dialogue")));}
 console.log("forest audio rows",inv.length,"missing in Fish:",inv.filter(r=>byKey.get(r.key)?.state!=="ready").length);
});
