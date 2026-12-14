# Regras de montagem de filmes com personagens raster (Lexo, Oliver, Charlie, Squirrel)

Obrigatório ao criar ou refazer qualquer filme/animação com os assets de imagem. Lê isto ANTES de montar e confere cada regra em um quadro ampliado ANTES de renderizar. Complementa o `lexo/raster/ANIMATION_GUIDE.md`.

## Personagens
1. **Nariz sempre por cima** dos olhos, sobrancelhas e boca. Em Oliver e Charlie o nariz está colado na cabeça: `nose.png` + `nose.json` (gerados por recorte) é redesenhado por último, depois da boca. Em Lexo, `nose.png` já é camada própria.
2. **Olhos atrás do nariz** (mesmo princípio). A boca nunca passa por cima do nariz.
3. **Boca dentro do rosto**, abaixo do nariz e acima do queixo. Charlie (cachorro): boca ao redor de 79% da altura da cabeça (nariz termina em ~68%). Oliver e Lexo já estão bem. Conferir a boca em close.
4. **Fala = boca em vetor** (aberta/fechada conforme a sílaba: `ah`, `oh`, `ee`, `closed`). Fora da fala usa a boca em imagem com a expressão. A boca em imagem pode entrar na fala quando a expressão pedir algo que o vetor não faz.
5. **Pernas coladas ao corpo**: entram por trás do corpo (desenhadas antes dele), nascem mais acima, e não podem aparecer para fora da silhueta do corpo.
6. **Braços e mãos**: em repouso ficam na frente do corpo (antes do cachecol), levemente inclinados para dentro, presos ao ombro. Quando levantados (tchau, apontar, gesto grande; ângulo > 25°) passam **pela frente da cabeça**, nunca por trás dela. Só ficam atrás (corpo/cabeça) se o movimento for para trás (espreguiçar etc.).
7. **Nada solto**: braços, pernas, cabeça, rabo e cachecol sempre ligados ao corpo.
8. **Balões sempre acima da cabeça.**

## Ordem das camadas (de trás para frente)
Personagem em repouso: rabo → pernas → corpo → braços → cachecol → cabeça (+olhos, sobrancelhas, boca) → nariz.
Braço levantado: rabo → pernas → corpo → cachecol → cabeça → nariz → braços.

## Cenário e objetos (ordem de desenho)
Placa do cenário → objetos de fundo (cadeira, mochila) → **mesa: pernas de trás, pernas da frente, depois o tampo por cima** (o tampo fica mais alto, apoiado nas pontas das pernas) → objeto sobre a mesa (livro) → personagens → objeto na mão (livro, colher, mapa) → efeitos → tinta de clima → fade → legenda.
Objetos seguram-se pela mão (`hand("R"/"L")`) e voltam à mesa/superfície no fim do gesto.

## Ferramentas
- `tools/film/build-puppets.py`: gera `puppet.json` (vista frontal) de Oliver/Charlie a partir de componentes conectados dos atlas. Não usar o `rig.json` deles (recortes distorcidos).
- `_shared/characters/raster-actor.js`: motor (`RasterActor.load/draw/hand`, boca vetorial).
- `welcome-to-our-village/film-raster.js` + `tools/render-raster.py`: exemplo de filme completo (Canvas + MP4).
- Áudio dos filmes já existe em `public/collections/films/<filme>/<filme>.<idioma>.webm`: mixar com `ffmpeg -map 0:v -map 1:a -c:v copy -c:a aac`.
