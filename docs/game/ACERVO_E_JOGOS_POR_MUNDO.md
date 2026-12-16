# Acervo e jogos por mundo — análise e proposta

> **Status (16/12/2026): regra de jogos até o Mundo 6, totais de níveis, livros e filmes APROVADOS por Gui. Música (seção 7) é proposta.** Antes: proposta para decisão de Gui, não autorização de produção. Parte das metas cumulativas já aprovadas em [MILESTONES](../management/MILESTONES.md) e do vocabulário planejado em `curriculum/worlds/*/en.json`. Só a seção "Onde cada espaço aparece" descreve o que existe hoje no código. Fichas de jogos novos continuam exigindo aprovação individual ([catálogo](MINIGAMES_CATALOG.md)). Nada aqui altera gates, versão ou a tabela de ordem dos jogos de MILESTONES até Gui aprovar.

## 1. Onde cada espaço aparece (estado atual)
| Espaço | Mundo | Abre quando | Hoje |
|---|---|---|---|
| Salão de Jogos | 1 Ilha | `island.identify` aprovada | Caça ao Som, Mercado Encantado |
| Biblioteca | 2 Vila | `village.identity` aprovada | O viajante perdido; De quem é a bolsa? |
| Cinema | 2 Vila | `village.ability` aprovada | Um copo de água; Bem-vindo à nossa vila; clipes externos |
| Portas Encantadas | 2 Vila (prévia) | `village.home` aprovada | 1 nível |
Fonte: [WORLD_OPTIONAL_SPACES](WORLD_OPTIONAL_SPACES.md) e `src/lib/collections/`. É uma coleção global por aventura; mundos novos só acrescentam itens.

## 2. Total de livros e filmes por mundo (por língua)
Distribui as metas cumulativas já aprovadas (livros 2/8/14/22/30; filmes 4/9/17/24/30 nos marcos 0.3/0.4/0.5/0.6/0.7). Livros = originais + clássicos legais; filmes = 1 produção própria por mundo (do 3 ao 15) + externos curados.
| Mundo | Livros novos | Livros acumulados | Filmes novos (próprio + externo) | Filmes acumulados |
|---|---:|---:|---|---:|
| 1 Ilha | 0 | 0 | — (clipes externos só abrem no Cinema) | 0 |
| 2 Vila | 2 | 2 | 2 + 2 | 4 |
| 3 Floresta | 2 | 4 | 1 + 1 | 6 |
| 4 Cidade | 2 | 6 | 1 + 0 | 7 |
| 5 Deserto | 2 | 8 | 1 + 1 | 9 |
| 6 Montanhas | 2 | 10 | 1 + 1 | 11 |
| 7 Portal | 2 | 12 | 1 + 1 | 13 |
| 8 Oceano | 1 | 13 | 1 + 1 | 15 |
| 9 Reino | 1 | 14 | 1 + 1 | 17 |
| 10 Vale | 3 | 17 | 1 + 2 | 20 |
| 11 Ruínas | 3 | 20 | 1 + 1 | 22 |
| 12 Porto | 2 | 22 | 1 + 1 | 24 |
| 13 Cidade das Invenções | 3 | 25 | 1 + 1 | 26 |
| 14 Ilhas do Debate | 3 | 28 | 1 + 1 | 28 |
| 15 Observatório | 2 | 30 | 1 + 1 | 30 |
Cada item abre pelas `requiredPhases` do próprio mundo, ou seja, só depois de ensinado o vocabulário usado. Ruínas já tem a expansão de biblioteca prevista (`ruins.stories`) e o Oceano a de cinema (`ocean.media`).

## 3. Vocabulário novo por mundo (base para liberar níveis)
Contagem de `newForms` do currículo EN (formas novas planejadas por mundo; acumulado): Ilha 82 (82) · Vila 200 (282) · Floresta 158 (440) · Cidade 143 (583) · Deserto 91 (674) · Montanhas 104 (778) · Portal 85 (863) · Oceano 75 (938) · Reino 74 (1012) · Vale 84 (1096) · Ruínas 71 (1167) · Porto 85 (1252) · Invenções 80 (1332) · Debate 84 (1416) · Observatório 75 (1491).
Domínios que alimentam os jogos: objetos e cores (Ilha, Vila), comida e quantidade (Cidade), roupa e clima (Floresta, Cidade), lugares e transporte (Cidade, Deserto), passado (Montanhas), planos (Portal).

