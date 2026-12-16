# Lexovila — donos dos estabelecimentos (sem casa)
Status: decisão de Gui (15/12/2026) — regra editorial vigente para moradores sem casa; não cria lote nem casa nova.

> Decisão do Gui, 15/12/2026. Complementa `NPC_CATALOG.md` e `LEXOVILA_INTERIORS.md` sem alterá-los.

## Regra
- Os 15 moradores com casa (mais Lexo) continuam sendo os únicos com casa. `layout.json` segue com 15 moradores e 16 casas; nenhum lote novo é criado.
- Moradores novos, de mundos futuros, **não têm casa**. São **frequentadores** de um estabelecimento (barista, feirante, bibliotecário, carteiro etc.) e aparecem **apenas dentro dele**, nunca andando pelo mapa externo.
- Aparecem quando o estabelecimento é liberado (o primeiro dono entre os moradores resgatados). Não têm ficha de resgate nem guardião próprio.
- Cada mundo novo pode acrescentar falas e, se couber, 1 ou 2 frequentadores novos nos estabelecimentos pertinentes.
- Aprendizagem continua principal: conversar com frequentadores é opcional e nunca requisito de avanço.

## Capacidade (de `public/worlds/02-village/lexovila/interiors/rooms.json`)
Cada sala tem 3 `npcSlots`. Os donos (`owners`) são moradores que já existem e ocupam parte deles.

| Estabelecimento | Donos | Slots | Frequentadores novos (mínimo) |
|---|---|---|---|
| restaurant | 1 | 3 | 1 |
| cafe | 2 | 3 | 1 |
| market | 2 | 3 | 1 |
| library | 2 | 3 | 1 |
| hotel (recepção) | 1 | 3 | 1 |
| hotel-room (quarto, ligado) | 1 | 3 | 0 |
| workshop | 2 | 3 | 1 |
| post | 1 | 3 | 1 |
| travel | 3 | 3 | 0 (slots cheios) |
| observatory | 1 | 3 | 1 |

Mínimo: 7 frequentadores novos. Recomendado: 1 em cada um dos 9 estabelecimentos (9 no total); até 2 em restaurant, cafe, market, library, hotel, workshop, post e observatory (16 no total). A travel só comporta frequentadores se os donos não ocuparem os 3 slots ao mesmo tempo.

## Decisão (15/12/2026): 9 frequentadores, desbloqueio em aberto
- Serão **9 frequentadores**, um por estabelecimento: restaurant, cafe, market, library, hotel, workshop, post, travel e observatory. A travel precisará de vaga, porque hoje os 3 slots são dos donos.
- **Pendente:** como cada frequentador é desbloqueado. Opções ainda sem decisão: junto com a loja, por marco de progresso do aluno ou por mundo. Não implementar até o Gui decidir.
- **Pendente:** nomes, espécies, arte e falas de cada um.

## Correção (15/12/2026): os 9 novos são os DONOS
- Os **9 NPCs novos são os donos** dos 9 estabelecimentos, um por loja. Os 15 moradores com casa **deixam de ser donos** e passam a ser clientes/frequentadores que visitam os estabelecimentos.
- Isso substitui a tabela de capacidade acima: cada loja passa a ter 1 dono novo, e os 3 `npcSlots` ficam para o dono e visitantes. O problema de vagas da travel deixa de existir.
- A loja aparece quando o **dono** dela é desbloqueado (forma de desbloqueio ainda pendente).
- **Mudança futura de dados (não feita):** o campo `owners` de `public/worlds/02-village/lexovila/interiors/rooms.json` hoje lista moradores como donos (travel tem 3). Passará a apontar para o dono novo de cada loja. O arquivo é da outra sessão; só alterar com combinação.
