#!/usr/bin/env python3
"""Gera as variantes concluídas (dourado em dois tons) dos ícones de nó.

Decisão do Gui (19/12/2026): ao vencer, desenho dourado claro/brilhante e
fundo dourado de outro tom, mais profundo — sem estrelinha. A partir de
cada asset em public/map-nodes/<tipo>.svg gera <tipo>-completed.svg:
o fundo é o maior componente não-contorno; o desenho é o restante.
Contornos escuros viram bronze profundo, preservando o sombreamento.
"""
from collections import deque
import pathlib
from PIL import Image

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


# Só tipos que se concluem. Jogos, cinema, biblioteca e discoteca são
# eventos fixos opcionais, sem estado concluído (Gui, 19/12/2026).
KINDS = ["phase", "guardian", "secret", "postcard", "phonetic"]


def lum(r, g, b):
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def goldify(kind, path):
    im = load_asset(path)
    w, h = im.size
    px = im.load()
    barrier = [[px[x, y][3] < 128 or lum(*px[x, y][:3]) < 75
                for x in range(w)] for y in range(h)]
    comp = [[-1] * w for _ in range(h)]
    areas = []
    for y0 in range(h):
        for x0 in range(w):
            if comp[y0][x0] != -1 or barrier[y0][x0]:
                continue
            cid = len(areas)
            q = deque([(x0, y0)])
            comp[y0][x0] = cid
            area = 0
            while q:
                cx, cy = q.popleft()
                area += 1
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = cx + dx, cy + dy
                    if (0 <= nx < w and 0 <= ny < h and comp[ny][nx] == -1
                            and not barrier[ny][nx]):
                        comp[ny][nx] = cid
                        q.append((nx, ny))
            areas.append(area)
    bgid = max(range(len(areas)), key=lambda i: areas[i])
    out = Image.new("RGBA", (w, h))
    op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                op[x, y] = (0, 0, 0, 0)
                continue
            L = lum(r, g, b) / 255.0
            mx, mn = max(r, g, b), min(r, g, b)
            sat = (mx - mn) / mx if mx else 0
            is_bg = comp[y][x] == bgid
            # Fonético: as barras não têm contorno e fundem-se ao fundo;
            # são o verde saturado sobre o verde pálido.
            if kind == "phonetic" and g > r and g > b and sat > 0.55:
                is_bg = False
            if L < 0.30:  # contorno/partes escuras: bronze profundo
                t = L / 0.30
                nr, ng, nb = int(43 + 79 * t), int(29 + 55 * t), int(18 + 2 * t)
            elif is_bg:  # fundo: dourado profundo
                t = min((L - 0.30) / 0.70, 0.6)  # teto: fundo nunca encosta no tom do desenho
                if sat < 0.35 and L > 0.75 and (x-w/2)**2+(y-h/2)**2 > (0.42*w)**2:  # aro creme -> dourado pálido
                    nr, ng, nb = 255, 233, 168
                elif kind == "guardian":
                    # O Guardião já nasce dourado: fundo bronze bem mais
                    # profundo para o concluído se distinguir do disponível.
                    nr = int(112 + 34 * t)
                    ng = int(66 + 30 * t)
                    nb = int(8 + 8 * t)
                else:
                    nr = int(176 + 48 * t)
                    ng = int(114 + 52 * t)
                    nb = int(4 + 10 * t)
            else:  # desenho: dourado claro e brilhante
                t = min((L - 0.30) / 0.70, 0.6)
                nr = int(250 + 5 * t)
                ng = int(190 + 36 * t)
                nb = int(52 + 88 * t)
                if L > 0.92:
                    nr, ng, nb = 255, 246, 214
            op[x, y] = (nr, ng, nb, a)
    if kind == "phonetic":
        # Contorno bronze ao redor das barras: sem ele, barras douradas
        # claras sobre fundo dourado somem a 48px.
        bar = {(x, y) for y in range(h) for x in range(w)
               if px[x, y][3] > 128 and px[x, y][1] > px[x, y][0]
               and px[x, y][1] > px[x, y][2]
               and (max(px[x, y][:3]) - min(px[x, y][:3])) / max(px[x, y][:3]) > 0.55}
        ring = set(bar)
        for _ in range(3):
            ring |= {(x + dx, y + dy) for x, y in list(ring)
                     for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))}
        for x, y in ring - bar:
            if 0 <= x < w and 0 <= y < h and op[x, y][3] > 0:
                op[x, y] = (110, 68, 20, op[x, y][3])
    return out


if __name__ == "__main__":
    for kind in KINDS:
        src = f"public/map-nodes/{kind}.svg"
        save_asset(goldify(kind, src), f"public/map-nodes/{kind}-completed.svg")
        print(kind)
