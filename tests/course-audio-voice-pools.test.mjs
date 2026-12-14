import test from "node:test";
import assert from "node:assert/strict";
import {registeredCoursePools,courseVoicePools,courseVoiceFor,voiceApprovalPayload} from "../supabase/functions/course-audio/voice-policy.ts";
import {catalogue} from "../supabase/functions/course-audio/catalog.ts";
import {islandAudioInventory} from "../src/lib/worlds/island/island-audio-inventory.ts";
import {audioLocales,courseAudioKey} from "../src/lib/audio-key.ts";
import {readFileSync} from "node:fs";
test("reviewed per-locale voice pools rotate deterministically and do not change legacy keys",async()=>{
 const base=Object.fromEntries(audioLocales.map(l=>[l,l+"-original"]));
 const legacy=courseVoicePools("",base);assert.equal(legacy.validConfig,true);assert.deepEqual(voiceApprovalPayload(legacy.pools,base),audioLocales.map(l=>base[l]));
 const multi=courseVoicePools(JSON.stringify({"en-GB":["british-one","british-two","british-three"]}),base);
 assert.equal(multi.validConfig,true);assert.notDeepEqual(voiceApprovalPayload(multi.pools,base),voiceApprovalPayload(legacy.pools,base));
 const keys=await Promise.all(Array.from({length:60},(_,i)=>courseAudioKey("en-GB","phrase "+i)));
 assert.equal(new Set(keys.map(k=>courseVoiceFor(k,"en-GB",multi.pools))).size,3);
 for(const key of keys){assert.equal(courseVoiceFor(key,"en-GB",multi.pools),courseVoiceFor(key,"en-GB",multi.pools));assert.equal(courseVoiceFor(key,"es-ES",multi.pools),base["es-ES"]);}
 for(const raw of ['{"en-GB":["same","same"]}','{"en-GB":["one"]}','{"fr-FR":["a","b"]}','{"en-GB":["a",""]}','[]','not-json'])assert.equal(courseVoicePools(raw,base).validConfig,false);
});
test("exact Island selection includes only deduplicated revised lesson audio, without changing keys",async()=>{
 const [island,cat]=await Promise.all([islandAudioInventory(),catalogue()]);const rows=cat.rows.filter(r=>r.islandLessons?.length);
 assert.equal(rows.length,island.length);assert.deepEqual(rows.map(r=>r.key).sort(),island.map(r=>r.key).sort());assert.ok(rows.length<cat.rows.length);
 for(const row of rows){const original=island.find(x=>x.key===row.key);assert.deepEqual(row.islandLessons,original.lessons);assert.deepEqual(row.islandUses,original.uses);}
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");assert.match(read("src/AudioAdmin.tsx"),/bookFilter==="island"&&!!r.islandLessons/);
 const edge=read("supabase/functions/course-audio/index.ts");assert.match(edge,/c\.approved===digest/);assert.match(edge,/c\.validConfig/);assert.match(edge,/voiceApprovalPayload\(c.pools,c.voices\)/);assert.match(edge,/const voice=voiceFor\(asset\)/);assert.match(edge,/activeRows\.find/);
});

test("overheard dialogue uses immutable course keys and two consistent planned voices per locale",async()=>{const cat=await catalogue();for(const locale of audioLocales){const rows=cat.rows.filter(r=>r.locale===locale&&r.dialogueSpeaker!==undefined);assert.equal(rows.length,8);const pools={[locale]:["speaker-a","speaker-b","speaker-c"]};for(const r of rows){assert.equal(r.key,await courseAudioKey(locale,r.text));assert.equal(courseVoiceFor(r.key,locale,pools,r.dialogueSpeaker),r.dialogueSpeaker===0?"speaker-a":"speaker-b");assert.ok(r.islandUses.includes("overheard-dialogue"));}}});

test("registered regional cast supplies course pools without research candidates or Lexo",()=>{const cast=JSON.parse(readFileSync(new URL("../assets/voices/voice-cast.json",import.meta.url),"utf8"));const pools=registeredCoursePools(cast.roles);for(const locale of audioLocales){assert.ok(pools[locale].length>=2);assert.ok(!pools[locale].includes(cast.roles.lexo.voices[locale].id));assert.equal(pools[locale].length,new Set(pools[locale]).size);}assert.equal(courseVoicePools(JSON.stringify(pools),{}).validConfig,true);assert.ok(!pools["es-ES"].includes(cast.roles.rune.voices["es-ES"].id));});
