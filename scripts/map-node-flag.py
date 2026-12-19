#!/usr/bin/env python3
"""Remove o triângulo de play da bandeira da fase (Gui, 19/12/2026).

A folha aprovada trazia um play branco na bandeira, que lia como vídeo e
confundia com o cinema. Preenche a região do triângulo interpolando o
vermelho da bandeira entre as colunas vizinhas, preservando o sombreamento.
Idempotente: sem triângulo, não altera nada.
"""
import pathlib
from PIL import Image, ImageDraw, ImageFilter

import base64, io, re

def load_asset(path):
    """Asset é SVG com WebP embutido (publicação no GitHub só aceita texto)."""
    m = re.search(r"base64,([A-Za-z0-9+/=]+)", pathlib.Path(path).read_text())
    return Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert("RGBA")

def save_asset(im, path):
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=92)
    b64 = base64.b64encode(buf.getvalue()).decode()
    pathlib.Path(path).write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" '
        f'viewBox="0 0 256 256"><image width="256" height="256" '
        f'href="data:image/webp;base64,{b64}"/></svg>\n')


PATH = "public/map-nodes/phase.svg"


def main():
    im = load_asset(PATH)
    px = im.load()
    # Triângulo: pixels quase brancos dentro da bandeira.
    mask = {(x, y) for y in range(70, 140) for x in range(105, 175)
            if px[x, y][3] > 128 and min(px[x, y][:3]) > 200}
    if not mask:
        print("sem play; nada a fazer")
        return
    # Polígono do triângulo expandido: cobre também a sombra/contorno dele,
    # que não é branca e sobreviveria a um preenchimento só do branco.
    xs = [x for x, _ in mask]
    ys = [y for _, y in mask]
    poly = [(min(xs) - 8, min(ys) - 8), (max(xs) + 18, (min(ys) + max(ys)) // 2 + 6),
            (min(xs) - 8, max(ys) + 14)]
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(2))
    mp = m.load()
    # Gradiente do vermelho da bandeira amostrado fora da sombra do
    # triângulo (deslocada para baixo/direita), fundido na borda.
    src = im.copy().load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            a = mp[x, y] / 255
            if not a:
                continue
            # Mediana do vermelho vivo da linha dentro da bandeira.
            reds = sorted(src[xx, y] for xx in range(92, 192)
                          if src[xx, y][0] > 200 and src[xx, y][1] < 110)
            fill = reds[len(reds) // 2][:3] if reds else (245, 55, 48)
            px[x, y] = tuple(int(src[x, y][i] * (1 - a) + fill[i] * a)
                             for i in range(3)) + (255,)
    save_asset(im, PATH)
    print(f"play removido ({len(mask)} px)")


if __name__ == "__main__":
    main()
