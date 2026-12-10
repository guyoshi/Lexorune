"""Sintetiza os efeitos e a ambiência originais deste curta (sem amostras de terceiros). Uso: python3 tools/make-sfx.py"""
import os as _os
SRC = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..")
import numpy as np, wave, os, re, json, subprocess
SR = 44100
root = SRC+"/audio"
rng = np.random.default_rng(7)
def save(path, x, mp3=True):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    x = np.clip(x, -1, 1); d = (x * 32767).astype(np.int16)
    wav = path if path.endswith(".wav") else path.rsplit(".",1)[0] + ".wav"
    with wave.open(wav, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
    if path.endswith(".mp3"):
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",wav,"-c:a","libmp3lame","-b:a","128k",path],check=True); os.remove(wav)
def env(n, a=0.005, r=0.3):
    t = np.arange(n)/SR; return np.minimum(1, t/a) * np.exp(-t/r)
def lp(x, k):  # passa-baixa simples de um polo
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k*(v-acc); y[i] = acc
    return y
# sino de porta: parciais inarmônicos, dois toques
n = int(SR*1.6); t = np.arange(n)/SR
bell = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,a,d in [(1318,1,.55),(1975,.5,.35),(2637,.35,.25),(3420,.2,.15)])
bell = bell*np.minimum(1,t/0.002); b2 = np.zeros(n); off=int(.12*SR); b2[off:] = bell[:n-off]*.6
save(f"{root}/sfx/door-bell.mp3", (bell+b2)*.32)
# servir água: ruído filtrado com ressonância que sobe (enchendo)
n = int(SR*0.95); t = np.arange(n)/SR; noise = rng.standard_normal(n)
f0 = 500 + 900*t/t[-1]; ph = 2*np.pi*np.cumsum(f0)/SR
pour = lp(noise, .25)*(0.6+0.4*np.sin(ph)) * np.minimum(1, t/.05) * np.minimum(1,(t[-1]-t)/.12)
save(f"{root}/sfx/pour.mp3", pour*.5)
# copo pousado no balcão: clique + tilintar curto
n = int(SR*.5); t=np.arange(n)/SR
clink = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,a,d in [(2900,.6,.06),(4300,.4,.04),(5600,.25,.03)]) + lp(rng.standard_normal(n),.6)*np.exp(-t/.008)*.6
save(f"{root}/sfx/glass-set.mp3", clink*.5)
# papel (mapa): rajadas de ruído agudo
n=int(SR*.55); t=np.arange(n)/SR; x=rng.standard_normal(n); x = x - lp(x,.15)
e = np.zeros(n)
for s0,d in [(0,.08),(.09,.1),(.2,.12),(.34,.09)]: i=int(s0*SR); m=int(d*SR); e[i:i+m] += np.hanning(m)*rng.uniform(.6,1)
save(f"{root}/sfx/paper.mp3", x*e*.25)
# passos suaves (madeira)
n=int(SR*2.6); x=np.zeros(n)
for k in range(8):
    i=int(k*.33*SR); m=int(.12*SR); tt=np.arange(m)/SR
    x[i:i+m] += (np.sin(2*np.pi*110*tt)*.7 + lp(rng.standard_normal(m),.2)*.5)*np.exp(-tt/.03)
save(f"{root}/sfx/steps.mp3", x*.45)
# ambiência do café: ruído marrom baixo + pássaros distantes ocasionais (loop 20 s)
n=int(SR*20); t=np.arange(n)/SR; br=np.cumsum(rng.standard_normal(n)); br-=lp(br,.0005); br/=np.max(np.abs(br))
amb = lp(br,.05)*.25
for k in range(6):
    c=rng.uniform(1,18); m=int(.18*SR); i=int(c*SR); tt=np.arange(m)/SR
    f=3200+1400*np.sin(2*np.pi*12*tt); amb[i:i+m] += np.sin(2*np.pi*np.cumsum(f)/SR)*np.hanning(m)*.035
fade=int(.5*SR); amb[:fade]*=np.linspace(0,1,fade); amb[-fade:]*=np.linspace(1,0,fade)
save(f"{root}/ambience/cafe-room.mp3", amb*.9)
