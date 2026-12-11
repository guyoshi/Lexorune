// Monta film.js = assets.gen (SVGs da biblioteca _shared, embutidos) + film.src.js (timeline e renderizador).
// Uso (pasta do filme): node tools/build-film.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), S = path.resolve(root, "../_shared");
const rd = f => fs.readFileSync(path.join(S, f), "utf8"), js = f => JSON.parse(rd(f));
const inner = s => s.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").trim();
const A = { char: {}, bg: {}, obj: {}, furn: {}, fx: {}, meta: {} };
for (const c of ["lexo", "rabbit", "dog"]) {
  const rig = js(`characters/${c}/rig.json`), ch = { views: {}, expressions: rig.expressions, visemes: rig.visemes, anchor: rig.anchorByView, variants: rig.variants };
  for (const v of ["front", "left", "right"]) {
    const dir = v === "front" ? "parts" : `views/${v}/parts`, parts = {};
    for (const group of Object.values(rig.variants)) for (const p of group) parts[p] = inner(rd(`characters/${c}/${dir}/${p}.svg`));
    const layers = rig.views[v].layers.map(l => ({ part: l.part, pivot: l.pivot }));
    for (const l of layers) if (!(l.part in parts)) parts[l.part] = inner(rd(`characters/${c}/${dir}/${l.part}.svg`));
    ch.views[v] = { layers, parts };
  }
  A.char[c] = ch;
}
for (const b of ["living-room", "village-square", "village-street", "kitchen"]) A.bg[b] = Object.fromEntries(["base", "distant", "middle", "front"].map(l => [l, inner(rd(`backgrounds/${b}/${l}.svg`))]));
const om = Object.fromEntries(js("objects/objects.json").objects.map(o => [o.id, o]));
for (const o of ["book", "backpack", "chair", "cooking-pot", "cooking-pot-lid", "soup-bowl", "bread", "plate", "map", "frying-pan"]) A.obj[o] = { ...om[o], svg: inner(rd(`objects/${om[o].file}`)) };
const fm = Object.fromEntries(js("furniture/furniture.json").furniture.map(f => [f.id, f]));
for (const f of ["wooden-table"]) A.furn[f] = { ...fm[f], svg: Object.fromEntries(fm[f].layers.map(l => [l.part, inner(rd(`furniture/${l.file}`))])) };
const fx = Object.fromEntries(js("effects/effects.json").effects.map(e => [e.id, e]));
for (const e of ["sparkle", "steam", "puff", "swoosh"]) A.fx[e] = { durationMs: fx[e].durationMs, pivot: fx[e].pivot, reducedMotionFrame: fx[e].reducedMotionFrame, frames: fx[e].frames.map(f => inner(rd(`effects/${f}`))) };
const out = `/* Lexoland Film — Bem-vindo à nossa vila (gerado por tools/build-film.mjs a partir de film.src.js + _shared). Não editar à mão. */\n(function(){"use strict";\nconst ASSETS=${JSON.stringify(A)};\n` + fs.readFileSync(path.join(root, "film.src.js"), "utf8") + "\n})();\n";
fs.writeFileSync(path.join(root, "film.js"), out); console.log("film.js", (out.length / 1024).toFixed(0), "KB");
