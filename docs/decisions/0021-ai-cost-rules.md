# ADR-0021 — Regras de custo da IA

Status: aprovada por Gui em 15/12/2026. Complementa a ADR-0018. Não liga nenhum aluno à IA: qualquer abertura exige OK expresso de Gui.

## Decisão
1. **Texto escrito e cache primeiro.** Ajuda de aula, feedback de frase e feedback oral respondem com texto autoral, regra fixa ou resposta em cache. A IA só entra quando não houver resposta pronta.
2. **Chat com o Lexo é opcional.** Sem ele, o app inteiro funciona. Quando aberto a alunos, tem limite diário por aluno (valor definido por Gui antes da abertura) e chave geral de desligamento (kill switch).
3. **Saudação do dia e pergunta de memória ficam autorais.** Sem chamada de IA.
4. **Preparar mundo com IA: uma vez por aventura**, com resultado guardado.
5. **Custo por aluno e por dia registrado**, com alerta quando passar de um teto definido por Gui. Parte do gate comercial da ADR-0018.
6. **Voz de resposta só curta** e só depois de decisão de custo (tarifa da Fish após a promoção de 31/12/2026).
7. **Proteção contra repetição por erro:** falha não gera nova chamada automática; reenvio é sempre ação do aluno. Hoje as travas (3 s entre chamadas, uma por vez) valem só para a conta do dono e precisam valer para todos antes da abertura.
8. **Nenhuma chamada de IA sem finalidade registrada** em `src/lib/ai-uses.ts`. O Estúdio mostra o consumo por finalidade e modelo.

## Motivo
Chat aberto sem teto, voz após a promoção e loops de erro são os caminhos reais de gasto sem controle. O projeto funciona sem IA (ADR-0018); a IA é acréscimo medido.

## Limites definidos (16/12/2026, Gui delegou o cálculo; hoje só Gui e Tainara são alunos)
- **Chat com o Lexo e ajuda de aula:** 20 chamadas por aluno por dia (UTC).
- **Teto de tokens por aluno por dia:** 70 000 (20 × o máximo de 3 500 por chamada). Teto geral da casa: 140 000 por dia.
- **Fala do Guardião (transcrição):** mantém os limites já em vigor: 30 por aluno por dia, 100 por dia no total, 500 no total.
- **Alerta:** o Estúdio avisa a 80% de qualquer teto; ao chegar a 100% a IA para e o app segue com texto autoral.
- Os valores se revisam quando entrar o primeiro aluno que não seja Gui ou Tainara.

## Implementação
- Migração `20261216185000_ai_limits_all_students.sql`: `lexorune_ai_pilot_reserve` deixa de ser só da conta do dono e passa a recusar com `user_limit`, `user_tokens` e `house_tokens` (as funções de borda devolvem 429 com o código). `lexorune_ai_limits_today()` alimenta o painel do Estúdio (alerta a 80%, parada a 100%).
- Pendente: rodar a migração (Gui) e mostrar `lexorune_ai_limits_today()` no painel do Estúdio. Nenhum aluno está ligado à IA; abrir a IA a alguém continua sendo decisão do Gui.
