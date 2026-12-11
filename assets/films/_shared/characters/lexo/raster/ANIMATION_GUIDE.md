# Lexo · guia para o Claude criar animações (rig de imagem)

Vale **só para animações do Lexo**. Sempre que o usuário pedir uma animação/vídeo do Lexo, o Claude usa **apenas** os arquivos desta pasta (`assets/films/_shared/characters/lexo/raster/`). Nunca usar `assets/mascot/lexo` nem os SVGs antigos, salvo pedido explícito.

## Arquivos
- `front.png`, `side.png`, `back.png`, `face.png`, `expressions.png`, `rig.json`: arte e manifesto (não editar).
- `nose.png`: nariz recortado de `face.png`, camada própria desenhada **por cima dos olhos**.
- `lexo-rig.js`: monta o Lexo em camadas (`loadRig()`, `drawLexo(ctx,R,pose)`, `vecMouth`). Usar este em vez do `preview.js`.
- `example-5s.html`: animação de 5 s validada (entrada, aceno, fala, pensar, ideia, comemorar). Copiar e adaptar.
- `render.py`: gera os quadros e o MP4 sem som.

## Regras de montagem (corrigidas e validadas)
1. **Peças sempre encaixadas.** Braços, pernas, rabo e cabeça nunca aparecem soltos. Cada peça gira em torno da sua junta (ombro, quadril, base da cabeça) e a junta fica presa ao corpo. As posições estão em `L` dentro de `lexo-rig.js`; não girar por pivôs do `rig.json` (soltam as peças).
2. **Ordem das camadas (trás → frente):** rabo → pernas → corpo → braços → cachecol → cabeça (base, olhos, nariz, sobrancelhas, boca).
   - Corpo fica **atrás** dos braços.
   - Rabo fica **atrás de tudo**, nasce atrás do quadril e não atravessa o corpo.
   - Olhos ficam **atrás do nariz** (o nariz é desenhado depois deles).
3. **Braço na frente ou atrás da cabeça conforme o movimento.** Usar `pose.armLFront` / `pose.armRFront = true` quando o braço passa à frente do rosto (acenar alto, coçar o queixo, mãos na cabeça, comemorar); caso contrário fica na camada normal, atrás do cachecol e da cabeça.
4. **Balões ficam sempre acima da cabeça**, acompanhando a cabeça (posição = topo da cabeça − margem), nunca ao lado.
5. **Boca de fala em vetor.** Para fala, usar `pose.mouthOpen` (0..1, vindo do áudio/`talkLevel` ou de uma função de visemas) e `pose.mouthWide` (−1 = "O", +1 = "E"). Isso desenha a boca vetorial com abertura contínua. Expressões fixas (sorriso, triste, tenso) continuam com `pose.mouth` (PNG: `closed, smile, ah, ee, oh, frown, grimace`). Quando `mouthOpen` existe, ele vence `mouth`.
   - **Liberdade de escolha:** a boca vetorial é o padrão para fala, mas o Claude pode usar a boca PNG a qualquer momento (inclusive no meio da fala) quando a expressão exigir algo que o vetor não alcança (ex.: sorriso aberto, grimace, frown, língua à mostra). Basta não definir `mouthOpen` naquele trecho e definir `mouth`.
6. **Olhos/sobrancelhas** (PNG): `eyes` = `open, blink, wide, narrow`; `brows` = `neutral, happy, concerned, scared, angry`. Piscar ~0,12 s a cada 3–4 s.
7. Vista: o helper usa só a frente. Perfil e costas existem (`side.png`, `back.png`, vistas `left/right/back` do `rig.json`), mas **ainda não têm encaixe de camadas validado**; só usar se o usuário pedir e validar com quadros parados antes.

## Pose (graus; positivo = horário)
`head, armL, armR, legL, legR, tail` + `eyes, brows, mouth | mouthOpen, mouthWide` + `armLFront, armRFront`.
Braços ao lado do corpo = 0. Para levantar: `armL` positivo (≈ +100 a +130) e `armR` negativo (≈ −100 a −130). Limites úteis: cabeça ±20, rabo ±30, pernas ±20.

## Passo a passo
1. Ler este guia e abrir `example-5s.html`.
2. Roteirizar por segundos (beats): entrada, ação, expressão, saída. Animar com ease (entrada com squash/stretch, antecipação antes de pular, rabo balançando, piscadas).
3. Copiar o exemplo para um novo `.html` na pasta do curta (`assets/films/<slug>/`) ou onde o usuário indicar; manter `window.LEXO_BASE` apontando para esta pasta `raster/`; expor `window.render(t)` e `window.done=1`.
4. **Validar antes do render completo:** `python3 render.py arquivo.html - 5 30 0.3,1.3,2.6,3.8` e olhar os quadros. Conferir: peças encaixadas, ordem das camadas, olhos atrás do nariz, braço na frente/atrás certo, rabo atrás sem sair do corpo, balão acima da cabeça, nada cortado fora do quadro.
5. Renderizar uma vez: `python3 render.py arquivo.html saida.mp4 <segundos> 30` (1280×720, 30 fps, H.264, sem som).
6. Enviar o MP4 ao usuário. Em prévia, não mexer em arquivos do app.

## Para o curta com som (filme ao vivo)
Esta arte é raster em Canvas 2D. Para entrar num curta do app, seguir `docs/standards/FILM_PRODUCTION_STANDARD.md`: um visual compartilhado + áudio Opus/WebM por idioma, boca guiada ao vivo por `talkLevel` do `timing/<lang>.json` (alimenta `mouthOpen`). Carregar só as vistas necessárias (os 5 atlas ocupam ~32 MB decodificados); nunca embutir PNG em base64 no `film.js`. O curta atual ainda usa o Lexo SVG até o usuário aprovar a troca.

## Pendências conhecidas
- `rig.json` não tem o nariz nem as juntas encaixadas; isso vive em `lexo-rig.js`/`nose.png`. Se o usuário pedir, portar para o `rig.json`.
- Perfil e costas sem encaixe validado; orelhas ainda coladas na cabeça.
