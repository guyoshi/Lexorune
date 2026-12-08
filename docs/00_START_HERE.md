# Comece aqui
1. [Constituição](01_PROJECT_CHARTER.md) e [visão original](02_ORIGINAL_VISION.md).
2. [Matriz de requisitos](03_REQUIREMENTS_MATRIX.md), [estado real](04_CURRENT_STATE.md), [roadmap](05_ROADMAP.md), [handoff](06_HANDOFF.md).
3. Consulte os documentos de pedagogia, game, technical e business conforme o trabalho.
4. Valide alterações com testes e atualize registros. Não invente status.
O novo produto não é uma extensão obrigatória do antigo servidor local. A branch de arquivo contém código e dados históricos; não redistribua dados pessoais.


**Para continuar em nova conversa:** leia [Plano de retomada e critérios de parada](07_RESUME_PLAN.md) e o handoff atual. O plano detalha as próximas unidades sem reiniciar as anteriores.

**Currículo A0–B2:** [Plano mestre e currículos completos de planejamento EN/ES](pedagogy/MASTER_CURRICULUM.md). Consultar antes de autorar novos mundos.

**Qualidade de aula e prontidão por nível:** [LESSON_QUALITY](pedagogy/LESSON_QUALITY.md) e [LEVEL_READINESS](pedagogy/LEVEL_READINESS.md). Obrigatório consultar antes de autorar ou revisar aulas.


### 2026-12-07 — integração GitHub e cobertura curricular
- GitHub: migração 20261207211140 aplicada, Edge Function github-exchange v2 ACTIVE; autorização de device flow, seleção privada de um único repositório, tokens criptografados e expiração curta, teste de leitura/escrita, publicação/revisão de missão e leitura/validação de resultado. **Bloqueado na configuração e autorização real do GitHub App**, teste externo de ida e volta pendente. [Ativação](https://github.com/guyoshi/Lexorune/blob/main/docs/technical/GITHUB_SETUP.md). Drive e MCP adiados. Sem API paga.
- Exportação de contexto JSON com evidências por modalidade, sem informações identificáveis; editor manual de frases do Lexo e importação IA revisada/deduplicada, sincronização existente. Testes automatizados não substituem teste browser/dispositivos.
- [Inventário curricular](https://github.com/guyoshi/Lexorune/blob/main/docs/pedagogy/PHASE_CONTENT_LEDGER.md): EN 134 fases/1.466 formas, ES 136/1.471; 15 mundos, 46 macrocompetências, checkpoints sem formas novas explícitas; tarefas de saída por 6 modalidades. Planejamento, não curso ativo nem prova B2; completar inventário de famílias/lemmas, conteúdo e avaliação humana. Não mudar gates da Ilha. C1/C2 preservados para depois.
- [Preparação mobile](https://github.com/guyoshi/Lexorune/blob/main/docs/technical/MOBILE_READINESS.md) e [análise do teardown](https://github.com/guyoshi/Lexorune/blob/main/docs/pedagogy/DUOLINGO_TEARDOWN_REVIEW.md): sem dependências nativas novas ou APK; propostas não implementadas.


07/12/2026 — Versão oficial 0.1.1 informada pelo criador, alinhada no package.json (antes 0.0.7), brand.ts, cabeçalho login/home e README (antes 0.0.1-dev). Política obrigatória em docs/releases/VERSION_POLICY.md: propor número e diferenças antes de alterar, aprovação explícita, nota individual e evidências; 1.0.0 primeiro comercial estável. Avaliação docs/releases/COMMERCIAL_READINESS.md: piloto da Ilha, 1/15 mundos; próxima sugestão 0.2.0 após validação real, não aplicada. Sem mudança curricular/DB, tag ou publicação. CI anterior ec530289 aprovado; CI da versão a conferir. Proposta de descoberta escondida por pistas ambientais após aprovação de fase, sem temporizador/penalidade e com ajuda acessível sob demanda, ainda não aprovada nem implementada. Logo oficial permanece até seleção do criador.


08/12/2026 — Criador pediu aplicação oral pós-prática, alta frequência, benchmarking e extras culturais. Implementadas 12 missões orais autorais nas quatro variantes, referência ocultada (inclusive áudio e dicas de pronúncia) até gravação ou opção explícita de ver exemplo; gravação local descartável, comparação própria, sem nota automática ou novo custo. Reuso do tempo ativo. Revisões, blocos e fluxo legado mostram feedback âmbar para pares ortográficos explicitamente curados; núcleo já usa nota ortográfica no servidor. Revisão/blocos preservam resultado de escrita não exata no histórico para reteste; classificação visual não é nova coluna persistida. Não generalizar retirada de acento, não aceitar si/sí, ano/año ou negação faltante. Ainda não há tolerância universal a qualquer variante/erro ou avaliação semântica aberta; futuras extensões precisam validação autoral e servidor. CI 690e1361 run 48041203288 concluído com sucesso. [HIGH_FREQUENCY_100.md](pedagogy/HIGH_FREQUENCY_100.md): 100 formas por idioma, fonte de diálogo, 30 EN/28 ES com ocorrência literal no núcleo, demais alvo editorial; não ensina todas ainda. [LEARNING_DISCOVERIES_AND_MEDIA.md](game/LEARNING_DISCOVERIES_AND_MEDIA.md): 2 espaços culturais reservados por mundo (30 escopo atual), biblioteca, vídeo licenciado, minigames e registro adulto propostos; nenhuma nova fase cultural, minigame, mídia ou palavrão implementado, exigem autoramento, direitos e aprovação específica. Versão 0.1.1 mantida, 0.2.0 recomendada após validar alpha. Teste real mic/navegador, deploy, conteúdo lexical e feedback persistido ainda pendentes.
