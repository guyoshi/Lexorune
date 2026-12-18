# Lexovila — donos dos estabelecimentos (sem casa)
Status: decisão de Gui (18/12/2026) — convites condicionados pelo repertório; regra dos nove donos sem casa permanece. Sem novo lote, resgate ou gate curricular.

> Decisão do Gui, 15/12/2026. Complementa `NPC_CATALOG.md` e `LEXOVILA_INTERIORS.md` sem alterá-los.

## Regra
- Os 15 moradores com casa (mais Lexo) continuam sendo os únicos com casa. `layout.json` segue com 15 moradores e 16 casas; nenhum lote novo é criado.
- Moradores novos, de mundos futuros, **não têm casa**. São **frequentadores** de um estabelecimento (barista, feirante, bibliotecário, carteiro etc.) e aparecem **apenas dentro dele**, nunca andando pelo mapa externo.
- Aparecem quando o jogador convida o proprietário elegível e abre o estabelecimento. Não têm ficha de resgate nem guardião próprio.
- Cada mundo novo pode acrescentar falas e, se couber, 1 ou 2 frequentadores novos nos estabelecimentos pertinentes.
- Aprendizagem continua principal: conversar com frequentadores é opcional e nunca requisito de avanço.

## Capacidade (histórico: `rooms.json` ainda listava moradores como donos)
Cada sala tem 3 `npcSlots`. Até 16/12/2026 os donos (`owners`) eram moradores que já existiam e ocupavam parte deles; a correção de 15/12 (9 donos novos) foi aplicada aos dados em 16/12 (ver abaixo).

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

## Decisão (15/12/2026): 9 frequentadores (desbloqueio definido em 16/12)
- Serão **9 frequentadores**, um por estabelecimento: restaurant, cafe, market, library, hotel, workshop, post, travel e observatory. A travel precisará de vaga, porque hoje os 3 slots são dos donos.
- **Resolvido em 16/12/2026:** como cada frequentador é desbloqueado — por marcos de vocabulário, proposta 16/12 aprovada (ver Decisão 16/12 abaixo). As opções antes em aberto (junto com a loja, por marco de progresso do aluno ou por mundo) ficam superadas.
- **Resolvido em 16/12/2026:** nomes e espécies definidos (ver "Nomes e espécies dos 9 donos" abaixo). **Pendente:** arte (sprite + rosto) e falas de cada um.

## Correção (15/12/2026): os 9 novos são os DONOS
- Os **9 NPCs novos são os donos** dos 9 estabelecimentos, um por loja. Os 15 moradores com casa **deixam de ser donos** e passam a ser clientes/frequentadores que visitam os estabelecimentos.
- Isso substitui a tabela de capacidade acima: cada loja passa a ter 1 dono novo, e os 3 `npcSlots` ficam para o dono e visitantes. O problema de vagas da travel deixa de existir.
- A loja aparece quando o **dono** dela é desbloqueado — por marcos de vocabulário, proposta 16/12 aprovada (ver "Decisão (16/12/2026, Gui)" abaixo).
- **Mudança de dados (feita em 16/12/2026, aprovada por Gui):** o campo `owners` de `public/worlds/02-village/lexovila/interiors/rooms.json` e de `layout.json` passou a apontar para o dono novo de cada loja (1 dono por loja; `hotel-room` pertence ao dono do hotel). Os 15 moradores deixaram de ser donos e continuam donos das próprias casas; a praça segue com `butterfly, raven`. O ID do dono é a espécie (ver abaixo), igual ao `owner` em `shopMilestones`. Alterar o dono exige atualizar `shopMilestones`, os dois JSON e os geradores (`generate-lexovila-interiors.mjs`/`generate-lexovila-map.py`).

## Nomes e espécies dos 9 donos (16/12/2026, aprovado por Gui)
- Nomes **adaptados por idioma** com trocadilho em PT (não cópia do inglês); en-GB = en-US e es-ES = es-MX. IDs estáveis por espécie (fora das 15 espécies dos moradores e fora da raposa/Lexo). Nomes, gênero e espécie vivem em `src/lib/sanctuary/shop-owners.ts`; arte (sprite + rosto) continua pendente.