## 4. Regra proposta para jogos
Todos os jogos já aparecem **até o Mundo 6**, cada um com nível 1 simples. Depois só ganham níveis. Isso muda a ordem hoje em MILESTONES (que põe Detetive e Palavras Cruzadas no 0.7) e precisa da sua aprovação. Cada nível novo exige o vocabulário do mundo em que entra (`requiredPhases` + evidência de prática, como Caça ao Som 2 já faz).

### Jogos existentes (níveis totais e mundo de liberação)
| Jogo | Total | Níveis → mundo (vocabulário que sustenta) |
|---|---:|---|
| Caça ao Som | 6 | 1 Ilha (água, mapa, bilhete) · 2 Vila (8 objetos, 5 cores, tamanhos) · 3 Floresta (roupas, clima) · 4 Cidade (comida, lugares, corpo) · 5 Deserto (transportes, placas) · 6 Montanhas (objetos de histórias/viagem). Só substantivos concretos; não vale além disso |
| Mercado Encantado | 6 | 1 Ilha (comida simples) · 2 Vila (cores/tamanhos, mais pedidos) · 3 Cidade `menu`/`quantity` (cardápio, preços) · 4 Cidade `quantitycontrast` (a few/enough, alterações de pedido) · 5 Deserto `reservation` (cenário hotel/reserva) · 6 Reino `change` (alterar pedido/reserva) |
| Portas Encantadas | 5 | 1 Vila (cor/animal, relações, negação) · 2 Floresta (rotina e tempo nas pistas) · 3 Cidade `places` (preposições, lugares) · 4 Deserto `directions` · 5 Montanhas (passado nas pistas) |

### Jogos novos (introdução cedo, níveis depois)
Todos são propostas de ordem, não aprovações de implementação.
| Jogo | Mundo de introdução | Total | Níveis → mundo | Por quê nesse mundo |
|---|---|---:|---|---|
| Runas da Memória (I-038) | 3 Floresta | 5 | 3 · 4 · 6 · 9 · 12 | usa só itens já estudados; funciona desde o começo |
| Corrente de Frases (I-041) | 3 Floresta | 5 | 3 · 5 · 7 · 10 · 13 | adjetivos e rotina já ensinados (ex. "a big red dog") |
| Baú das Charadas (I-048) | 4 Cidade | 4 | 4 · 6 · 9 · 12 | descrever objeto: roupas, cores, tamanhos |
| Ponte das Respostas (I-037) | 4 Cidade | 5 | 4 · 6 · 8 · 10 · 13 | perguntas e respostas curtas (`requests`); depende de ASR |
| Laboratório dos Sons (I-049) | 5 Deserto | 5 | 5 · 6 · 9 · 11 · 14 | pares próximos; trilha fonológica da Floresta e `desert.connected` |
| Palavras Cruzadas e Runas (I-042) | 5 Deserto | 4 | 5 · 8 · 11 · 14 | já previsto em `desert.transport`; ortografia da Vila |
| Rádio dos Ecos (I-039) | 6 Montanhas | 4 | 6 · 9 · 12 · 15 | mensagens (`desert.messages`) e narração |
| Detetive de Lexoland (I-040) | 6 Montanhas | 4 | 6 · 9 · 12 · 14 | depoimentos exigem passado; casos simples no 1, complexos depois |
Totais: 3 existentes + 8 novos = 11 jogos, todos disponíveis ao fim do Mundo 6.

