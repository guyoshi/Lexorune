// Gera VTT (alvo + apoio) e manifest.json em public/collections/films/<slug>/, e o cue sheet em <filme>/cue-sheet.csv
// Uso (pasta do filme): node tools/build-data.mjs [pastaDeSaida]
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..");
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, "film-data.js"), "utf8"), ctx);
const slug = path.basename(root), F = ctx.window.FILM;
const out = path.resolve(process.argv[2] || path.join(root, "../../../public/collections/films", slug));
const langs = Object.keys(F.videos || { en: 1, es: 1 });
fs.mkdirSync(out, { recursive: true });
const ts = s => { s = Math.max(0, s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = (s % 60).toFixed(3).padStart(6, "0"); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${x}`; };
// Uma legenda por idioma presente nas falas (chaves de 2 letras: en, es, pt, ...). Novo idioma = nova chave em cada fala.
const fileCode = k => k === "pt" ? "pt-BR" : k;
const tracks = Object.fromEntries(Object.keys(F.lines[0]).filter(k => k !== "id" && /^[a-z]{2}$/.test(k)).map(k => [fileCode(k), [k, `Lexoland subtitles (${k})`]]));
for (const L of F.lines) for (const [, [k]] of Object.entries(tracks)) if (!L[k]?.trim()) { console.error(`Falta texto "${k}" em ${L.id}`); process.exit(1); }
for (const [code, [key, label]] of Object.entries(tracks)) {
  let v = `WEBVTT - ${F.title[code] || F.title.en} — ${label}\n\nNOTE Lexoland Film 001 v${F.version}. Tempos: maior duração real entre as vozes de cada fala.\n\n`;
  for (const L of F.lines) v += `${L.id}\n${ts(L.start - 0.05)} --> ${ts(L.end + 0.45)} line:85%\n<v ${(F.speakers[L.speaker].name[code] || F.speakers[L.speaker].name.en)}>${L[key]}\n\n`;
  fs.writeFileSync(path.join(out, `${slug}.${code}.vtt`), v);
}
// cue sheet para o Fish Audio (uma linha por fala e locale)
const csvq = s => `"${String(s).replace(/"/g, '""')}"`;
let csv = "line_id,character,locale,text,intent,file,start_s,end_s,slot_s,notes\n";
for (const loc of F.voiceLocales) for (const L of F.lines) {
  const k = loc.slice(0, 2);
  csv += [L.id, L.speaker, loc, csvq(L[k]), csvq(L.intent), `audio/voices/${loc}/${L.id}-${L.speaker}.wav`, L.start.toFixed(2), L.end.toFixed(2), (L.end - L.start).toFixed(2),
    csvq((L.novelty ? "Novidade apoiada por gesto (glossário). " : "") + (k === "es" ? "ES formal (usted); Ana feminino (perdida). " : "") + "Pausa de 0,5–1 s entre falantes; não acelerar.")].join(",") + "\n";
}
fs.writeFileSync(path.join(root, "cue-sheet.csv"), csv);
// manifesto para o catálogo/cinema
const manifest = {
  id: F.id, version: F.version, title: F.title, durationSeconds: F.duration, fps: F.fps, width: F.width, height: F.height, audience: F.audience,
  media: { live: { script: "film.js", data: "film-data.js", timing: Object.fromEntries(langs.map(l => [l, `timing/${l}.json`])) }, audio: Object.fromEntries(langs.map(l => [l, `${slug}.${l}.webm`])), poster: "poster.webp",
    subtitles: Object.keys(tracks).map(c => ({ srclang: c, kind: c === "pt-BR" ? "captions-support" : "subtitles", file: `${slug}.${c}.vtt` })) },
  voiceLocales: F.voiceLocales, scenes: F.scenes,
  lines: F.lines.map(L => ({ id: L.id, speaker: L.speaker, start: L.start, end: L.end, en: L.en, es: L.es, pt: L.pt, novelty: !!L.novelty,
    files: Object.fromEntries(F.voiceLocales.map(l => [l, `audio/voices/${l}/${L.id}-${L.speaker}.wav`])) })),
  glossary: F.glossary, interactive: F.interactive, sfx: F.sfx, ambience: F.ambience,
  rights: { origin: "Original Lexorune (animação, cenário, personagens e efeitos sintetizados)", thirdParty: "nenhum", font: "Fredoka (SIL OFL 1.1) apenas no player", voices: "Fish Audio, elenco fixo em assets/voices/voice-cast.json" },
  status: F.status || "Assistir não conta como domínio."
};
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log("ok ->", out);