| Loja | Espécie (PT/EN/ES) | Nome PT | Nome EN | Nome ES | Gênero |
|---|---|---|---|---|---|
| market | girafa / giraffe / jirafa | Gira | Gigi | Jira | f |
| library | toupeira / mole / topo | Tomo | Digby | Topín | m |
| cafe | galo / rooster / gallo | Ponto | Brewster | Quique | m |
| post | pombo / pigeon / paloma | Selo | Penn | Palomo | m |
| hotel | feneco / fennec / feneco | Orelha | Finn | Mimo | m |
| travel | andorinha / swallow / golondrina | Ida | Skye | Ala | f |
| restaurant | ursa / bear / osa | Mel | Honey | Miel | f |
| observatory | golfinho / dolphin / delfín | Estrela | Delphi | Delfi | f |
| workshop | texugo / badger / tejón | Remendo | Brock | Teo | m |

## Histórico — decisão (16/12/2026, Gui): loja oculta até o marco de vocabulário do dono
> Tabela antiga preservada apenas para não retirar lojas já liberadas; foi substituída pelo sistema de convites de 18/12 abaixo.
- **Tabela aprovada por Gui (16/12/2026):** o mapa loja → dono → mundo → fase-âncora abaixo foi aprovado e substitui a forma de desbloqueio que estava pendente desde 15/12 ("junto com a loja, por marco de progresso do aluno ou por mundo"). "Marco de vocabulário" = fase-âncora aprovada no servidor; não é clique, visita nem progresso genérico.
- **Mundo 1 não libera nenhuma loja/dono (Gui, 16/12/2026, 2ª decisão):** a primeira tabela colocava travel e restaurant na Ilha. Nenhum dono é liberado pelo mundo 1 — os 9 donos ficam espalhados do mundo 2 ao 9, um por mundo (a Vila tem 2: market e library; os outros 7 mundos, 1 cada). Quem termina a Ilha continua sem loja na Lexovila.
- **Loja oculta:** nenhuma loja aparece na Lexovila do aluno enquanto o dono dela não for liberado. Lote, fachada, porta e interior não existem no mundo visível (`visibleLayout`/`facadeLots` em `src/lib/sanctuary/layout.ts`). Quem ainda não tem o marco vê o mapa sem essas lojas. O dono do Studio (prévia) vê todas, como já acontece com `previewAll`.
- **Gatilho = marco de vocabulário:** cada loja tem um **dono** e uma **fase-âncora** por mundo, espalhada pelos mundos 2–9 (não todas na Vila; nenhuma no mundo 1). Mapa aprovado em `src/lib/sanctuary/shop-unlock.ts` (`shopMilestones`):

| Loja | Mundo | Fase-âncora | Formas documentadas |
|---|---|---|---|
| market | 02-village | `village.description` | has, looks, tall, small |
| library | 02-village | `village.objects` | this, that, mine, yours |
| cafe | 03-forest | `forest.time` | at, on, o'clock, half past |
| post | 04-city | `city.requests` | can, could, may, here you are |
| hotel | 05-desert | `desert.reservation` | book, reserve, free, full |
| travel | 06-mountains | `mountains.experience` | ever, just, already, yet |
| restaurant | 07-future | `future.invitations` | would you like, let's, how about, I'd love to |
| observatory | 08-ocean | `ocean.media` | I think, I agree, recommend, review |
| workshop | 09-kingdom | `kingdom.problem` | broken, fix, repair, refund |

_Substitui a tabela anterior (travel/restaurant em `01-island`), retirada por decisão de Gui de 16/12: o mundo 1 não libera nenhum dono._

- **Evidência mínima:** a fase-âncora aprovada na rota do servidor (`lexorune_locale_route`, estado `approved`). Nunca clique, visita ou tentativa local; as formas listadas ficam documentadas e não são inferidas de digitação. Os mundos 10–15 não têm dono neste mapa; o mundo 1 fica de fora por decisão acima.
- **Notificação (confirmada por Gui):** ao liberar um dono, aparece uma vez **"Há um morador novo na Lexovila"** (EN "There's a new resident in Lexoville", ES "Hay un residente nuevo en Lexovilla") seguindo o padrão visual de `ReleaseNotice` (`dialog.release-dialog` + `.release-card`, `useBackLayer`), em `src/ShopUnlockNotice.tsx`. Primeira leitura é silenciosa; não força navegação (o botão leva à Lexovila, fechar mantém onde está). Nome e espécie do dono estão definidos (acima); arte continua pendente e não é revelada pela loja oculta.
- **Sem mudança de música:** `sanctuaryTrack` continua por faixa de moradores resgatados; a liberação de donos não altera o contrato. `rooms.json.owners` e `layout.json.owners` já apontam para os 9 donos (16/12/2026).

