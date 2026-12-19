import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("speech disclosure is collapsed, accessible, and honest about local evaluation",()=>{
 const s=read("src/SpeechTranscript.tsx");
 assert.match(s,/<details className="speech-transcript">/);
 assert.match(s,/summary aria-label=\{label\}/);
 assert.match(s,/text\?\.trim\(\)/);
 assert.match(s,/avaliação local compara a pronúncia, não transcreve/);
 for(const p of ["PronunciationPractice","SpeechRecallCheck","LessonReview","GuardianIntentSpeech","GuardianAudioBeta","OfficialPhaseChallenge","LocalStandardLesson"])assert.match(read("src/"+p+".tsx"),/<SpeechTranscript/);
 assert.match(read("src/PronunciationPractice.tsx"),/text=\{meaning\?\.text\}/);
});
test("oral feedback uses unique attempt keys and Lexoville has a shipped fallback",()=>{
 const s=read("src/LessonOralBeta.tsx"),audio=read("src/lib/sfx.ts");
 assert.match(s,/const requestId=crypto.randomUUID\(\)/);
 assert.match(s,/"oral-"\+requestId,"production"/);
 assert.match(audio,/lexovilaAmbience=\{url:"\/audio\/ambience\/village.mp3",volume:\.24\}/);
 assert.ok(existsSync(new URL("../public/audio/ambience/village.mp3",import.meta.url)));
 const lexovilleFiles={base:"Lexoville (Layer 1 - Base).m4a",harmony:"Lexoville (Layer 2 - Harmony).m4a",rhythm:"Lexoville (Layer 3 - Rhythm).m4a",full:"Lexoville (Full - Seamless Loop).m4a"};
 for(const [id,file] of Object.entries(lexovilleFiles)){assert.ok(audio.includes('"sanctuary-'+id+'":{url:"/audio/music/'+encodeURI(file)+'",volume:.14}'));assert.ok(existsSync(new URL("../public/audio/music/"+file,import.meta.url)),file);}
 assert.match(audio,/fallback=makeTrack\(lexovilaAmbience\)/);
});
