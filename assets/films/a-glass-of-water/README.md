# A Glass of Water / Un vaso de agua (I-059) — fonte editável

Curta original de Lexoland, 42 s, 1280×720. Processo completo: [FILM_PRODUCTION_STANDARD](../../../docs/standards/FILM_PRODUCTION_STANDARD.md).

- `film-data.js` — fonte única: cenas, falas EN/ES/PT, elenco por personagem, efeitos, glossário, modo interativo.
- `film.js` — cenário, rigs (Ana, atendente), câmera e timeline (`LexoFilm.render(t)` determinístico).
- `index.html` + `player.*` — player com legendas, glossário e modo interativo (`python3 -m http.server` nesta pasta).
- `frame.html` — página de quadros para conferência (e para o modo MP4 antigo do `export.py`).
- `audio/voices/<locale>/Lxx-<personagem>.wav` — vozes Fish tratadas. Só en-US e es-MX: en-GB e es-ES usam as mesmas vozes (provisório) e não duplicam arquivos.
- `audio/sfx`, `audio/ambience` — efeitos sintetizados por `tools/make-sfx.py`.
- `timing/<idioma>.json` — fim real de cada fala por idioma (`tools/sync-from-audio.mjs`).
- `cue-sheet.csv` — gerado por `tools/build-data.mjs`.

Exportar (app desenha ao vivo; sem MP4): `python3 tools/film/export.py assets/films/a-glass-of-water --lang en --voices en-US --live` (e `--lang es --voices es-MX --live`). Publica `film.js`, `film-data.js`, `timing/` e o áudio Opus `a-glass-of-water.<lang>.webm`.
Fonte Fredoka: SIL OFL 1.1 (`fonts/OFL-Fredoka.txt`).
