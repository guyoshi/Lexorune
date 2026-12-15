import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cleanPersonalMemory,compactPersonalMemory} from "../src/lib/personal-memory.ts";
import {sessionPrompt,defaultPreferences} from "../src/lib/ai-exchange.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("personal memory permits specific facts but strips unexpected keys and bounds context",()=>{const p=cleanPersonalMemory({dreams:"  Travel to Africa  ",projects:"Writes fantasy books",email:"no",interests:"x".repeat(300)});assert.equal(p.dreams,"Travel to Africa");assert.equal(p.projects,"Writes fantasy books");assert.equal(p.interests.length,200);assert.equal(p.email,undefined);assert.deepEqual(compactPersonalMemory(p,["projects"]),{projects:"Writes fantasy books"});assert.deepEqual(compactPersonalMemory(p,["projects"],10),{});});
test("specific personal details are absent from all default exchanges and require explicit manual consent",()=>{const p={...defaultPreferences,personalisation_consent:true,personal_memory:{dreams:"Travel to Africa"}};const req={id:"synthetic",phase_id:"island.greet",target_locale:"en-GB",route_version:"0.1.0",objectives:["hello"]};assert.doesNotMatch(sessionPrompt(req,1,{hello:"Hello"},p,"en-GB"),/Travel to Africa/);assert.match(sessionPrompt(req,1,{hello:"Hello"},p,"en-GB",undefined,undefined,[],true),/Travel to Africa/);const s=read("src/SessionExchange.tsx");assert.match(s,/shareLanguages\?knownLanguages:\[\],sharePersonal/);assert.doesNotMatch(s,/const githubPrompt[^\n]*sharePersonal/);});
test("chat sends one bounded text exchange and intentional release triggers consented audio processing",()=>{const s=read("src/StudioLexoChat.tsx"),w=read("src/WhatsLexo.tsx");assert.match(s,/send\(text,previous.current\)/);assert.match(s,/URL.createObjectURL\(blob\)/);assert.match(s,/const cap=12/);assert.match(s,/getTracks\(\).forEach/);assert.match(s,/URL.revokeObjectURL/);assert.doesNotMatch(s,/functions.invoke|FormData|useRecording\(|"Transcribe"/);assert.match(s,/if\(!learner\|\|!transcribe\|\|!consent\|\|!enabled/);assert.match(s,/if\(learner\)void processAudio\(blob,id\)/);assert.match(s,/await transcribe\(blob\)/);assert.match(s,/await respond\(text,true\)/);assert.match(s,/intentional.current&&!document.hidden/);assert.match(s,/fromAudio&&learner&&autoVoice&&m.speechRequestId/);assert.match(s,/await respond\(text,false\)/);assert.match(w,/autoVoice=\{false\}/);assert.match(w,/confirm:true/);});

test("voice replies only use a verified text receipt, free model and private cache",async()=>{const {chatSpeechText,chatAudioKey,chatFreeEnds}=await import("../supabase/functions/native-ai-pilot/protocol.ts");assert.equal(chatSpeechText("Hello\n there"),"Hello there");assert.equal(chatSpeechText("[whisper] Hello"),null);assert.equal(chatFreeEnds,Date.UTC(2027,0,1));assert.equal(await chatAudioKey("a","en-GB","Hello"),await chatAudioKey("a","en-GB","Hello"));assert.notEqual(await chatAudioKey("a","en-GB","Hello"),await chatAudioKey("b","en-GB","Hello"));const s=read("supabase/functions/native-ai-pilot/index.ts"),c=read("src/StudioLexoChat.tsx");assert.match(s,/receipt.data.reply_audio_hash!==await chatReplyHash/);assert.match(s,/Date.now\(\)<chatFreeEnds/);assert.match(s,/model:"s3-pro-free"/);assert.match(s,/createSignedUrl\(path,120\)/);assert.match(c,/speak\(m.speechRequestId,m.text\)/);assert.match(c,/voiceUrls.current.forEach/);});

test("exercise answers cannot extract, revise or forget personal memory",async()=>{
 const {parseContextualLexoReply,contextualLexoMessages}=await import("../supabase/functions/native-ai-pilot/protocol.ts");
 const x={purpose:"chat",variant:"en-GB",ui:"en-GB",message:"I like listening to music."};
 const course={variant:"en-GB",ui:"en-GB",goal:"culture",declaredLevel:"beginner",approvedPhases:[],reviewedExamples:[],allowMemory:true,allowInterest:true};
 const raw=JSON.stringify({feedback:"Good example.",outcome:"explain",next:"",newExpression:null,memoryInterest:"music",memoryFacts:[{field:"interests",fact:"I like listening to music."}]});
 const chat=parseContextualLexoReply(raw,x,course);assert.equal(chat?.memoryInterest,"music");
 const exercise={...course,activity:{kind:"lesson_help"}};
 const reply=parseContextualLexoReply(raw,x,exercise);assert.equal(reply?.memoryInterest,null);assert.deepEqual(reply?.memoryFacts,[]);
 assert.match(contextualLexoMessages(x,exercise)[0].content,/Do not extract, change or forget personal memory/);
 const source=read("supabase/functions/native-ai-pilot/index.ts");
 assert.match(source,/const allowMemory=consent&&b\.action==="whatslexo"/);
 assert.match(source,/if\(allowMemory\)\{const forget=explicitForget/);
});
