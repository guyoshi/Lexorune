"""Renderiza uma animacao do Lexo (HTML que expoe window.render(t) e window.done) em MP4 sem som.
Uso: python3 render.py example-5s.html saida.mp4 [segundos=5] [fps=30]
Teste rapido de quadros: python3 render.py example-5s.html - 5 30 0.3,1.3,2.6   (salva JPGs em ./_frames)
Requer: playwright (chromium) e ffmpeg. Desenha em 1280x720 e codifica uma unica vez."""
import asyncio,sys,base64,os,subprocess,pathlib
html=pathlib.Path(sys.argv[1]).resolve();out=sys.argv[2];dur=float(sys.argv[3]) if len(sys.argv)>3 else 5;fps=int(sys.argv[4]) if len(sys.argv)>4 else 30
ts=[float(x) for x in sys.argv[5].split(",")] if len(sys.argv)>5 else [i/fps for i in range(int(dur*fps))]
fr=pathlib.Path("_frames");fr.mkdir(exist_ok=True)
for f in fr.glob("*.jpg"):f.unlink()
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=["--allow-file-access-from-files"]);pg=await b.new_page(viewport={"width":1280,"height":720})
    await pg.goto(html.as_uri());await pg.wait_for_function("window.done",timeout=20000)
    for i,t in enumerate(ts):
      d=await pg.evaluate(f"(render({t}),document.querySelector('canvas').toDataURL('image/jpeg',.92))")
      (fr/f"{i:04d}.jpg").write_bytes(base64.b64decode(d.split(",")[1]))
    await b.close()
asyncio.run(main())
if out!="-":
  tmp=out+".tmp.mp4";subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(fps),"-i",str(fr/"%04d.jpg"),"-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart",tmp],check=True);os.replace(tmp,out)
