import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseVtt,cueAt} from "../src/lib/collections/vtt.ts";
import {collectionCatalogue} from "../src/lib/collections/catalogue.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("VTT reader keeps timing, speaker and text",()=>{
 const cues=parseVtt("WEBVTT\r\n\r\nNOTE x\r\n\r\nL01\r\n00:00:04.350 --> 00:00:05.570 line:85%\r\n<v Barista>Good morning!\r\n\r\n00:01.000 --> 00:02.000\r\n<i>Hi</i>\r\n");
 assert.deepEqual(cues,[{start:4.35,end:5.57,speaker:"Barista",text:"Good morning!"},{start:1,end:2,speaker:undefined,text:"Hi"}]);
 assert.equal(cueAt(cues,4.4)?.text,"Good morning!");assert.equal(cueAt(cues,3),null);
});
test("every film ships target and support subtitles with one cue per line",()=>{
 for(const film of collectionCatalogue.filter(x=>x.kind==="cinema")){
  const target=parseVtt(read("public"+film.captions));assert.equal(target.length,film.transcript.length,film.id);
  for(const [lang,path] of Object.entries(film.supportCaptions??{})){const s=parseVtt(read("public"+path));assert.equal(s.length,target.length,film.id+" "+lang);}
  assert.ok(film.supportCaptions?.pt,film.id+" needs Portuguese support subtitles");
 }
});
test("cinema player: subtitles on by default, one-tap toggles, immersive screening",()=>{
 const src=read("src/RoomCollection.tsx"),css=read("src/room-experience.css");
 assert.match(src,/on:v\?\.on!==false,translate:v\?\.translate!==false/);
 assert.match(src,/className="compact-film-controls|className="film-controls compact-film-controls/);
 assert.match(src,/className="film-toggle compact-icon"[^>]*aria-pressed=\{prefs\.on\}[^>]*onClick=\{\(\)=>setPref\(\{on:!prefs\.on\}\)\}/);
 assert.match(src,/room-screening/);assert.match(css,/:has\(\.room-screening\)>\.room-header/);
});