## Decisão vigente (18/12/2026, Gui): convites opcionais e requisitos simples
- O Guardião e os 15 resgates permanecem independentes. Os nove donos já nomeados continuam sem casa. O mapa não mostra a loja antes de aceitar o convite; o álbum/lista de convites mostra os candidatos, em cinza quando indisponíveis.
- O aluno escolhe **até duas** opções elegíveis simultaneamente, em ordem editorial estável; se só uma estiver pronta, oferece uma, se nenhuma, não inventa opção. A escolha fecha o convite e não exclui nenhuma outra. Pode voltar depois (sem limite de tempo, moedas, espera, obrigação diária ou perda de loja).
- A Vila oferece Gira (mercado) e Tomo (biblioteca) juntos após `village.description` e `village.objects`. Floresta: café (`forest.time`); Cidade: restaurante (`city.menu`, antecipado de convites no Mundo 7) e correios (`city.requests`); hotel, agência, observatório e oficina preservam os marcos do quadro anterior. Mundo 1 não libera comércio.
- Convite inicial: saudação autoral já ensinada (EN/ES), breve escolha e confirmação. Escolher/aceitar não é aprovação, nota nem domínio. Nomes e espécies existentes em `shop-owners.ts`; enquanto o retrato aprovado faltar, mostrar fachada real como ilustração. Nenhuma IA automática.
- Conta: `learner_state` (RLS existente), uma chave distinta por aventura/locale/loja; confirmação por releitura, sem transação de avaliação. Ler aprovação server-side e repertório observado; estado ficcional só tem efeito se os requisitos forem satisfeitos. Preservar lojas automáticas cujas aprovações precedem 18/12/2026 11:14:20 UTC ou foram registradas no snapshot anterior, sempre confirmando a fase aprovada. Não retirar permissão ou nota. Desbloqueio não cria resgate. Trilha soma donos abertos e moradores conforme regra 16/12.
- **Autoria simples:** `src/lib/sanctuary/shop-unlock.ts` → `shopInvitations`: uma linha por loja, `requires: { phases: ["village.objects"], items: ["v-whose"] }`. Usar só os campos necessários; todos os IDs presentes precisam ser satisfeitos. `phases` = fase realmente aprovada; `items` = ID de expressão conhecida vindo de história/revisão, não texto digitado ou estimativa de nível. O título da loja e os nomes não são gabaritos.
- `src/lib/sanctuary/shop-missions.ts` → `shopMissions`: uma linha por diálogo/missão, com `shop`, `requires`, pergunta de apoio, `npcLine` (opcional), `answer` e `other` (IDs estáveis das frases do próprio currículo). A lista filtra todos os itens usados; resolve a variante com o catálogo real; missão sem requisito ou sem expressão autorada não aparece. Exemplo: biblioteca, `npcLine: "v-whose"`, `answer: "v-yours"`. Adicionar novos diálogos não exige novo componente, migração ou alteração do motor. Primeiro contato e duas missões específicas (mercado e biblioteca) estão preparadas; demais missões, áudio e retratos ainda precisam de autoria, revisão e validação.
- Notificação de convite disponível não promete que a loja abriu; aceitar mostra confirmação e atualiza o mapa. A UI de convites é opcional, sem interferir na jornada. Nenhuma mudança nos gates dos mundos nem novo fornecedor.

**Revisão de nomes (18/12/2026):** preservar os nomes adequados e os IDs de espécie/loja. Brewster combina *brew* e *rooster*; Finn evoca *fennec* e soa como nome próprio em inglês; Remendo remete à oficina; Teo aproxima-se de *tejón* e funciona como nome próprio em espanhol. Sem alteração de personagens, espécies, requisitos ou convites.
