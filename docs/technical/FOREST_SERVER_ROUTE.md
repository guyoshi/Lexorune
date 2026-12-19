# Rota de servidor da Floresta (mundo 3)

Estado em 16/12/2026: **escrita e autorizada por Gui**; a ativação é uma migração separada que abre o mundo depois das migrações em estágio. Este repositório não confirma o que já foi aplicado no banco: conferir no painel antes de afirmar.

## O que existe
| Peça | Arquivo | Efeito |
|---|---|---|
| Gerador | `scripts/generate-forest-seed.mjs` | Gera 10 fases, 36 rotas (en-GB, en-US, es-ES, es-MX) e as chaves de resposta privadas (práticas, transferência, retenção) a partir do banco `forest/content.ts`. |
| Migração de dados (estágio) | `supabase/migrations/20261216140000_stage_forest_routes_and_keys_disabled.sql` | Insere fases, rotas e chaves com `enabled=false` e `released=false`. Termina com uma verificação que falha se algo vier ativado. |
| Migração de portões (estágio) | `supabase/migrations/20261216140100_stage_forest_server_gates_disabled.sql` | Reescreve 4 funções para aceitar `forest` (rota, pedido de pacote, validação de pacote, início de execução). Não ativa nada. |
| Ativação | `supabase/migrations/20261216175000_activate_forest.sql` | Abre mundo, 10 fases e 36 rotas da Floresta depois das migrações em estágio; mantém o contrato do Guardião desligado. Autorizada por Gui em 16/12. |
| Correção da rota | `supabase/migrations/20261216190000_forest_route_after_village.sql` | A ativação expôs as fases `forest.*` na rota de todo aluno e derrubou o mapa (pré-requisito `village.profile` oculto). Esta migração só lista a Floresta quando o resgate da Ilha existe e todas as fases liberadas da Vila estão aprovadas. Não ativa nem escreve dados. |
| Testes | `tests/forest-sql-staging.test.mjs` | O SQL em estágio tem de bater com o gerador, o portão exige aprovação da Vila e a ativação não liga o Guardião. No Windows o teste compara texto e acusa diferença de CRLF/LF; rodar em CI ou com o arquivo em LF. |

A primeira fase da Floresta exige a última fase da Vila (`village.profile`). Cada fase seguinte exige a anterior. O pedido de pacote da Floresta só passa com todas as fases da Vila aprovadas.

## Guardião da Floresta (preparado e desligado)
- Função de borda `supabase/functions/guardian-forest` (cópia do Guardião da Ilha, só Floresta, personagem Hazel), módulo `supabase/functions/_shared/guardian-forest.ts` (15 tarefas por forma, 4 formas) e chaves próprias.
- Migrações `20261216165000_stage_forest_guardian_disabled.sql` (contrato `forest-guardian-audio-v1` desligado nos 4 locais, tabelas `forest_guardian_receipts` e `forest_guardian_deliveries`, funções `lexorune_forest_guardian_eligible/begin/commit/finalize`) e `20261216180000_forest_guardian_audio_budget_compatibility.sql` (compatibilidade do ordinal com o orçamento de áudio). Não tocam nas tabelas da Ilha.
- Tela: `OfficialGuardian` aceita `world`; a fase `forest.boss` abre a tela e o mapa mostra o ponto ⚔. A cena de resgate da Hazel está em `guardian-scenes.ts`.
- Fala: mesma transcrição do Guardião da Ilha (Groq, mesmas travas de cota) e comparação fechada com a resposta esperada; resposta fora do esperado conta como errada. Nenhum juiz generativo (ADR-0021).
- Falta antes de ligar: rodar as migrações, calibrar com falas reais, decisão do Gui se a Floresta exige o resgate da Vila e inventário de áudio do Guardião. Falas e texto do atlas da cena ainda serão revisados por Gui.

## Limites de IA (ADR-0021)
`20261216185000_ai_limits_all_students.sql` reserva 20 chamadas e 70 000 tokens por aluno/dia, com teto de 140 000 tokens por casa, para qualquer aluno; `lexorune_ai_limits_today()` alimenta o Estúdio. Aplicação no banco a conferir.

## Guardião da Vila (preparado e desligado)
Função `guardian-village` (Charlie, cão residente) e migração `20261216185100_stage_village_guardian_disabled.sql`, 15 tarefas, mesmo caminho de fala. A rota da Vila ainda não tem fase `village.boss`.

## Mapa e rota do aluno (preparados, fechados)
Motor único `WorldLearnerMap` com `forest-learner-map-config.tsx` (Fase 3 de unificação, 18/12/2026), `forest-preview.ts`, `forestUnlocked`/`activeWorld` em `world-route.ts`, `IslandStudy` aceitando fases `forest.*` e `TeachingPack` com "Preparar a Floresta". O mapa da Floresta tem arte própria desde 16/12. Tudo só abre quando o servidor listar fases da Floresta e a Vila estiver toda aprovada.

Depois da ativação (`20261216175000`), a rota passou a incluir `forest.*` para qualquer aluno e `parseRoute` recusava o conjunto (a primeira fase da Floresta exige `village.profile`, oculto até o resgate da Ilha): o mapa ficava sem fases, só com "Recarregar progresso". `20261216190000_forest_route_after_village.sql` só lista a Floresta com o resgate da Ilha e todas as fases liberadas da Vila aprovadas; o cliente também tolera pré-requisito de mundo oculto (`tests/route-hidden-world-prerequisites.test.mjs`).

## O que ainda NÃO existe
1. Calibração do Guardião da Floresta com falas reais e abertura do contrato (`forest-guardian-audio-v1`).
2. Rota do aluno para o Guardião da Vila (falta fase `village.boss`).

## Ordem para você rodar (quando decidir)
1. `supabase db push` com o que ainda não estiver aplicado (20261216140000, 20261216140100, 20261216175000, 20261216165000, 20261216180000) e, conforme a decisão, 20261216185000 (limites de IA), 20261216185100 (Guardião da Vila) e 20261216180001_learner_state (estado do aluno). A correção `20261216190000_forest_route_after_village.sql` já foi aplicada ao servidor em 16/12 (ver marcos).
2. Conferir no painel: 10 fases, 36 rotas, chaves da Floresta, estado de `enabled`/`released` e contrato do Guardião desligado.
3. Deploy das funções de borda `guardian-forest` e `guardian-village` por você.
4. Contrato do Guardião: migração própria só depois da calibração e da decisão sobre exigir o resgate da Vila.

Nenhum comando de `db push`, `migration repair` ou `db pull` foi executado por mim.
