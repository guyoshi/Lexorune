# Validação da Ilha — 08/12/2026

> **Status e autoridade (09/12/2026):** Evidência datada de SQL, atividades e inventário suplementar de 08/12; o número da versão citado é histórico. O [contrato atual](LESSON_AUTHORING_CONTRACT.md) exige verificar e integrar as 203 unidades base (não necessariamente formas distintas). Não usar estes testes como prova de aprendizagem humana. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/2dcf301f079c81b26e675582af92bad8ef31292f/docs/pedagogy/ISLAND_VALIDATION_2026-12-08.md).


Escopo: execução solicitada pelo criador; main, versão oficial 0.1.1 mantida. A expansão é complementar, não altera os gates das 12 fases, nem comprova Pre-A1.

| Item | Resultado comprovado |
|---|---|
| Vocabulário | 64 unidades suplementares por variante, 11 conjuntos temáticos, 256 IDs. Modelo/contexto antes de reconhecimento e produção escrita. Integração à mochila e revisão. |
| Cobertura e pré-requisitos | 39 chunks centrais, 303 atividades por variante, 172 combinações validadas no SQL; inventário auditável em curriculum/planning/island-lexical-audit.json. EN 62→126, ES 57→120 formas canônicas distintas; lista de prioridade 100 com 32 EN/29 ES presentes, ainda incompleta. Não confundir formas com lemas/famílias, evidência receptiva/produtiva ou domínio. |
| Postais | Dois pilotos gratuitos, três itens por variante por postal (24 novos IDs), âncoras courtesy/identify aprovadas + pack válido, descoberta ambiental e reconhecimento. Fontes culturais no código, arte local original. Restante reservado. A posição e a cadência de revelação precisam de revisão visual real. |
| Ortografia | Migração 20261208152701_unify_spelling_memory_evidence.sql aplicada. Revisão: error_kind; blocos: feedback_note calculado pelo servidor, com pares curados, erro gramatical prioritário e sem persistência de resposta bruta. Histórico anterior preservado, sem reclassificação retroativa. Teste SQL de grafia e RLS passou em rollback. |
| Fala e áudio | Testes automatizados de reconhecimento oral, tempo, reprodução e lógica de fallback; SQL oral_timing_review_regression passou. Não valida microfone físico, permissão de gravação nem qualidade de voz regional real. |
| Retenção e sincronização | Limite de 24h testado com relógio simulado; daily_journey_sync_regression passou no Supabase, merge, conflito e isolamento, não dois aparelhos reais. |
| PWA | HTTP 200 para HTML, manifesto standalone, ícones PNG, service worker e offline.html; Chrome público desktop 1366 px e Pixel 7 emulado 412 px: login visível, largura sem overflow, service worker ativo, zero pageerror. Instalação nativa ainda não demonstrada. |
| Conta nova | adaptive_all_routes_regression executada no Supabase com usuários sintéticos em rollback; 48 percursos de fase nas quatro variantes e 172 combinações. Nenhuma conta real persistida; onboarding e navegação autenticada no navegador ainda não validados. |
| Publicação e imagens | 08/12 15:37 UTC, bundle público contém marcadores do novo léxico e postais. Imagem CC0 da padaria respondeu HTTP 206 em 15:36 UTC. Isso prova disponibilidade HTTP, não renderização visual dentro da aula. |

Evidências:
- [Foundation checks](https://github.com/guyoshi/Lexorune/actions/runs/48095822983)
- [Smoke HTTP de produção](https://github.com/guyoshi/Lexorune/actions/runs/48095736329)
- [Monitor da foto externa](https://github.com/guyoshi/Lexorune/actions/runs/48095514240)
- [Smoke público de Chrome desktop/mobile](https://github.com/guyoshi/Lexorune/actions/runs/48096007691) — aprovado, logs e screenshots publicados (artifact 16183671518); não equivale a teste autenticado/nativo.
- SQL: supabase/tests/adaptive_all_routes_regression.sql; daily_journey_sync_regression.sql; oral_timing_review_regression.sql; spelling_memory_regression.sql.
- Testes: tests/island-lexical-postcards.test.mjs e regressões anteriores.
- Sem nova dependência de runtime, geração de áudio paga ou mudança de versão. Manter 0.1.1. Não marcar etapa alpha como integralmente encerrada sem fechar lacunas de frequência, metas de inventário e testes reais.
