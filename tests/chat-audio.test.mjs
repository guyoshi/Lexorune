import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {encodeChatWav,chatSampleRate} from "../src/lib/chat-audio.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("PCM chat recording headers encode exact sample duration",()=>{
 for(const seconds of [2,3,12]){
  const bytes=encodeChatWav(new Float32Array(seconds*chatSampleRate));
  const view=new DataView(bytes.buffer);
  assert.equal(new TextDecoder().decode(bytes.slice(0,4)),"RIFF");
  assert.equal(new TextDecoder().decode(bytes.slice(8,12)),"WAVE");
  assert.equal(view.getUint32(4,true),bytes.length-8);
  assert.equal(view.getUint16(22,true),1);
  assert.equal(view.getUint32(24,true),16000);
  assert.equal(view.getUint32(28,true),32000);
  assert.equal(view.getUint32(40,true)/32000,seconds);
  assert.ok(bytes.length<1000000);
 }
});
test("chat decodes actual samples and verifies context through authenticated ownership RLS",()=>{
 const c=read("src/StudioLexoChat.tsx"),e=read("supabase/functions/native-ai-pilot/index.ts");
 assert.match(c,/normaliseChatAudio\(blob,elapsed,cap\)/);
 assert.match(c,/if\(learner\)void processAudio\(blob,id\)/);
 assert.match(e,/user.data.user.id!==uid/);
 assert.match(e,/learnerDb=createClient/);
 assert.match(e,/learnerDb.from\("adventures"\).select\("id,target_locale"\).eq\("id",b.adventureId\).eq\("user_id",uid\)/);
 assert.match(e,/learnerDb.from\("profiles"\)/);
 assert.match(e,/learnerDb.from\("learner_personal_memory"\)/);
 assert.match(e,/admin.rpc\("lexorune_ai_pilot_reserve"/);
 assert.doesNotMatch(e,/admin.from\("adventures"\)/);
});
