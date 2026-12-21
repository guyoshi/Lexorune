# Aventura e biblioteca/mochila — verificação P03-08
Status: vigente — relatório de leitura de código de 21/12/2026 (I-107); nada foi alterado nas telas. Evidência = arquivo e comportamento lidos; não houve teste em aparelho nem com pessoa. Propostas só reaproveitam o que existe; não criam aba «Hoje» nem biblioteca nova.

## Aventura (`AdventureView.tsx`, `AdventureHome`)
| Pergunta | Veredito | Evidência |
|---|---|---|
| Ação principal clara ao abrir | **Parcial** | Dois objetivos de mesmo peso («1. Revisão diária», «2. Aula diária») mais «Missão rápida» e, no desktop, «Explorar mapa». Não há um único botão dominante. |
| Prioridade continuar → revisão vencida → novo | **Parcial** | A ordem é fixa: revisão primeiro, aula depois. A aula diz «Continuar aula» (continua a fase atual), mas «continuar onde parou» não vem antes da revisão. A revisão em destaque cobre «revisão vencida» (`RecommendedReview`: Disponível / Nenhuma pendente), não a regra inteira. «Retomar prática anterior» fica escondido em «Mais opções» e só com progresso > 0. |
| Lista equivalente ao mapa | **Falta** | Existe contagem «Fases aprovadas n/total» e «Próximo destino» (só desktop, leva ao mapa). Não há lista de fases; o equivalente é a aba Mapa. |
| Toques até estudar / onde perde | **Suficiente com uma lacuna** | 1 toque em «Aula diária» quando liberada; bloqueio explica o motivo («Aprove a fase anterior», «Conclua a primeira aula»). Lacuna: com as duas metas «Concluída hoje» ambos os botões ficam desabilitados e sobram só «Missão rápida» e o mapa, sem próxima ação sugerida. |

## Mochila e biblioteca (`Review.tsx`, `BackpackScene.tsx`, `RoomExperience.tsx`)
| Pergunta | Veredito | Evidência |
|---|---|---|
| O que a mochila abre | **Suficiente** | Caderno de expressões, fichas de revisão, diário, passaporte, bússola (objetivo), álbum de moradores, postais e cápsulas. |
| Ícone «biblioteca» no mapa | **Atenção** | Abre uma sala de leitura de livros (`RoomExperience kind="library"`), não o caderno de expressões. O nome igual pode confundir. |
| Ouvir de novo | **Suficiente** | Botão de áudio em cada expressão. |
| Buscar palavra | **Suficiente** | Campo de busca, chips por categoria e filtro «só o que precisa de revisão». |
| Salvar favorita | **Falta** | Não existe favoritar. As expressões entram sozinhas ao serem aprendidas; só há «Adicionar à revisão». |
| Estado vazio ensina a guardar a primeira frase | **Parcial** | Diz que as expressões descobertas aparecerão ali e oferece «Explorar mapa». Como a entrada é automática, não há o que «guardar»; a mensagem cumpre, sem ensinar ação. |
| Símbolo Premium oculto | **Não se aplica ainda** | Nenhum código de assinatura ou Premium na interface; nada a ocultar. Reavaliar quando existir cobrança. |
| Biblioteca única entre mundos/idiomas | **Parcial** | Um caderno por aventura/variante (EN-GB, EN-US, ES-ES separados). Dentro da variante, Ilha, Vila e Floresta compartilham o mesmo caderno (`reviewCatalogueFor`). Lacuna: os chips de categoria só listam fases da Ilha e extras; expressões da Vila e da Floresta aparecem apenas em «Todas». |

## Resumo das lacunas reais
1. Ação principal única na Aventura (hoje duas de mesmo peso) e próxima ação após as duas metas concluídas.
2. Lista de fases equivalente ao mapa: não existe.
3. Chips do caderno sem categorias da Vila e Floresta.
4. Favoritar: não existe; decidir se é desejado antes de qualquer tela.
5. Nome «biblioteca» duplicado entre mapa (livros) e caderno.

## Propostas mínimas (nenhuma implementada; exigem decisão de Gui)
- A1: após as duas metas concluídas, `RecommendedReview`/botão da aula passam a mostrar «Explorar mapa» como ação principal (reuso do botão existente).
- A2: promover «Continuar aula» a ação dominante quando há fase em andamento, mantendo a revisão vencida logo abaixo (muda só a ordem/ênfase).
- A3: gerar os chips do caderno a partir de `phaseOf` também para Vila e Floresta.
- A4: favoritar só se Gui quiser; seria marca no caderno existente, sem biblioteca nova.
- A5: renomear o ícone do mapa para «Livros» (texto, sem tela nova).
