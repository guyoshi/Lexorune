import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {WAVE_BARS,channelWaveform,phraseWaveform,liveWaveLevel,waveformFromBlob,playbackFraction} from "../src/lib/audio-waveform.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");

test("waveforms use real samples and normalize without inventing data",()=>{
 assert.deepEqual(channelWaveform(new Float32Array(0)),[]);
 const channel=new Float32Array(400);channel[10]=.25;channel[200]=.5;channel[390]=1;
 const peaks=channelWaveform(channel,4);
 assert.equal(peaks.length,4);assert.ok(peaks.every(x=>x>=.08&&x<=1));
 assert.equal(peaks[0],Math.max(.08,.25));
 assert.equal(peaks[3],1);
 assert.equal(peaks[1],.08);
 assert.equal(liveWaveLevel(0),0);assert.equal(liveWaveLevel(-1),0);assert.equal(liveWaveLevel(.2),1);assert.equal(liveWaveLevel(Number.NaN),0);
 assert.equal(phraseWaveform("Hello!").length,WAVE_BARS);
});

test("phrase signature is stable and only a placeholder until the decoded clip arrives",()=>{
 const a=phraseWaveform("Good morning!"),b=phraseWaveform("Good morning!"),c=phraseWaveform("Good night!");
 assert.deepEqual(a,b);assert.notDeepEqual(a,c);
 assert.ok(a.every(x=>x>=.12&&x<=1));
});

test("the learner line keeps moving when MediaRecorder reports duration as Infinity",()=>{
 // Chrome/Firefox WebM and iOS MP4 recordings carry no duration header until played to the end.
 assert.equal(playbackFraction(1,Infinity,2),.5);
 assert.equal(playbackFraction(1,Number.NaN,2),.5);
 assert.equal(playbackFraction(0,Infinity,1.5),0);
 assert.equal(playbackFraction(5,2,1.5),1);
 assert.equal(playbackFraction(1,4,2),.25);
 assert.equal(playbackFraction(1,Infinity,0),null);
 assert.equal(playbackFraction(1,0,-1),null);
 assert.equal(playbackFraction(-1,2,2),null);
 assert.equal(playbackFraction(Number.NaN,2,2),null);
});

test("decoding missing audio returns no peaks instead of throwing",async()=>{
 const peaks=await waveformFromBlob(new Blob([new Uint8Array([1,2,3])],{type:"audio/webm"}));
 assert.deepEqual(peaks,[]);
});

test("two aligned audio lines reserve their slots and follow real capture and playback",()=>{
 const ui=read("src/PronunciationPractice.tsx"),rows=read("src/AudioPracticeRows.tsx"),wave=read("src/AudioWaveform.tsx"),audio=read("src/round-audio.css"),player=read("src/lib/course-audio.ts"),css=read("src/styles.css");
 // Row 1 model, row 2 learner; hidden placeholders keep the same positions before/after recording.
 assert.match(rows,/pronunciation-row pronunciation-row-model/);assert.match(rows,/pronunciation-row pronunciation-row-own/);
 assert.match(rows,/slot\("model"\)/);assert.match(rows,/slot\("own"\)/);assert.match(rows,/slot\("delete"\)/);assert.match(ui,/<AudioPracticeRows /);assert.match(read("src/SpeechRecallCheck.tsx"),/<AudioPracticeRows /);
 assert.match(audio,/grid-template-columns:44px minmax\(0,1fr\) 44px 56px/);assert.match(audio,/grid-template-columns:44px minmax\(0,1fr\)/);
 // Lower wave reacts to the real microphone RMS; after recording it uses the decoded peaks.
 assert.match(ui,/liveWaveLevel\(frame\.rms\)/);assert.match(ui,/waveformFromBlob\(blob\)/);assert.match(wave,/data-played=\{progress!==null&&i<reached/);
 assert.doesNotMatch(ui,/desktop-only pronunciation-activity|animationDelay/);assert.doesNotMatch(css,/pronunciation-activity|desktop-audio-pulse/);
 // Progress comes from the shared player and resets when playback stops.
 assert.match(player,/export type PlaybackHooks/);assert.match(player,/progressSink=null;sink\?\.\(null\)/);assert.match(player,/const started=context\.currentTime,duration/);assert.match(player,/el\.currentTime\/d/);
 // The learner line advances with the measured capture length when the blob has no duration header.
 assert.match(ui,/ownSeconds\.current=ms\/1000/);assert.match(ui,/const fraction=playbackFraction\(el\.currentTime,el\.duration,ownSeconds\.current\);if\(fraction!==null\)setOwnProgress\(fraction\)/);assert.match(ui,/progress:audio==="playing"\?modelProgress:null/);assert.match(ui,/progress:ownPlaying\?ownProgress:null/);
 // One playback replaces the other and recording still uses the shared hold/click contract.
 assert.match(ui,/if\(audio==="playing"\)\{player\.current\.stop\(\);setAudio\("idle"\);return;\}onBefore\?\.\(\);stopPlayback\(\)/);
 assert.match(ui,/if\(!el\.paused\)\{el\.pause\(\);return;\}onBefore\?\.\(\);player\.current\.stop\(\)/);
 assert.match(ui,/useHoldRecording\(/);assert.match(ui,/aria-label=\{deleteLabel\}/);
 // Official oral challenges keep their own recorder contract.
 assert.match(audio,/\.official-speech \.pronunciation-actions\{display:flex/);
});
