# Lexovila — protótipo modular de arte e colisão

**Estado (10/12/2026):** proposta visual e prévia isolada para revisão do Gui. Não há entrada na jornada real, resgate, progresso, desbloqueio ou publicação de habitantes. A [prévia funcional do Studio](LEXOVILA_RUNTIME.md) consome estes assets e integra diálogos sintéticos, sem alterar a arte. A Etapa 5 continua dependente dos gates de Guardião e persistência. O primeiro sprite (rabbit) aguarda aprovação visual antes da produção dos demais.

## Escolha de composição

A ilha usa uma base única de terreno em WebP (1536 × 1024, exibível com câmera/zoom) porque costa, praia e rede de caminhos são únicos. Objetos repetidos usam dois atlas WebP transparentes: seis casas e seis tipos de natureza/prop. Isso evita um bitmap gigante com tudo achatado e permite mover casas, árvores, flores, cercas e bancos sem redesenhar o terreno. Se expansão exigir streaming, cortar a base em regiões depois de medir desempenho; não repetir oceano/grama por tiles agora sem necessidade.

`public/lexovila/map/layout.json` é o contrato espacial: coordenadas na imagem fonte, casas numeradas sem identidade de morador, pontos de porta, silhueta caminhável, lagoa e pegadas de colisão. Renderizar fundo primeiro; ordenar objetos e NPCs pela posição dos pés `y`; árvores/casas à frente cobrem o NPC atrás, enquanto as pegadas impedem atravessar troncos, paredes e cercas. Flores não bloqueiam. Água e costa bloqueiam. O riacho raso é passagem visual; travessia definitiva pode ganhar ponte/ford editável. As 16 construções são 15 moradias e uma casa comunitária provisórias, sem revelar qual personagem viverá em cada uma.

`public/lexovila/preview.html` é uma inspeção local isolada com Oliver/Saltón: setas/WASD ou botões de toque, zoom e câmera. Usa uma folha 3 × 4: linhas frente, costas, esquerda, direita; colunas parado, passo A, passo B. A folha vem de geração visual e ainda precisa da aprovação do Gui e de revisão manual de pequenos pixels nas bordas antes de se tornar sprite canônico. As demais 14 espécies não foram produzidas.

## Arquivos

- `public/lexovila/map/ground.webp`: terreno, praia nos quatro lados, praça, circuitos e lagoa.
- `public/lexovila/map/buildings.webp`: atlas transparente 3 × 2, casas.
- `public/lexovila/map/nature.webp`: atlas transparente 3 × 2, árvores, palmeira, cerca, flores, banco.
- `public/lexovila/npc/rabbit.webp`: folha experimental do primeiro morador, sem textos.
- `public/lexovila/map/layout.json`: posições, pegadas, terreno caminhável e metadados dos atlas.

## Regras de integração futura

- Nenhuma colisão derivada de alfa ou da caixa inteira do sprite: usar apenas a pegada, com raio do ator e teste por eixo para deslizar pelas bordas.
- Não usar texto, nome, ID de mundo ou ordem de resgate pintados na arte. A identidade vem do catálogo localizado e do servidor.
- Cena real deve carregar sob demanda, respeitar tema/reduced motion, teclado/toque e alternativa acessível; pausar loops/áudio ao sair. O protótipo não é a UI final.
- Polir alinhamento das 12 poses e transparência do rabbit aprovado; repetir o contrato de células para as demais espécies somente após aprovação. Não criar diálogos, resgates ou custo de áudio a partir deste protótipo.

## Verificação

Os WebP foram exportados com Pillow apenas para formato/compressão: terreno 156 KB, casas 301 KB, natureza 243 KB, coelho 306 KB. Atlas mantêm canal alfa. O manifesto foi verificado quanto a posições de casas sem sobreposição entre si e spawn dentro da ilha. O teste de colisão e percurso em navegador/dispositivo físico ainda deve ser realizado antes de integrar à jornada. Referências internas: [NPC_CATALOG](NPC_CATALOG.md), [DESIGN_SYSTEM](DESIGN_SYSTEM.md), [CONTENT_ARCHITECTURE](../standards/CONTENT_ARCHITECTURE.md).
