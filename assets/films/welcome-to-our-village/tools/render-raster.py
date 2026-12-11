#!/usr/bin/env python3
"""Renderiza frame-raster.html (Canvas 2D) em MP4 silencioso com legendas queimadas.
Pré-requisito: servidor estático na raiz do repo (python3 -m http.server 8765). Uso: python3 render-raster.py saida.mp4 [fps]"""
import asyncio,sys,base64,subprocess
from playwright.async_api import async_playwright
out=sys.argv[1];fps=int(sys.argv[2]) if len(sys.argv)>2 else 30
async def main():
  ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(fps),"-c:v","mjpeg","-i","-","-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart",out+".tmp.mp4"],stdin=subprocess.PIPE)
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={"width":1280,"height":720})
    pg.on("pageerror",lambda e:print("err:",e))
    await pg.goto("http://localhost:8765/assets/films/welcome-to-our-village/frame-raster.html");await pg.wait_for_function("window.READY",timeout=60000)
    dur=await pg.evaluate("RasterFilm.duration");n=int(dur*fps)
    for i in range(n):
      d=await pg.evaluate(f"(RasterFilm.render({i/fps}),document.getElementById('c').toDataURL('image/jpeg',.92))")
      ff.stdin.write(base64.b64decode(d.split(",",1)[1]))
    await b.close()
  ff.stdin.close();ff.wait()
  import os;os.replace(out+".tmp.mp4",out) if ff.returncode==0 else sys.exit(1)
asyncio.run(main())
