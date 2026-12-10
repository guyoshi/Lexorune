# Padrão de produção de curtas e narrações (Lexoland)
Status: vigente, pedido do criador em 10/12/2026. Vale para todo curta animado, audiolivro ou narração que o Claude produzir para o Lexorune. Referência pronta: curta I-059 "A Glass of Water" (`assets/films/a-glass-of-water/`) e livro I-056 "O viajante perdido" (`public/audio/books/lost-traveller/v1/`).

## Regras fixas
- Tudo original: arte, personagens, cenário e efeitos feitos para o Lexorune. Sem personagens, música, imagens ou vozes de terceiros nem clones de pessoas reais. Música só se for sintetizada por código, como os efeitos.
- Vídeo 2D, 16:9, 1280×720, 30 fps, sem texto gravado na imagem. Legendas sempre em WebVTT à parte, uma por idioma.
- **Novo idioma (alvo ou de interface) = tudo junto:** texto da fala em cada curta e livro existentes, legenda, vozes do elenco para o locale, MP4 do curta, áudio do livro, catálogo e custos. Nenhum idioma entra pela metade.
- Vozes: elenco fixo em `assets/voices/voice-cast.json` (papéis man-1..3, woman-1..3, boy/girl-child, boy/girl-teen, old-man/woman e Rune). Distinguir personagens do mesmo papel com tom ±1 semitom. **Sotaque por variante:** cada locale (en-GB, en-US, es-ES, es-MX, pt-BR…) gera com a voz do seu próprio locale no elenco; nunca copiar takes de uma variante para outra. Vozes marcadas "provisório" e papéis sem voz: escolher com o criador antes de gerar. Validar voz es-ES nova com "Casa. Caza." (caza deve soar com θ) e voz en-GB por sotaque britânico explícito. Vídeos podem ser partilhados entre variantes do mesmo idioma (en-GB usa o MP4 en, es-ES o es); só o áudio de livros/narrações é por variante.
- Custo: gerar pelo conector Fish Audio (`text_to_speech`, modelo s3-pro, `language` = locale). Créditos do pacote primeiro; o saldo de API entra sozinho depois. Antes de gerar, estimar com [FISH_AUDIO_COSTS](../management/FISH_AUDIO_COSTS.md); depois, lançar uma linha por lote lá. Nunca pedir nem gravar a chave de API.
- Reaproveitar: mesma voz + mesmo texto = copiar o arquivo, não gerar de novo (ex.: fala do livro igual à do curta, mesma variante).
- Assistir ou ouvir não conta como domínio. Entra no app como espaço opcional (Cinema/Biblioteca), com fases exigidas.

## Curta: passo a passo
1. **Roteiro** registrado como ideia em `docs/game/OPTIONAL_ROOM_EXPERIENCE.md` (ID I-xxx), com falas por idioma, intenção e cenas. Curta novo é escopo novo: aprovação do criador antes de produzir.
2. **Fonte**: copiar `assets/films/a-glass-of-water/` para `assets/films/<slug>/` e editar `film-data.js` (cenas, falas EN/ES/PT, `speakers.<id>.cast`, `videos`, efeitos, glossário) e `film.js` (cenário, rigs, câmera). `film-data.js` é a fonte única.
3. **Efeitos e ambiência**: `python3 tools/make-sfx.py` dentro da pasta do filme (sintetizados, sem amostras).
4. **Vozes**: uma chamada Fish por fala e locale. Baixar o MP3 e tratar com `python3 tools/film/prep-voice.py take.mp3 assets/films/<slug>/audio/voices/<locale>/Lxx-<personagem>.wav`. Fora do Claude, `node tools/film/fish-generate.mjs assets/films/<slug> en-US es-MX` faz o mesmo com a chave do criador.
5. **Tempos**: na pasta do filme, `node tools/sync-from-audio.mjs en en-US --apply` e `... es es-MX --apply`. Grava `timing/<idioma>.json` (a boca segue a duração real de cada voz) e põe em `film-data.js` o maior fim (legendas). Aviso de menos de 0,5 s entre falas: mover o `start` das falas seguintes; não acelerar a voz.
6. **Conferir antes de filmar**: abrir `index.html` (servidor local) e olhar quadros grandes nos momentos mais cheios.
7. **Exportar** (raiz do repo), um por idioma: `python3 tools/film/export.py assets/films/<slug> --lang en --voices en-US`. Gera `public/collections/films/<slug>/<slug>.<lang>.mp4` já comprimido. Mudou só o áudio: `--audio-only`.
8. **Legendas e manifest**: na pasta do filme, `node tools/build-data.mjs`. Gera `<slug>.en|es|pt-BR.vtt` e `manifest.json` em `public/collections/films/<slug>/`, e `cue-sheet.csv` na fonte.
9. **Capa**: `poster.webp` 1280×720 sem título gravado, no mesmo diretório.
10. **Catálogo**: `src/lib/collections/<slug>.ts` (modelo: `glass-of-water.ts`) e incluir em `catalogue.ts`.
11. **Validar**: `npx tsc --noEmit`, `npm test`, abrir o Cinema no navegador em cada idioma e conferir vídeo, legenda e duração.

## Legendas e transcrição
- Fonte única: as falas de `film-data.js`, com uma chave por idioma (`en`, `es`, `pt`, …). O `build-data.mjs` gera uma VTT por chave e falha se faltar texto em alguma fala.
- A transcrição do player é montada da própria legenda do idioma alvo (fala + personagem). Não escrever transcrição à parte.
- No catálogo: `captions` = legenda do idioma alvo e `supportCaptions` = `{pt: …, en: …}`, uma por idioma de interface.
- Player do Cinema: legenda própria sobre o vídeo, em duas linhas: idioma alvo (grande) e tradução no idioma da interface (menor). Botões grandes **Legenda** e **Tradução**, ligados por padrão; a escolha fica salva no aparelho. A sala escurece, o vídeo fica no centro e "Coleção" fica discreto no topo. Em tela cheia nativa do iPhone, a legenda alvo vem da trilha VTT.

## Compressão (obrigatória)
- Vídeo: H.264 `libx264 -preset slow -tune animation -crf 28 -pix_fmt yuv420p`, GOP de 2 s. Áudio: AAC 64 kbps mono. `-movflags +faststart`. O `export.py` já aplica.
- Referência: 42 s = 3,1 MB (≈ 4–5 MB por minuto). Acima de 6 MB/min, investigar antes de entregar.
- Nunca entregar o render intermediário (CRF 18) nem PNG por quadro.
- Um MP4 por idioma: só a boca muda (~37% dos quadros no I-059), porque a duração das falas difere. Variante regional com as mesmas vozes não ganha MP4 próprio.
- Quando os vídeos somarem ~100 MB no repo, propor servir de armazenamento externo (ex.: Cloudflare R2) e manter só os links no Git.

## Audiolivro / narração
- Arquivos: `public/audio/books/<livro>/v<N>/<locale>/pNN-<a|b>.mp3`, um por frase. Tratar cada take com `prep-voice.py take.mp3 saida.mp3 --book` (MP3 96 kbps mono, 0,15 s de pausa no fim).
- README na pasta da versão com elenco, data e vozes. Narrador PT-BR: Rune (`voice-cast.json`, papel `rune`).
- O leitor acende a frase atual e segue tocando com a tela bloqueada (`src/lib/collections/book-audio.ts`). Não alterar esse contrato sem testar em celular.

## Entrega
- Copiar os arquivos para a pasta do projeto do criador (`C:\sites\Lexorune`, pela ponte do app). Ele testa, faz commit e push.
- Informar tamanho total, créditos gastos e o que ficou provisório.
