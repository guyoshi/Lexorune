# Arquipélago das Primeiras Palavras — nomes das fases

> **Status e autoridade (09/12/2026):** Referência cartográfica e nomes editoriais da Ilha. IDs e localização efetiva no runtime (phase-scenes.ts e mapa) são autoridade técnica; idioma da interface não é o idioma-alvo. Não criar fase a partir de lugar decorativo. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/f2bd178555ff1830591d7f344fa527b24b4c4b7c/docs/game/ISLAND_STAGE_NAMES.md).


07/12/2026. Nomes narrativos definidos para as 12 fases existentes; a Praça das Boas-vindas já era oficial e foi preservada. O nome identifica o lugar da missão, não substitui sua competência. A fonte canônica consumida pelo app é `src/lib/phase-scenes.ts` (`phasePlaces`/`phasePlace`). PT-BR/EN-GB seguem o idioma da interface, independentemente do idioma estudado. As fases bloqueadas continuam sem revelar o nome no mapa. As artes de fundo existentes não mudam; nenhuma nova imagem foi criada.

| Ordem atual | ID estável | Português | English (UK) | Objetivo pedagógico (inalterado) |
|---|---|---|---|---|
| 1 | `island.greet` | Praça das Boas-vindas | Welcome Square | Cumprimentar e despedir-se |
| 2 | `island.courtesy` | Vila da Gentileza | Kindness Village | Agradecer e pedir licença |
| 3 | `island.name` | Torre dos Nomes | Tower of Names | Dizer e perguntar o nome |
| 4 | `island.repair` | Mercado dos Ecos | Echo Market | Pedir repetição e dizer que não entendeu |
| 5 | `island.state` | Pomar dos Sentimentos | Orchard of Feelings | Dizer como está |
| 6 | `island.identify` | Poço dos Achados | Well of Discoveries | Identificar algo |
| 7 | `island.have` | Encruzilhada das Provisões | Supply Crossroads | Dizer o que tem e perguntar |
| 8 | `island.need` | Cais dos Desejos | Wishing Quay | Expressar necessidade e vontade |
| 9 | `island.location` | Ilha das Bússolas | Compass Island | Perguntar onde fica algo |
| 10 | `island.help` | Ilhota da Esperança | Islet of Hope | Pedir ajuda |
| 11 | `island.book` | Ilha das Histórias | Island of Tales | Ler uma história curta |
| 12 | `island.boss` | Portal do Guardião | Guardian's Gateway | Encontro com o Guardião do Porto |

As bifurcações e a ordem são definidas pela rota de locale/versão no servidor, não por este catálogo. Os nomes são uma camada narrativa e geográfica inicial, revisável sem migração ou perda de progresso.

## Conferência cartográfica

Conferidos visualmente os pixels da arte `public/worlds/arquipelago-primeiras-palavras.webp` (1672 × 941) e as âncoras de `src/lib/world-map.ts`. As fases 1–8 estão na ilha principal; 9–12 estão em quatro ilhas distintas. A ilhota no extremo noroeste e a ilha do barco com caixas ao norte não possuem âncoras de fase atualmente. Não confundir o desenho SVG anterior com a arte vigente.

| Fase | Âncora (x, y) | Elemento visual |
|---|---|---|
| 1 | 135, 680 | Cais de chegada da ilha principal; nome anterior preservado |
| 2 | 335, 610 | Praça e vila |
| 3 | 210, 490 | Torre da vila |
| 4 | 520, 470 | Mercado |
| 5 | 655, 335 | Pomar |
| 6 | 545, 625 | Poço |
| 7 | 750, 525 | Caminho com placa |
| 8 | 905, 630 | Porto menor |
| 9 | 1120, 195 | Ilha com lagoa e palmeiras |
| 10 | 1440, 275 | Ilhota do farol |
| 11 | 1135, 490 | Ilha com ruínas e livro |
| 12 | 1465, 600 | Ilha do portal |

Nomes de ilha usados apenas onde a fase realmente ocupa uma ilha separada; referências a ilhas ainda sem fase não criam conteúdo nem alteram a rota. A fase 12 conserva o nome do portal. As artes futuras devem respeitar estes elementos; não é necessário criar uma arte diferente para cada lugar se a reutilização fizer sentido.
