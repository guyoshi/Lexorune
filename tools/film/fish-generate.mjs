// Gera as falas com o elenco fixo do Lexorune (assets/voices/voice-cast.json) via API Fish Audio. Node 18+, sem dependências.
// Alternativa ao conector Fish do Claude, para rodar no seu PC com a sua chave. Uso (raiz do repo):
//   FISH_API_KEY=... node tools/film/fish-generate.mjs assets/films/<slug> en-US es-MX --dry-run   (sem custo)
//   FISH_API_KEY=... node tools/film/fish-generate.mjs assets/films/<slug> en-US es-MX             (gera WAVs)
// Depois: registrar o gasto em docs/management/FISH_AUDIO_COSTS.md.
// Opções: --model <id> (padrão do voice-cast) · --force · --speed 0.95
// Personagem -> papel/tom: film-data.js speakers.<id>.cast = { role: "woman-1", pitch: -1|0|+1 } (semitons; precisa de ffmpeg com rubberband)
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2), root = path.resolve(args[0] || "."), flag = n => args.includes(n), opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const KEY = process.env.FISH_API_KEY, dry = flag("--dry-run"), force = flag("--force"), speed = parseFloat(opt("--speed", "1"));
if (!KEY && !dry) { console.error("Defina FISH_API_KEY"); process.exit(1); }
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, "film-data.js"), "utf8"), ctx); const F = ctx.window.FILM;
const castFile = process.env.LEXO_VOICE_CAST || path.join(repo, "assets/voices/voice-cast.json");
const CAST = JSON.parse(fs.readFileSync(castFile, "utf8")), model = opt("--model", CAST.model || "s3-pro");
const locales = args.filter(a => /^[a-z]{2}-[A-Z]{2}$/.test(a)); if (!locales.length) { console.error("Indique locales: pt-BR en-GB en-US es-ES es-MX"); process.exit(1); }
const voiceFor = (role, loc) => { const r = CAST.roles[role]; if (!r) return null; return (r.voices[loc] && r.voices[loc].id) || (r.voices.default && r.voices.default.id) || null; };
let chars = 0, missing = new Set();
for (const loc of locales) {
  const dir = path.join(root, "audio/voices", loc); fs.mkdirSync(dir, { recursive: true });
  for (const L of F.lines) {
    const c = F.speakers[L.speaker].cast, ref = voiceFor(c.role, loc), text = L[loc.slice(0, 2)], file = path.join(dir, `${L.id}-${L.speaker}.wav`);
    if (!ref) { missing.add(`${c.role}/${loc}`); continue; }
    if (fs.existsSync(file) && !isSilent(file) && !force) { console.log(`= ${loc} ${L.id} já existe`); continue; }
    chars += text.length;
    if (dry) { console.log(`· ${loc} ${L.id} ${L.speaker} [${c.role}${c.pitch ? ` ${c.pitch > 0 ? "+" : ""}${c.pitch}st` : ""}]: "${text}"`); continue; }
    const r = await fetch("https://api.fish.audio/v1/tts", { method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", model },
      body: JSON.stringify({ text, reference_id: ref, format: "wav", sample_rate: 44100, latency: "normal", language: loc, prosody: { speed, volume: 0 } }) });
    if (!r.ok) { console.error(`✗ ${loc} ${L.id}: HTTP ${r.status} ${await r.text()}`); if (r.status === 401 || r.status === 402) process.exit(1); continue; }
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
    if (c.pitch) { const tmp = file + ".tmp.wav"; execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", file, "-af", `rubberband=pitch=${Math.pow(2, c.pitch / 12).toFixed(5)}`, tmp]); fs.renameSync(tmp, file); }
    console.log(`✓ ${loc} ${L.id} ${L.speaker}: "${text}"`);
  }
}
if (missing.size) console.log("Sem voz configurada:", [...missing].join(", "));
console.log(`${dry ? "Seria(m) enviado(s)" : "Enviados"} ${chars} caracteres (modelo ${model}).`);
function isSilent(f) { const b = fs.readFileSync(f); let p = 0; for (let i = 44; i < b.length - 1; i += 128) p = Math.max(p, Math.abs(b.readInt16LE(i))); return p < 300; }
