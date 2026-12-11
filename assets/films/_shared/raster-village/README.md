# Imagens do curta da vila · piloto raster

Recursos criados para `welcome-to-our-village` a partir da ordem verificada em `../FILM_USED_ASSET_PRIORITY.md`. A prévia `preview.html` permite alternar os quatro fundos e inspecionar recortes dos objetos. Sirva a raiz do projeto por HTTP e abra `/assets/films/_shared/raster-village/preview.html`.

## Arquivos

- Fundos 16:9: `backgrounds/{village-square,living-room,village-street,kitchen}/raster/plate.png`, cada um 1672×941. Praça serve S01 e S05; aplique a luz dourada de S05 em composição.
- Objetos RGBA transparentes: `objects/raster/village-study.png` (mapa, livro, mochila) e `objects/raster/village-home.png` (cadeira, panela, colher), cada atlas 2172×724, três células de 724×724.
- Mesa RGBA transparente: `furniture/wooden-table/raster/parts.png`, 2172×724, pernas traseiras, tampo e pernas dianteiras em células independentes.
- `manifest.json`: recortes, pivôs aproximados e relação com as cenas. A colher foi desenhada inline no filme original; aqui ganha recorte próprio.

**Estado real:** imagens criadas e recortes verificáveis, ainda sem ligação ao `film.js` nem à exportação pública. Os fundos atuais são pinturas completas em uma camada; os SVGs originais de quatro planos continuam disponíveis. Para fazer parallax real com estas pinturas, separar os elementos de profundidade em imagens próprias e revisar oclusões, sem fingir que uma imagem achatada tem quatro planos. Objetos e mesa já são separados, mas tamanho, pegada, encaixe e perspectiva exigem revisão visual em um quadro de cada cena antes de substituir os SVGs usados pelo curta.

As duas tentativas de atlas de objetos com fundo opaco foram descartadas; só os atlas transparentes entram nesta pasta. Não embutir PNG em base64 no `film.js`. Os efeitos puf, brilho e vapor permanecem em frames SVG: o relógio do filme já os anima, e não há ganho comprovado em rasterizá-los.
