import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {postcardFilms} from "../src/lib/collections/postcard-films.ts";
import {parseVtt} from "../src/lib/collections/vtt.ts";
const file=src=>"public"+src;
test("15 cultural postcards have three locale versions, synchronised captions, images and sources",()=>{
 assert.equal(postcardFilms.length,45);
 assert.equal(new Set(postcardFilms.map(x=>x.slot)).size,15);
 for(const {film,credits,source,quiz} of postcardFilms){
  assert.ok(/^https:\/\//.test(source));assert.equal(quiz.length,6);assert.ok(credits.length);
  for(const src of [film.video,film.live.script,film.live.data,film.live.timing,film.captions,film.supportCaptions.pt,...Object.values(film.supportCaptions)])assert.ok(existsSync(file(src)),src);
  const target=parseVtt(readFileSync(file(film.captions),"utf8"));
  assert.equal(target.length,6);
  for(const src of Object.values(film.supportCaptions)){
   const cues=parseVtt(readFileSync(file(src),"utf8"));assert.deepEqual(cues.map(c=>[c.start,c.end]),target.map(c=>[c.start,c.end]));
  }
  const data=JSON.parse(readFileSync(file(film.live.data),"utf8").trim().replace(/^window\.FILM=/,"").replace(/;$/,""));
  for(const line of data.lines)assert.ok(existsSync(file(line.src)),line.src);
 }
});
