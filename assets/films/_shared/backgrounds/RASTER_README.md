# Fundos pintados em imagem

Há 18 locais na biblioteca. Os 14 que faltavam ao piloto da Lexovila agora têm `raster/plate.png` em 16:9 (1672×941); os quatro do piloto estão em `../raster-village/manifest.json`. O catálogo desta expansão está em `raster-manifest.json`.

Praia, jardim, entrada da escola, travessia e paragem têm primeiro plano independente. Quatro usam `foreground.svg` com detalhes discretos nas bordas e a paragem usa `foreground.png` transparente. Desenhe o PNG de base para cobrir o palco 1280×720, coloque personagens por cima e desenhe o primeiro plano por último. Para uma panorâmica curta, mova o primeiro plano por um fator aproximado de 0,55–0,65 em relação à câmera; não tente deslocar céu, prédios e chão dentro do PNG, pois estão achatados. Repare que o primeiro plano vetorial é estilizado e pode ser substituído por pintura recortada futura.

Os interiores e estabelecimentos têm placa única para reduzir peso e evitar deslocamento artificial de paredes. Os quatro SVGs originais de cada cenário continuam disponíveis como alternativa vetorial. Nenhuma destas imagens está automaticamente ligada ao `film.js`.
