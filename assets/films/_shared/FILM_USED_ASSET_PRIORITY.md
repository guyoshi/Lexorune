# Prioridade visual · Welcome to our village (I-060)

Fonte verificada em `assets/films/welcome-to-our-village/film.src.js`, `film-data.js` e `tools/build-film.mjs` em 11/12/2026. A ordem abaixo considera os SVGs **que aparecem na timeline**, não somente os arquivos empacotados pelo builder. Referência visual: 1280×720, camadas independentes e espaço livre para os atores.

## 0. Encaixe dos três personagens

Lexo, Oliver e Charlie aparecem no filme. Existem pilotos raster em `characters/{lexo,oliver,charlie}/raster/`, mas `tools/build-film.mjs` ainda embute os rigs SVG de `lexo`, `rabbit` e `dog`. Antes de considerar a arte raster "no vídeo", conferir montagem das quatro vistas, substituição de olhos e boca, caminhada e render com o áudio. O filme atual usa frente e dois perfis; os atlas de costas são reutilizáveis em filmes futuros.

## 1. Cenários realmente vistos (camadas base, distant, middle, front)

| Ordem | Fundo | Cenas | Duração visível | Motivo |
| --- | --- | --- | ---: | --- |
| 1 | `village-square` | S01 e S05 | 26,9 s | Abertura, três personagens e encerramento dourado |
| 2 | `living-room` | S03 | 19 s | Diálogo longo, sofá e mesa; maior contraste da arte simples atual |
| 3 | `village-street` | S02 | 11,6 s | Travelling horizontal e entrada do Charlie |
| 4 | `kitchen` | S04 | 11,5 s | Panela, vapor e interação próxima |

Manter o palco 16:9 e os quatro planos separados para câmera/parallax e oclusão correta. Não gravar personagens, legendas ou objetos interativos no fundo.

## 2. Objetos e móveis vistos

- S01: `objects/map.svg`.
- S03: `furniture/wooden-table/{back-legs,top,front-legs}.svg`, `objects/chair.svg`, `objects/backpack.svg`, `objects/book.svg`. Preservar tampo e pernas como planos separados para posicionar livro e ator.
- S04: `objects/cooking-pot.svg`. A colher é um desenho inline em `film.src.js`, sem SVG partilhado; se for reutilizada, criar peça própria com pivô de pegada.
- O builder também inclui tampa da panela, tigela, pão, prato e frigideira, mas não há referência visual na timeline deste filme. Não converter por engano nesta rodada.

## 3. Efeitos usados

`effects/puff/` (chegada de Charlie), `effects/sparkle/` (sala/final) e `effects/steam/` (cozinha). Permanecem sequências de quadros SVG com timing próprio; rasterizar só se a comparação em tamanho de vídeo mostrar ganho visual real. `swoosh` é empacotado, mas não é chamado na timeline.

## Critério de conclusão

Uma imagem concept ou atlas no repositório não equivale a uso no curta. Validar um quadro de cada cena e transições na saída 1280×720; manter objetos animáveis em camadas, exportação sem dependência de base64 embutido, fala/legenda sincronizadas e movimento reduzido. Só então alterar `build-film.mjs`, `film.src.js` e gerar `film.js`. Fazer esta conversão em lotes curtos por causa do custo de geração de imagem.

## Entrega raster experimental

Quatro pinturas de fundo, dois atlas de objetos transparentes e uma mesa em três peças foram criados em `raster-village/` (consulte README e prévia). Ainda não estão ligados ao filme; os fundos são placas únicas e requerem separação de profundidade antes de afirmar parallax real. Os efeitos continuam SVG em frames.
