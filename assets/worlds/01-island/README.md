# Arte original — Mundo 1 (Ilha)

Fontes PNG de cenário do arquipélago inicial: `backgrounds/` (fases obrigatórias) e `discoveries/` (encontros opcionais). Os derivados WebP já são utilizados pelo app, em `public/worlds/01-island/`. Cada par claro/escuro serve a EN/ES e às variantes; nunca duplicar por idioma de interface.

| Ordem | ID da fase | Cenário |
| --- | --- | --- |
| 1 | `island.greet` | praça da aldeia (par público existente; PNG original não está nesta pasta) |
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

Para novas cenas, gere versões WebP/AVIF dimensionadas para a tela, carregue apenas o cenário da fase visível e mantenha animações de nuvens/mar em camadas opcionais pequenas. Evite servir estes PNGs de origem diretamente no fluxo de jogo.

## Cenários das quatro descobertas opcionais (08/12/2026)

Arte fonte em `discoveries/`, pares PNG claro/escuro. Uso no app: WebP de até 1200 px, menos de 100 KB por arquivo, em `public/worlds/01-island/discoveries/`, carregado somente quando o encontro abre.

| Encontro | Cena | Elemento integrado ao mapa |
| --- | --- | --- |
| Saudação escondida | `hidden-greeting` — entrada da vila | Bandeirolas na praça |
| Gentileza | `kindness-fountain` — fonte no caminho | Pequena fonte de água |
| Uma visita | `visit-postcard` — barracas | Mesa e chá (EN); acolhida em casa (ES) no conteúdo |
| Luz na costa | `coast-postcard` — praia e farol | Concha na areia |

As cenas são temas ambientais reutilizáveis. A arte do mapa é comum a EN e ES; as frases e variantes culturais seguem o curso selecionado. Os PNGs são fontes, não são enviados na tela do jogador.

O catálogo de fases está em `src/lib/worlds/island/scenes.ts`, exposto por `src/lib/phase-scenes.ts`. A separação de pasta fonte/derivado é deliberada. Nenhum PNG deve ser copiado para `public/`; preservar arte original e licença. Os caminhos antigos têm redirecionamento em `public/_redirects`; não criar cópias públicas para compatibilidade.