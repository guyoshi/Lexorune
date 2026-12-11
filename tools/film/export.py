"""Exporta um curta de Lexoland em MP4 comprimido, pronto para public/.

Uso (na raiz do repo) — padrão desde 10/12/2026 = ao vivo + Opus:
  python3 tools/film/export.py assets/films/<slug> --lang en --voices en-US
  python3 tools/film/export.py assets/films/<slug> --lang es --voices es-MX

Padrão (ao vivo): não filma nada. Grava só o mix de áudio do idioma em Opus/WebM
(<slug>.<lang>.webm, 40 kb/s mono) e publica o renderizador (film.js, film-data.js,
timing/<lang>.json) em public/. O app desenha o SVG ao vivo e as bocas seguem o
timing do idioma, então há um visual único e um áudio por idioma.
--mp4: modo antigo, MP4 por idioma (só se o SVG não servir e com aprovação do criador).

Passos: aplica timing/<lang>.json (fim de cada fala = duração real da voz), filma
frame.html cena a cena, mixa vozes + ambiência (com ducking) + efeitos e grava
public/collections/films/<slug>/<slug>.<lang>.mp4 no padrão de compressão.
Opções: --out <arquivo.mp4> · --crf 28 · --audio-only (reaproveita as cenas já filmadas)
Requisitos: Python 3 com playwright e numpy, Chrome/Chromium, ffmpeg.
"""
import argparse, asyncio, json, os, re, shutil, subprocess, sys, tempfile, wave
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("film"); ap.add_argument("--lang", required=True); ap.add_argument("--voices", required=True)
ap.add_argument("--out"); ap.add_argument("--crf", default="28"); ap.add_argument("--audio-only", action="store_true"); ap.add_argument("--mp4", action="store_true")
a = ap.parse_args(); a.live = not a.mp4
FILM = os.path.abspath(a.film); slug = os.path.basename(FILM.rstrip("/"))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PUB = os.path.join(ROOT, "public/collections/films", slug)
OUT = a.out or os.path.join(PUB, f"{slug}.{a.lang}." + ("webm" if a.live else "mp4"))
WORK = os.path.join(tempfile.gettempdir(), f"lexo-film-{slug}-{a.lang}"); os.makedirs(WORK, exist_ok=True)

# 1. Cópia de trabalho com os tempos do idioma (a boca segue o fim real de cada fala)
SRC = os.path.join(WORK, "src"); shutil.rmtree(SRC, ignore_errors=True)
shutil.copytree(FILM, SRC, ignore=shutil.ignore_patterns("voices", "tools", "timing"))
data = open(os.path.join(FILM, "film-data.js"), encoding="utf8").read()
tf = os.path.join(FILM, "timing", f"{a.lang}.json")
if os.path.exists(tf):
    ends = json.load(open(tf))
    data = re.sub(r'(id: "(L\d+)",[^\n]*?end: )([\d.]+)', lambda m: m.group(1) + (f"{ends[m.group(2)]:.2f}" if m.group(2) in ends else m.group(3)), data)
else:
    print(f"aviso: {tf} não existe; usando os tempos de film-data.js")
open(os.path.join(SRC, "film-data.js"), "w", encoding="utf8").write(data)

num = lambda k: float(re.search(rf"\b{k}: ([\d.]+)", data).group(1))
D, FPS, W, H = num("duration"), int(num("fps")), int(num("width")), int(num("height"))
SCENES = [(float(s), float(e)) for s, e in re.findall(r'id: "S\d+[^"]*",\s+start: ([\d.]+),\s+end: ([\d.]+)', data)]
LINES = re.findall(r'id: "(L\d+)", speaker: "(\w+)",\s+start: ([\d.]+)', data)
SFX = re.findall(r'file: "([^"]+)",\s+at: ([\d.]+),\s+gain: ([\d.]+)', data)
ENC = ["-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", a.crf, "-pix_fmt", "yuv420p", "-r", str(FPS), "-g", str(FPS * 2)]

