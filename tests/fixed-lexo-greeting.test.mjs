import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fixedGreetingLines,fixedGreetingVoices,fixedGreetingKey,fixedGreetingConfig,fixedGreetingDigest} from "../supabase/functions/lexo-fixed-audio/catalogue.ts";
import {lexoFixedLines,lexoFixedAsset,lexoVoiceIds} from "../src/lib/lexo-fixed-audio.ts";
test("server first-use allowlist equals eight authored support lines and stable keys",async()=>{
 assert.deepEqual([...fixedGreetingLines].sort((a,b)=>(a.id+a.locale).localeCompare(b.id+b.locale)),lexoFixedLines().filter(r=>r.id.startsWith("lesson:greet:")).sort((a,b)=>(a.id+a.locale).localeCompare(b.id+b.locale)));
 assert.equal(fixedGreetingLines.length,8);
 for(const r of fixedGreetingLines){assert.equal(fixedGreetingVoices[r.locale],lexoVoiceIds[r.locale]);assert.equal("/audio/lexo/"+await fixedGreetingKey(r.locale,r.text),await lexoFixedAsset(r.locale,r.text));}
});
test("free to paid requires explicit fresh budget approval; cache identity unchanged",async()=>{
 const before=fixedGreetingConfig(Date.UTC(2026,11,31),false),after=fixedGreetingConfig(Date.UTC(2027,0,1),false);
 assert.equal(before.model,"s3-pro-free");assert.equal(before.permitted,true);assert.equal(after.permitted,false);assert.equal(fixedGreetingConfig(Date.UTC(2027,0,1),true).permitted,true);
 assert.notEqual(await fixedGreetingDigest(before.model,500),await fixedGreetingDigest(after.model,500));
 assert.notEqual(await fixedGreetingDigest(before.model,500),await fixedGreetingDigest(before.model,501));
 const src=readFileSync(new URL("../supabase/functions/lexo-fixed-audio/index.ts",import.meta.url),"utf8");
 assert.match(src,/LEXORUNE_FIXED_AUDIO_GENERATION_ENABLED/);assert.match(src,/LEXORUNE_FIXED_AUDIO_APPROVED_CATALOG/);assert.match(src,/reserve_lexo_fixed_audio/);assert.match(src,/upsert:false/);assert.match(src,/prior.data\?\.state==="ready"/);
 assert.doesNotMatch(src,/body\.text|body\.reference_id/);
});
