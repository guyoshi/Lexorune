// Mede a duração real de cada WAV de voz e grava o fim de cada fala por idioma.
// Uso (pasta do filme): node tools/sync-from-audio.mjs en en-US [--apply]
// --apply grava timing/<lang>.json (fim = início + duração + 0,05 s; usado pelo export para a boca)
// e põe em film-data.js o maior fim entre todos os timing/*.json (usado nas legendas).
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lang = process.argv[2], loc = process.argv[3], apply = process.argv.includes("--apply");
if (!lang || !loc) { console.error("Uso: node tools/sync-from-audio.mjs <lang> <locale-da-voz> [--apply]"); process.exit(1); }
const src = fs.readFileSync(path.join(root, "film-data.js"), "utf8");
const ctx = { window: {} }; vm.runInNewContext(src, ctx); const F = ctx.window.FILM;
function wavDur(file) { const b = fs.readFileSync(file); let o = 12, rate = 0, ch = 1, bits = 16;
  while (o < b.length) { const id = b.toString("ascii", o, o + 4), n = b.readUInt32LE(o + 4);
    if (id === "fmt ") { ch = b.readUInt16LE(o + 10); rate = b.readUInt32LE(o + 12); bits = b.readUInt16LE(o + 22); }
    if (id === "data") return n / (rate * ch * bits / 8); o += 8 + n + (n % 2); } return 0; }
const timing = {};
F.lines.forEach((L, i) => {
  const f = path.join(root, "audio/voices", loc, `${L.id}-${L.speaker}.wav`); if (!fs.existsSync(f)) return console.log(L.id, "sem arquivo");
  const d = wavDur(f), end = +(L.start + d + 0.05).toFixed(2), next = F.lines[i + 1]; timing[L.id] = end;
  const warn = next && end + 0.5 > next.start ? `  ⚠ menos de 0,5 s até ${next.id} (${next.start}): mova o start das falas seguintes` : "";
  console.log(`${L.id} ${L.speaker.padEnd(7)} ${d.toFixed(2)} s  fim ${end}${warn}`);
});
if (apply) {
  const tdir = path.join(root, "timing"); fs.mkdirSync(tdir, { recursive: true });
  fs.writeFileSync(path.join(tdir, `${lang}.json`), JSON.stringify(timing, null, 1));
  const all = fs.readdirSync(tdir).filter(f => f.endsWith(".json")).map(f => JSON.parse(fs.readFileSync(path.join(tdir, f), "utf8")));
  let out = src;
  for (const L of F.lines) { const m = Math.max(...all.map(t => t[L.id] || 0)); if (m) out = out.replace(new RegExp(`(id: "${L.id}"[^\\n]*?end: )[\\d.]+`), `$1${m.toFixed(2)}`); }
  fs.writeFileSync(path.join(root, "film-data.js"), out); console.log(`timing/${lang}.json e film-data.js atualizados`);
}
