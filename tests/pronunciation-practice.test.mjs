import test from "node:test";import assert from "node:assert/strict";import {recordingQuality,acousticFrame,pronunciationTip} from "../src/lib/pronunciation-practice.ts";
test("acoustic feedback is recording quality, never phoneme score",()=>{const silent=acousticFrame(new Float32Array(20));assert.equal(recordingQuality([silent,silent,silent]),"quiet");const loud=acousticFrame(new Float32Array(20).fill(1));assert.equal(recordingQuality([loud,loud,loud]),"clipped");assert.equal(recordingQuality([acousticFrame(new Float32Array(20).fill(.1))].flatMap(x=>[x,x,x])),"usable");assert.equal(recordingQuality([]),"unknown");});
test("tips respect language and regional variants",()=>{assert.match(pronunciationTip("hello","es-MX","en-GB"),/silent/);assert.match(pronunciationTip("thanks","en-GB","en-GB"),/teeth/);assert.match(pronunciationTip("thanks","es-MX","en-GB"),/s sound/);assert.match(pronunciationTip("thanks","es-ES","en-GB"),/both/);});

import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("speaking uses two aligned audio lines (model, then learner recording) with on-demand notes",()=>{const p=read("src/PronunciationPractice.tsx"),rows=read("src/AudioPracticeRows.tsx"),wave=read("src/AudioWaveform.tsx"),audio=read("src/round-audio.css"),island=read("src/IslandStudy.tsx"),css=read("src/styles.css"),lib=read("src/lib/audio-waveform.ts");assert.match(p,/<Tip kind="note"[^>]*>\{pronunciationTip/);for(const label of ["modelLabel","recordLabel","ownLabel"])assert.ok(p.includes("label={"+label+"}"));assert.ok(p.includes("aria-label={deleteLabel}"));assert.match(p,/<RoundAudioButton kind="record"[^>]*active=\{state==="recording"\}/);assert.match(p,/name="trash"/);assert.match(p,/document\.hidden/);assert.match(p,/URL\.revokeObjectURL/);assert.match(island,/run.mode==="practice".*includes\(a.kind\)/);assert.match(island,/<StandardLessonTemplate/);assert.match(read("src/StandardLessonTemplate.tsx"),/view.record&&!p.oralRecall&&<PronunciationPractice/);
 // Row 1 = approved model (play + real waveform); row 2 = learner (play + real waveform + delete + microphone).
 assert.match(rows,/pronunciation-row pronunciation-row-model/);assert.match(rows,/pronunciation-row pronunciation-row-own/);assert.match(p,/button:modelVisible\?<RoundAudioButton kind="play" label=\{modelLabel\}/);assert.match(rows,/model\.button\?\?slot\("model"\)/);assert.match(p,/button:url\?<RoundAudioButton kind="play" label=\{ownLabel\}/);assert.match(rows,/own\.button\?\?slot\("own"\)/);assert.match(rows,/remove\?\?slot\("delete"\)/);
 assert.match(audio,/\.pronunciation-practice \.pronunciation-row\{display:grid;grid-template-columns:44px minmax\(0,1fr\) 44px 56px/);assert.match(audio,/\.pronunciation-practice \.pronunciation-row-model\{grid-template-columns:44px minmax\(0,1fr\)/);assert.match(audio,/\.pronunciation-practice \.pronunciation-row>\.record-slot\{[^}]*visibility:hidden/);assert.match(audio,/\.audio-wave\{display:flex/);
 // Waveforms follow real playback positions and real capture; no random bars remain.
 assert.match(wave,/aria-hidden="true"/);assert.match(wave,/data-played=\{progress!==null&&i<reached\?"true":"false"\}/);assert.match(p,/player\.current\.play\(phrase,variant,setAudio,1,undefined,waveHooks\)/);assert.match(p,/progress:audio==="playing"\?modelProgress:null/);assert.match(p,/progress:ownPlaying\?ownProgress:null/);assert.match(p,/liveWaveLevel\(frame\.rms\)/);assert.match(p,/waveformFromBlob\(blob\)/);assert.doesNotMatch(p,/pronunciation-activity|animationDelay/);assert.doesNotMatch(css,/pronunciation-actions|pronunciation-activity|desktop-audio-pulse/);
 assert.match(lib,/export function channelWaveform/);assert.match(lib,/export async function waveformFromBlob/);assert.match(css,/\.practice \.compact-listen\{width:60px/);
 assert.match(audio,/\.pronunciation-practice \.pronunciation-row>\.pronunciation-delete\{[^}]*box-shadow:none/);});

import {execFileSync} from "node:child_process";
test("pronunciation reference list includes revised Island, phonetic contrasts, Village and Forest",()=>{
 const refs=JSON.parse(execFileSync(process.execPath,["--experimental-strip-types","scripts/pronunciation-references.mjs"],{encoding:"utf8"}));
 assert.ok(refs.es.includes("¿Eres Ana?"));
 assert.ok(refs.en.includes("Are you Ana?"));
 assert.ok(refs.es.includes("¡Hola!"));
 assert.ok(refs.en.includes("ship"));
 assert.ok(refs.en.includes("I have a brother.") || refs.en.includes("I've got a brother."));
});
