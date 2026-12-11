import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const base=new URL("../assets/films/",import.meta.url),read=p=>readFileSync(new URL(p,base),"utf8");
test("village film embeds the current shared character parts",()=>{
  const film=read("welcome-to-our-village/film.js"),begin=film.indexOf("const ASSETS=")+"const ASSETS=".length,end=film.indexOf(";\n/* Runtime",begin);
  assert.ok(begin>12&&end>begin);
  const assets=JSON.parse(film.slice(begin,end));
  for(const id of ["lexo","rabbit","dog"])for(const view of ["front","left","right"]){
    const rig=JSON.parse(read(`_shared/characters/${id}/rig.json`)),dir=view==="front"?"parts":`views/${view}/parts`;
    const parts=new Set(rig.views[view].layers.map(l=>l.part));
    for(const variants of Object.values(rig.variants))for(const p of variants)parts.add(p);
    for(const p of parts){const svg=read(`_shared/characters/${id}/${dir}/${p}.svg`),inner=svg.replace(/^[\s\S]*?<svg[^>]*>/,"").replace(/<\/svg>\s*$/,"").trim();assert.equal(assets.char[id].views[view].parts[p],inner,`${id}/${view}/${p}`);}
  }
});