# 2. Filmagem: um MP4 por cena, já no padrão final (concat sem recodificar)
async def shoot():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        exe = os.environ.get("CHROME") or next((c for c in ["/usr/bin/google-chrome", "/usr/bin/chromium"] if os.path.exists(c)), None)
        b = await p.chromium.launch(**({"executable_path": exe} if exe else {}))
        pg = await b.new_page(viewport={"width": W, "height": H})
        await pg.goto("file://" + SRC + "/frame.html"); await pg.wait_for_function("window.ready")
        for i, (s, e) in enumerate(SCENES):
            dst = f"{WORK}/s{i+1:02d}.mp4"; tmp = dst[:-4] + ".tmp.mp4"
            ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-", *ENC, tmp], stdin=subprocess.PIPE)
            for f in range(round(s * FPS), round(e * FPS)):
                await pg.evaluate(f"LexoFilm.render({f / FPS})")
                ff.stdin.write(await pg.screenshot(type="jpeg", quality=92))
            ff.stdin.close()
            if ff.wait() != 0: sys.exit("ffmpeg falhou na cena %d" % (i + 1))
            os.replace(tmp, dst); print(f"cena {i+1}/{len(SCENES)} ok", flush=True)
        await b.close()
if not (a.audio_only or a.live): asyncio.run(shoot())

# 3. Mixagem: vozes + ambiência com ducking + efeitos
SR = 44100; N = int(SR * D)
def dec(path):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768
mix = np.zeros(N, np.float32); duck = np.full(N, 0.22, np.float32)
am = re.search(r'ambience:\s*(?:\{\s*file: )?"([^"]+)"', data)
if am and os.path.exists(os.path.join(FILM, am.group(1))):
    amb = dec(os.path.join(FILM, am.group(1))); amb = np.tile(amb, int(np.ceil(N / len(amb))))[:N]
else:
    amb = np.zeros(N, np.float32)
for lid, spk, s in LINES:
    v = dec(f"{FILM}/audio/voices/{a.voices}/{lid}-{spk}.wav"); i = int(float(s) * SR); mix[i:i + len(v)] += v[:max(0, N - i)]
    duck[max(0, i - int(.05 * SR)):min(N, i + len(v) + int(.2 * SR))] = 0.12
k = int(.15 * SR); duck = np.convolve(duck, np.ones(k) / k, mode="same"); mix += amb * duck
for f, at, g in SFX:
    x = dec(os.path.join(FILM, f)) * float(g); i = int(float(at) * SR); mix[i:i + len(x)] += x[:max(0, N - i)]
fo = int(.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo); fi = int(.3 * SR); mix[:fi] *= np.linspace(0, 1, fi)
mix = np.clip(mix, -1, 1); print("pico do mix", round(float(np.abs(mix).max()), 2), "(ideal 0,7–0,9)")
with wave.open(f"{WORK}/mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())

# 4a. Modo ao vivo: áudio Opus + renderizador, sem vídeo
if a.live:
    os.makedirs(os.path.join(PUB, "timing"), exist_ok=True); tmp = OUT[:-5] + ".tmp.webm"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{WORK}/mix.wav", "-c:a", "libopus", "-b:a", "40k", "-ac", "1", "-application", "audio", tmp], check=True)
    os.replace(tmp, OUT)
    for f in ["film.js", "film-data.js"]: shutil.copyfile(os.path.join(FILM, f), os.path.join(PUB, f))
    if os.path.exists(tf): shutil.copyfile(tf, os.path.join(PUB, "timing", f"{a.lang}.json"))
    print(f"{OUT}  {os.path.getsize(OUT) / 1e3:.0f} KB  + film.js/film-data.js/timing"); sys.exit(0)

# 4. Junta as cenas e coloca o som (AAC 64 kbps mono, faststart)
open(f"{WORK}/list.txt", "w").write("".join(f"file 's{i+1:02d}.mp4'\n" for i in range(len(SCENES))))
os.makedirs(os.path.dirname(OUT), exist_ok=True); tmp = OUT[:-4] + ".tmp.mp4"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WORK}/list.txt", "-i", f"{WORK}/mix.wav",
                "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "64k", "-ac", "1", "-shortest", "-movflags", "+faststart", tmp], check=True)
os.replace(tmp, OUT); print(f"{OUT}  {os.path.getsize(OUT) / 1e6:.1f} MB")
