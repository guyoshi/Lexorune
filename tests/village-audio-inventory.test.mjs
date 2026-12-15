import test from "node:test";
import assert from "node:assert/strict";
import {villageAudioInventory} from "../src/lib/worlds/village/audio-inventory.ts";
import {villageStudyPhases} from "../src/lib/village-study.ts";
import {catalogue} from "../supabase/functions/course-audio/catalog.ts";
import {courseAudioKey} from "../src/lib/audio-key.ts";
import {target} from "../src/lib/early-island.ts";
test("Village preview audio catalogue is complete, deduplicated and preserves existing course keys",async()=>{
 const inv=await villageAudioInventory(),{rows}=await catalogue(),byKey=new Map(rows.map(r=>[r.key,r]));
 assert.equal(rows.length,byKey.size);
 assert.ok(inv.length>300);
 assert.ok(inv.every(x=>x.locale!=="es-MX"));
 for(const r of inv){assert.equal(r.key,await courseAudioKey(r.locale,r.text,r.voiceRole));assert.deepEqual(byKey.get(r.key)?.villageLessons,r.lessons);assert.deepEqual(byKey.get(r.key)?.villageUses,r.uses);assert.equal(byKey.get(r.key)?.voiceRole,r.voiceRole);}
 for(const v of ["en-GB","en-US","es-ES"]){for(const p of villageStudyPhases(v))for(const c of p.chunks){const key=await courseAudioKey(v,target(c,v));assert.ok(byKey.get(key)?.villageLessons.includes(p.id));}
  assert.ok(inv.some(r=>r.locale===v&&r.uses.includes("guardian-dialogue")));
  assert.ok(inv.some(r=>r.locale===v&&r.uses.includes("discovery")));
  assert.ok(inv.some(r=>r.locale===v&&r.voiceRole));}
});
