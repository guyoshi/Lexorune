"""Trata takes de voz do Fish Audio no padrão do Lexorune: corta silêncio nas pontas e iguala o volume.

Uso:
  python3 tools/film/prep-voice.py entrada.mp3 saida.wav            # filme: WAV 44,1 kHz mono
  python3 tools/film/prep-voice.py entrada.mp3 saida.webm --book    # audiolivro: Opus/WebM 40 kbps mono + 0,15 s de pausa no fim
Vários arquivos: repita o comando por arquivo (um take = um arquivo).
"""
import subprocess, sys

args = [x for x in sys.argv[1:] if not x.startswith("--")]
if len(args) != 2: sys.exit(__doc__)
src, dst = args
trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05"
af = f"{trim},areverse,{trim},areverse,loudnorm=I=-18:TP=-2:LRA=11"
if "--book" in sys.argv:
    if not dst.endswith(".webm"): sys.exit("audiolivro: a saída deve ser .webm (Opus)")
    cmd = ["-af", af + ",apad=pad_dur=0.15", "-ac", "1", "-c:a", "libopus", "-b:a", "40k", "-application", "audio"]
else:
    cmd = ["-af", af, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le"]
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, *cmd, dst], check=True)
print("ok", dst)
