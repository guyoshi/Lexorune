# ADR-0022 — Revisão espaçada (FSRS) em todos os mundos

Status: aceita (Gui, OK em 16/12/2026). Feito: check do banco relaxado (migração `20261216150000`, Gui roda o deploy) e `isSchedulableItemId` em `review.ts`. Falta: ligar a fila do app aos novos itens. Origem: pedido de Gui em 16/12/2026: "as perguntas de memória precisam valer desde o mundo 1 e entrar no check de todo mundo".

## Problema
`src/lib/review.ts` e a tabela `review_cards` só agendam 3 itens (`hello`, `morning`, `goodbye`; check do banco em `20261205182921_review_cards_fsrs.sql`). Nenhum chunk da Ilha além da saudação, da Vila ou da Floresta entra na revisão espaçada. A auditoria `scripts/world-coverage.mjs` mostra 0 itens agendáveis nos mundos 2 e 3.

## Proposta
1. Aceitar como `item_id` qualquer chunk ensinado (padrão `^[a-z0-9][a-z0-9-]{0,119}$`, como já em `lesson_review_attempts`), validado no servidor contra o catálogo de chunks liberados do aluno.
2. `review.ts`: `items` passa a derivar do catálogo de mundos; `queue()` descobre itens por evidência exata de reconhecimento (mesma regra das falas do Lexo), nunca por fase concluída.
3. Sessão curta mantém os limites atuais (8 itens; 3 em emergência; 4 no retorno).
4. Migração em dois passos: relaxar o check (nova migração, sem apagar dados) e só depois ligar a fila nova. Gui roda o deploy.
5. O check `WQC-10b` (revisão FSRS) passa a verde por mundo quando todos os chunks do mundo forem agendáveis.

## Não faz
Não muda cartões existentes, não liga IA, não altera gates de fase.
