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

## O que ainda NÃO existe
1. **Guardião oficial da Floresta no servidor.** O Guardião da Ilha usa uma função de borda própria (`guardian-official`), tabelas de execução, formas, áudio e calibração, tudo escrito para a Ilha. A Vila também não tem Guardião no servidor. O conteúdo da Floresta (`src/lib/worlds/forest/guardian.ts`, 4 formas, 15 tarefas) existe, mas o servidor ainda não o aplica. É uma funcionalidade nova e exige a decisão de como corrigir a fala (ver ADR-0021).
2. **Mapa do aluno da Floresta no app** (`ForestLearnerMap`) e a troca de mundo ativo. Hoje só o Laboratório do Studio abre a Floresta.
3. **Ativação** (`curriculum_worlds.enabled`, `released`): migração separada, só depois da validação.

## Ordem para você rodar (quando decidir)
1. `supabase db push` com as duas migrações novas (nada fica visível: o mundo continua desativado).
2. Conferir no painel: 10 fases, 36 rotas, chaves da Floresta, `enabled=false`.
3. Eu preparo o Guardião do servidor e o mapa do aluno.
4. Migração de ativação, escrita por mim e rodada por você.

Nenhum comando de `db push`, `migration repair` ou `db pull` foi executado por mim.
