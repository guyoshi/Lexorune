import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {recogniseSpeech,speechRecognitionModel,speechRecognitionRetryModel} from "../supabase/functions/_shared/speech-recognition.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("one transport recognises all four course locales with identical configuration and no answer prompt",async()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
  const audio=new Blob(["sample"],{type:"audio/wav"});
  await recogniseSpeech({audio,locale,key:"dummy"},async (url,options)=>{
   assert.equal(url,"https://api.groq.com/openai/v1/audio/transcriptions");
   assert.equal(options.body.get("model"),speechRecognitionModel);
   assert.equal(options.body.get("language"),locale.slice(0,2));
   assert.equal(options.body.get("temperature"),"0");
   assert.equal(options.body.get("response_format"),"verbose_json");
   assert.equal(options.body.has("prompt"),false);
   assert.equal(await options.body.get("file").text(),"sample");
   return new Response('{"text":"sample"}');
  });
 }
 assert.equal(speechRecognitionRetryModel,"whisper-large-v3");
});
test("all online ASR callers depend on central transport, generic practice shares quota without official evidence",()=>{
 for(const name of ["guardian-official","guardian-village","guardian-forest","island-phase-beta","guardian-audio-beta","guardian-audio-pilot","lesson-oral-pilot","native-ai-pilot"]){
  const source=read("supabase/functions/"+name+"/index.ts");
  assert.match(source,/recogniseSpeech\(\{/);assert.doesNotMatch(source,/api\.groq\.com\/openai\/v1\/audio\/transcriptions/);
 }
 const beta=read("supabase/functions/guardian-audio-beta/index.ts"),sql=read("supabase/migrations/20261219012539_shared_speech_practice.sql");
 assert.match(beta,/lexorune_speech_practice_reserve/);
 assert.match(sql,/guardian_beta_budget where singleton for update/);
 assert.match(sql,/p_locale,null,null,p_audio_ms/);
 assert.doesNotMatch(sql,/guardian_assessment_receipts|guardian_rescues/);
 const capture=read("src/lib/oral-review.ts"),client=read("src/lib/speech-recognition.ts");
 assert.match(capture,/recogniseRecordedSpeech/);
 assert.doesNotMatch(capture,/webkitSpeechRecognition|new SpeechRecognition/);
 assert.match(client,/howToSeenAccount\("oral-consent"\)/);
 assert.match(client,/speech-recognise/);
 assert.match(read("src/PronunciationPractice.tsx"),/oralBetaActive=!!\(!lab&&state==="ready"/);
});
