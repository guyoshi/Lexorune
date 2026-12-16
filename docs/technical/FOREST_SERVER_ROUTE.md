# Rota de servidor da Floresta (mundo 3)

Estado em 16/12/2026: **preparada e desativada**. Nada foi executado no servidor.

## O que existe
| Peça | Arquivo | Efeito |
|---|---|---|
| Gerador | `scripts/generate-forest-seed.mjs` | Gera 10 fases, 36 rotas (en-GB, en-US, es-ES, es-MX) e as chaves de resposta privadas (práticas, transferência, retenção) a partir do banco `forest/content.ts`. |
| Migração de dados | `supabase/migrations/20261216140000_stage_forest_routes_and_keys_disabled.sql` | Insere fases, rotas e chaves com `enabled=false` e `released=false`. Termina com uma verificação que falha se algo vier ativado. |
| Migração de portões | `supabase/migrations/20261216140100_stage_forest_server_gates_disabled.sql` | Reescreve 4 funções para aceitar `forest` (rota, pedido de pacote, validação de pacote, início de execução). Não ativa nada. |
| Testes | `tests/forest-sql-staging.test.mjs` | O SQL da migração tem de ser igual ao do gerador, e nada ativa o mundo. |

A primeira fase da Floresta exige a última fase da Vila (`village.profile`). Cada fase seguinte exige a anterior. O pedido de pacote da Floresta só passa com todas as fases da Vila aprovadas.

## Guardião da Floresta (preparado e desligado)
- Função de borda `supabase/functions/guardian-forest` (cópia do Guardião da Ilha, só Floresta, personagem Hazel) e módulo `supabase/functions/_shared/guardian-forest.ts` (15 tarefas por forma, 4 formas).
- Migração `20261216160000_stage_forest_guardian_disabled.sql`: contrato `forest-guardian-audio-v1` desligado nos 4 locais, tabelas `forest_guardian_receipts` e `forest_guardian_deliveries`, funções `lexorune_forest_guardian_eligible/begin/commit/finalize`. Não toca nas tabelas da Ilha.
- Fala: mesma transcrição do Guardião da Ilha (Groq, mesmas travas de cota) e comparação fechada com a resposta esperada; resposta fora do esperado conta como errada. Nenhum juiz generativo (ADR-0021).
- Falta antes de ligar: calibração com falas reais, pergunta de OK seu para abrir ao aluno, e o cliente chamar a função (a tela do Guardião da Floresta ainda não chama o servidor).

## Mapa e rota do aluno (preparados, fechados)
`ForestLearnerMap`, `forest-preview.ts`, `forestUnlocked`/`activeWorld` em `world-route.ts`, `IslandStudy` aceitando fases `forest.*` e `TeachingPack` com "Preparar a Floresta". Tudo só abre quando o servidor listar fases da Floresta e a Vila estiver toda aprovada; hoje o servidor não lista. A paisagem reaproveita a da Vila com outra cor.

## O que ainda NÃO existe
1. Tela do Guardião da Floresta no app chamando `guardian-forest`.
2. Arte própria do mapa da Floresta.
3. **Ativação** (`curriculum_worlds.enabled`, `released`): migração separada, só depois da validação.

## Ordem para você rodar (quando decidir)
1. `supabase db push` com as duas migrações novas (nada fica visível: o mundo continua desativado).
2. Conferir no painel: 10 fases, 36 rotas, chaves da Floresta, `enabled=false`.
3. Rodar também a migração do Guardião (`20261216160000`; deploy da função `guardian-forest` por você).
4. Migração de ativação, escrita por mim e rodada por você.

Nenhum comando de `db push`, `migration repair` ou `db pull` foi executado por mim.
