# Lexovila — protótipo modular de arte e colisão

**Estado (10/12/2026):** coelho aprovado pelo Gui; 13 folhas SVG e uma folha PNG do polvo produzidas e ligadas à prévia opcional do Studio para inspeção. Não há entrada na jornada real, resgate, progresso ou publicação de habitantes. A Etapa 5 continua dependente dos gates de Guardião e persistência. Ver [entrega artística](LEXOVILA_ART_DELIVERY.md).

## Escolha de composição

A ilha usa uma base única de terreno em WebP (1536 × 1024, exibível com câmera/zoom) porque costa, praia e rede de caminhos são únicos. Objetos repetidos usam dois atlas WebP transparentes: seis casas e seis tipos de natureza/prop. Isso evita um bitmap gigante com tudo achatado e permite mover casas, árvores, flores, cercas e bancos sem redesenhar o terreno. Se expansão exigir streaming, cortar a base em regiões depois de medir desempenho; não repetir oceano/grama por tiles agora sem necessidade.

`public/worlds/02-village/lexovila/map/layout.json` é o contrato espacial: coordenadas na imagem fonte, 15 casas associadas ao elenco editorial e uma construção de Lexo, pontos de porta, silhueta caminhável, lagoa e pegadas de colisão. Renderizar fundo primeiro; ordenar objetos e NPCs pela posição dos pés `y`; árvores/casas à frente cobrem o NPC atrás, enquanto as pegadas impedem atravessar troncos, paredes e cercas. Flores não bloqueiam. Água e costa bloqueiam. A identidade da casa só aparece na inspeção do Studio; o runtime real ainda deve ocultar habitantes não resgatados.

`public/worlds/02-village/lexovila/preview.html` é uma inspeção local isolada com Oliver/Saltín: setas/WASD ou botões de toque, zoom e câmera. A prévia do Studio oferece o controle para inspecionar os demais 14 moradores em folhas 3 × 4: linhas frente, costas, esquerda, direita; colunas parado, passo A, passo B. As folhas novas são arte simples programática e requerem revisão visual humana antes de se tornarem canônicas.

## Arquivos

- `public/worlds/02-village/lexovila/map/ground.svg`: terreno vetorial liso (gerado por `scripts/vectorize-ground.py` a partir de `assets/worlds/02-village/lexovila/ground-pixel.webp`), praia larga e águas rasas ao redor, praça, circuitos, rio e lagoa.
- `public/worlds/02-village/lexovila/map/buildings.webp`: atlas transparente 3 × 2, casas.
- `public/worlds/02-village/lexovila/map/nature.webp`: atlas transparente 3 × 2, árvores, palmeira, cerca, flores, banco.
- `public/worlds/02-village/lexovila/npc/rabbit.webp`: folha experimental do primeiro morador, sem textos.
- `public/worlds/02-village/lexovila/npc/{species}.svg`: 14 folhas direcionais adicionais; `map/bench-side.svg`: banco lateral.
- `public/worlds/02-village/lexovila/map/layout.json`: posições, pegadas, terreno caminhável e metadados dos atlas.

## Regras de integração futura

- Nenhuma colisão derivada de alfa ou da caixa inteira do sprite: usar apenas a pegada, com raio do ator e teste por eixo para deslizar pelas bordas.
- Não usar texto, nome, ID de mundo ou ordem de resgate pintados na arte. A identidade vem do catálogo localizado e do servidor.
- Cena real deve carregar sob demanda, respeitar tema/reduced motion, teclado/toque e alternativa acessível; pausar loops/áudio ao sair. O protótipo não é a UI final.
- Rever em dispositivo as 12 poses, alinhamento e legibilidade dos novos animais antes de canonizar a arte. Não criar resgates ou custo de áudio a partir deste protótipo.

## Verificação

Os WebP foram exportados com Pillow apenas para formato/compressão: terreno 156 KB, casas 301 KB, natureza 243 KB, coelho 306 KB. Atlas mantêm canal alfa. O manifesto foi verificado quanto a posições de casas sem sobreposição entre si e spawn dentro da ilha. O teste de colisão e percurso em navegador/dispositivo físico ainda deve ser realizado antes de integrar à jornada. Referências internas: [NPC_CATALOG](NPC_CATALOG.md), [DESIGN_SYSTEM](DESIGN_SYSTEM.md), [CONTENT_ARCHITECTURE](../standards/CONTENT_ARCHITECTURE.md).

