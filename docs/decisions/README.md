# Decisões arquiteturais — índice vigente
Status: vigente — índice de ADRs; próximo ID livre após a ADR-0022.
ADRs são registros de decisões, não snapshots do estado do produto. Para implementar, ler Constituição e contrato atual; consultar ADR apenas para entender motivo/limite. Não reproduzir instrução superada no código. Números 0008 e 0009 foram reutilizados historicamente; identificar pelo nome completo, sem renomear paths utilizados. Próximo ID livre após 0022.
| Decisão | Situação / referência vigente |
|---|---|
| [0001 reconstrução](0001-reset.md) | decisão de origem, reuso seletivo e privacidade; [arquitetura](../technical/ARCHITECTURE.md) |
| [0002 percurso guiado](0002-guided-foundation.md) | vigente, implementação antiga superada |
| [0003 contas](0003-learner-accounts.md) | modelo vigente com ajustes posteriores; [dados](../technical/DATA_MODEL.md) |
| [0004 gate visual](0004-curriculum-and-ui-gate.md) | gate de aprovação cumprido; [design](../game/DESIGN_SYSTEM.md) |
| [0005 escopo](0005-language-scope-and-practice.md) | locale de explicações separado revogado por 0006 |
| [0006 locale e FLP](0006-unified-locale-flp.md) | locale global vigente; protocolo evoluiu, [contrato](../technical/AI_PROTOCOL.md) |
| [0007 FSRS](0007-fsrs-review.md) | decisão de motor vigente; [revisão](../pedagogy/REVIEW_ENGINE.md) |
| [0008 visual/país](0008-visual-approval-country-selection.md) | seleção de país e aprovação visual; paleta evoluiu com 0015 |
| [0008 pack/lab](0008-world-pack-and-learning-lab.md) | pack completo obrigatório, IA não obrigatória conforme 0014 e [fallback](../technical/PERSONALISATION_WITHOUT_AI.md) |
| [0009 mapas/memória](0009-progressive-maps-and-learning-memory.md) | mapas e consentimento; alterações posteriores em [chegada](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md) |
| [0009 Rune/locale](0009-rune-identity-and-locale.md) | nome/paleta superados; locale conforme 0006 e design atual |
| [0010 sessões](0010-session-exchange-and-follow-up-questions.md) | contrato de sessões e subperguntas; IA opcional |
| [0011 fluência funcional](0011-functional-fluency-first.md) | prioridade Pre-A1–B2 vigente |
| [0012 rotas](0012-locale-routes-and-study-gate.md) | rotas por locale/versão e autoridade servidor vigentes |
| [0013 imersão](0013-immersion-culture-variants-mcp.md) | núcleo/overlays e imersão por evidência; MCP piloto opcional |
| [0014 fornecedor independente](0014-provider-independent-ai-and-zero-cost-pilot.md) | sem custos novos; fallback sempre disponível |
| [0015 adesivo pastel](0015-visual-identity-sticker-pastel.md) | identidade visual evoluída em design e marca |
| [0016 governança](0016-governance-and-milestone-versioning.md) | versões por marcos, não aprovação numérica manual |
| [0017 limpeza documental](0017-active-documentation-cleanup.md) | vigente; remover obsoletos, preservar histórico de mudanças |

| [0018 IA nativa e gate comercial](0018-native-ai-default-and-commercial-cost-gate.md) | decisão aprovada, implementação incremental; não autoriza cobrança ou oferta pública |
| [0019 Critério de resgate do Guardião](0019-guardian-mastery-threshold.md) | aprovada; 8 escritas/escuta 100% e fala 4 de 5; migração não implantada |
| [0020 Objetivo em duas camadas e nome](0020-goal-two-layers-and-name-address.md) | aprovada; categoria em goal_detail, falas do Lexo por categoria |
| [0021 Regras de custo da IA](0021-ai-cost-rules.md) | aprovada; texto e cache primeiro, chat opcional com limite por aluno, custo por aluno com alerta |
| [0022 Revisão espaçada em todos os mundos](0022-spaced-review-all-worlds.md) | aceita (OK de Gui, 16/12); migração do check pronta, fila do app pendente; FSRS hoje cobre só 3 itens da saudação, ampliar a todo chunk ensinado |
