"""Sintetiza efeitos e ambiência originais do filme (sem amostras de terceiros). Uso: python3 tools/make-sfx.py"""
import os, wave, subprocess
import numpy as np
SR = 44100; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "_shared", "audio"); rng = np.random.default_rng(11)
def save(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True); x = np.clip(x, -1, 1); wav = path[:-5] + ".wav"
    with wave.open(wav, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-c:a", "libopus", "-b:a", "32k", "-ac", "1", path], check=True); os.remove(wav)
def lp(x, k):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
# passos em chão duro-macio
n = int(SR * 2.6); x = np.zeros(n)
for k in range(8):
    i = int(k * .33 * SR); m = int(.12 * SR); tt = np.arange(m) / SR
    x[i:i + m] += (np.sin(2 * np.pi * 110 * tt) * .7 + lp(rng.standard_normal(m), .2) * .5) * np.exp(-tt / .03)
save(f"{root}/sfx/village-steps.webm", x * .45)
# papel / livro
n = int(SR * .55); t = np.arange(n) / SR; x = rng.standard_normal(n); x = x - lp(x, .15); e = np.zeros(n)
for s0, d in [(0, .08), (.09, .1), (.2, .12), (.34, .09)]: i = int(s0 * SR); m = int(d * SR); e[i:i + m] += np.hanning(m) * rng.uniform(.6, 1)
save(f"{root}/sfx/village-paper.webm", x * e * .25)
# sininho de alegria (duas notas)
n = int(SR * 1.2); t = np.arange(n) / SR; c = np.zeros(n)
for off, f in [(0, 1568), (.11, 2093)]:
    i = int(off * SR); tt = t[:n - i]; c[i:] += (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt / .35) * np.minimum(1, tt / .004)
save(f"{root}/sfx/village-chime.webm", c * .3)
# fervura leve (11 s, em laço suave)
n = int(SR * 11); t = np.arange(n) / SR; b = lp(rng.standard_normal(n), .08) * .12
for k in range(70):
    i = int(rng.uniform(0, n - 3000)); m = int(rng.uniform(.01, .03) * SR); tt = np.arange(m) / SR
    b[i:i + m] += np.sin(2 * np.pi * rng.uniform(300, 900) * tt) * np.exp(-tt / .008) * rng.uniform(.05, .18)
fd = int(.5 * SR); b[:fd] *= np.linspace(0, 1, fd); b[-fd:] *= np.linspace(1, 0, fd)
save(f"{root}/sfx/village-simmer.webm", b)
# ambiência: vento suave + pássaros distantes (laço de 20 s)
n = int(SR * 20); t = np.arange(n) / SR; br = np.cumsum(rng.standard_normal(n)); br -= lp(br, .0005); br /= np.max(np.abs(br)); amb = lp(br, .05) * .22
for k in range(9):
    cc = rng.uniform(1, 18); m = int(.2 * SR); i = int(cc * SR); tt = np.arange(m) / SR
    f = rng.uniform(2800, 4200) + 1400 * np.sin(2 * np.pi * rng.uniform(9, 14) * tt); amb[i:i + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(m) * .04
fade = int(.5 * SR); amb[:fade] *= np.linspace(0, 1, fade); amb[-fade:] *= np.linspace(1, 0, fade)
save(f"{root}/ambience/village-day.webm", amb * .9)
