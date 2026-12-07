# Fundos de fase — Mundo 1

Fundos de cenário para o arquipélago inicial. Os arquivos nesta pasta são fontes PNG de arte e ainda não estão ligados à interface. Cada par `-light` / `-dark` serve tanto ao percurso EN quanto ao ES.

| Ordem | ID da fase | Cenário |
| --- | --- | --- |
| 1 | `island.greet` | praça da aldeia (par existente, fora desta entrega) |
| 2 | `island.courtesy` | praça da aldeia (reutilizar o par da fase 1) |
| 3 | `island.name` | `orchard` — jardim e pomar |
| 4 | `island.repair` | `pier` — cais e barco |
| 5 | `island.state` | `orchard` — jardim e pomar |
| 6 | `island.identify` | `market` — mercado e poço |
| 7 | `island.have` | `market` — mercado e poço |
| 8 | `island.need` | `market` — mercado e poço |
| 9 | `island.location` | `crossroads` — bifurcação junto à lagoa |
| 10 | `island.help` | `lighthouse` — farol e abrigo |
| 11 | `island.book` | `book` — livro e coluna de pedra |
| 12 | `island.boss` | `guardian` — arco do Guardião do Porto |

Os arquivos são cenários temáticos, não arte exclusiva de uma fase. A mesma imagem pode atender outras fases quando o ambiente combina. Mantenha a área central desimpedida para os exercícios. As versões escuras representam o mesmo lugar em luz suave de entardecer. Não aplique chuva, neve ou efeitos noturnos em fases que não os pedem.

Na integração, gere versões WebP/AVIF dimensionadas para a tela, carregue apenas o cenário da fase visível e mantenha animações de nuvens/mar em camadas opcionais pequenas. Evite servir estes PNGs de origem diretamente no fluxo de jogo.