## 5. Floresta da Rotina (próximo mundo) — o que já está planejado
Nível A1, 9 fases EN/ES, 158 formas novas EN, mundo anterior: Vila. Tema: rotinas, tempo, preferências e clima; fonologia: -s /s z ɪz/, /æ/–/ʌ/, schwa, contrações, números -teen/-ty.
Fases: 1 `routine` · 2 `thirdperson` · 3 `time` · 4 `frequency` · 5 `likes` · 6 `now` · 7 `weather` · 8 `pronunciation` · 9 `schedule` (agenda e leitura de avisos). Checkpoint: agenda e rotina com mudança inesperada.
Opcionais já aprovados: expressões `forest.extra.01` (O relógio atrasado: Hang on a sec / In a minute) e `forest.extra.02` (O dia corrido: I'm in a hurry / I'm running late); descoberta fonética `forest.secret.phonetics.01` (relógio de madeira, ancorada em `forest.time`); 2 postais previstos.
Acervo do mundo: 2 livros, 1 filme próprio + 1 externo, nível 3 de Caça ao Som, nível 2 de Portas Encantadas, estreia de Runas da Memória e Corrente de Frases.

## 4b. Fase que libera cada jogo e cada nível (aprovado 16/12/2026)
Um jogo abre quando a fase indicada é aprovada (`requiredPhases`). Desenvolvimento pode ser depois; esta tabela fixa onde e quando aparece.
| Jogo | Nível → fase que libera |
|---|---|
| Caça ao Som | 1 `island.identify` · 2 `village.objects` · 3 `forest.weather` · 4 `city.health` · 5 `desert.transport` · 6 `mountains.experience` |
| Mercado Encantado | 1 `island.need` · 2 `village.ability` · 3 `city.quantity` · 4 `city.quantitycontrast` · 5 `desert.reservation` · 6 Reino (fase de mudanças/`change`, a definir) |
| Portas Encantadas | 1 `village.home` · 2 `forest.frequency` · 3 `city.places` · 4 `desert.directions` · 5 `mountains.sequence` |
| Runas da Memória | estreia `forest.routine` (Floresta, fase 1) |
| Corrente de Frases | estreia `forest.likes` (Floresta, fase 5) |
| Baú das Charadas | estreia `city.shopping` (Cidade, fase 3) |
| Ponte das Respostas | estreia `city.requests` (Cidade, fase 4; depende de ASR) |
| Laboratório dos Sons | estreia `desert.directions` (Deserto, fase 1; exige `forest.pronunciation`) |
| Palavras Cruzadas e Runas | estreia `desert.transport` (Deserto, fase 2) |
| Rádio dos Ecos | estreia `mountains.pastbe` (Montanhas, fase 1) |
| Detetive de Lexoland | estreia `mountains.pastquestions` (Montanhas, fase 4; casos de depoimento) |
Níveis seguintes dos jogos novos: mundos da tabela da seção 4, sempre pela primeira fase do mundo cujo vocabulário o sustenta (a fixar na ficha de cada jogo).

## 6. Decisões (16/12/2026)
Aprovadas por Gui: regra "todos os jogos até o Mundo 6", totais de níveis por jogo, distribuição de livros e filmes. Próximo: montar a Floresta pelo checklist WQC, nomeando livros, vídeos e jogos antes da produção.

## 7. Música — Discoteca (aprovada por Gui em 16/12/2026: Cidade, 30 faixas)
Espaço musical temático (discoteca / Music Hall, nome a definir), opcional, na **Cidade (Mundo 4)**, aberto após `city.places`. Mesma tela de seleção em carrossel dos livros/filmes; cada faixa abre com letra sincronizada e lacunas graduais (I-076). Coleção global por aventura.
**Quantas por língua (total 30):** Cidade 4 (abre já com 4) · Deserto 2 (6) · Montanhas 1 · Portal 1 · Oceano 1 · Reino 1 (10) · Vale 3 · Ruínas 3 · Porto 2 (18) · Invenções 4 · Debate 4 · Observatório 4 (30). Marcos 0.4/0.5/0.6/0.7: 6/10/18/30.
**Origem:** primeiro levantar o que existe em domínio público, com composição, letra e gravação verificadas, e usar esse repertório; originais só para complementar. Nada é implementado nem contratado sem ficha da faixa e aprovação específica.

## 8. Nomes (PT)
Corrente da Memória → **Corrente de Frases** (evita repetir "Memória" com Runas da Memória). Mercador Misterioso → **Baú das Charadas** (evita confusão com Mercado Encantado). EN/ES mantêm o nome atual, a menos que fiquem parecidos.
