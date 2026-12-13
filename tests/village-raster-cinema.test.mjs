import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import {execFileSync} from "node:child_process";import {fileURLToPath} from "node:url";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("village cinema references the three raster rigs and requires them before mounting",()=>{
 const source=read("src/lib/collections/village-raster-characters.ts"),loader=read("src/lib/collections/live-film.ts");
 for(const c of ["lexo","oliver","charlie"]){assert.ok(source.includes("/"+c+"/raster/rig.json"));const rig=JSON.parse(read("assets/films/_shared/characters/"+c+"/raster/rig.json"));for(const view of ["front","left","right"]){assert.ok(rig.views[view].parts.head);assert.ok(rig.views[view].face.eyesOpen);assert.ok(rig.views[view].face["mouth-ah"]);}}
 assert.ok(loader.indexOf("player.setRasterCharacters(characters)")<loader.indexOf("player.mount(el)"));assert.match(loader,/outdated village film renderer/);assert.match(source,/preserveAspectRatio="none"/);assert.match(source,/overflow="hidden"/);
});
test("source and published village renderer share the raster hook and preserve the authored timeline",()=>{
 const a="assets/films/welcome-to-our-village/film.js",b="public/collections/films/welcome-to-our-village/film.js",src=read("assets/films/welcome-to-our-village/film.src.js");
 assert.equal(read(a),read(b));assert.ok(read(a).includes(src));assert.match(src,/setRasterCharacters\(characters\)/);assert.match(src,/rot\("head", p.head\)/);
 execFileSync(process.execPath,["--check",fileURLToPath(new URL("../"+b,import.meta.url))]);
});
