# Estado atual do Lexorune
Status: síntese de trabalho, 09/12/2026, base 30e3519. Versão oficial 0.2.0; CI da correção curricular [48337654734](https://github.com/guyoshi/Lexorune/actions/runs/48337654734) aprovado. Não implica deploy, validação humana ou CI de commit concorrente. Consulte [marcos](management/MILESTONES.md) para gates.
| Área | Estado registrado | Referência e pendência |
|---|---|---|
| Governança | Roteador, contratos, ideias, versões e teste CI; consolidação central em andamento | G03-1: documentação, fontes PNG e arte pública dos cinco mundos reorganizadas; vistas curriculares geradas e núcleo compartilhado; bancos autorais separados; JSONs editoriais consolidados; simulação documental realizada, CI final aprovado; verificação HTTP real pendente |
| Currículo | EN/ES quatro variantes; interface PT/EN; 15 mundos até B2 planejados, 134 EN/136 ES fases propostas | [Currículo](pedagogy/MASTER_CURRICULUM.md), autorar e validar |
| Ilha | 12 fases centrais e descobertas opcionais; quatro rotas SQL, 172 combinações, prática escrita/retida, aplicação oral local, catálogo e revisão | [Contrato](pedagogy/LESSON_AUTHORING_CONTRACT.md): [triagem por ID](pedagogy/ISLAND_CORE_AUDIT.md) das 203 unidades por língua realizada, integrar essenciais e validar antes de expandir/liberar; [validação](pedagogy/ISLAND_VALIDATION_2026-12-08.md) não comprova domínio |
| Vila | 9 fases EN/10 ES em preparação; seed/rotas desativados e RLS oculta mundo; biblioteca em prévia, catálogo vazio | [Vila](game/VILLAGE_CURRICULUM_PROGRESS.md), [biblioteca](game/LIBRARY_EDITORIAL_DESIGN.md): oralidade, criação, revisão, cobertura, E2E e gate; livros só conforme novo pedido |
| Floresta/Cidade/Deserto | Mapas e prévias no Studio, 9/9/8 fases planejadas por língua; não aulas disponíveis | [3/4](game/FOREST_CITY_MAP_PREVIEW.md), [5](game/DESERT_MAP_ART.md) |
| Espaços opcionais | Biblioteca, Cinema e Salão de Jogos com acervo progressivo vazio e três fundos WebP integrados; sem livros, filmes, jogos ou sons finais | [Experiência](game/OPTIONAL_ROOM_EXPERIENCE.md); conferir CI/navegador e recursos futuros; gates inalterados |
| UX/PWA | Jornada diária, mapas, temas, home simples, perfil e onboarding, chegada cinematográfica | [jornada](game/GUIDED_DAILY_JOURNEY.md), [design](game/DESIGN_SYSTEM.md), [mobile](technical/MOBILE_READINESS.md); E2E, dispositivos e sync |
| Lexo | Catálogo/rotação/imersão incremental; curadoria 37 gerais e 8 por interesse registrada no histórico; diálogo e perguntas pessoais atualizados no commit d48e76d | [progressão](pedagogy/LEXO_LANGUAGE_PROGRESSION.md), [chat/memória](technical/LEXO_CHAT_AND_MEMORY.md); revisão linguística, expansão e teste real |
| Áudio/pronúncia | TTS/fallback, Fish fixo; Pronunciada local experimental sem nota/gate, testes físicos parciais | [Pronunciada](technical/PRONUNCIADA_PILOT.md), [Fish](technical/FISH_AUDIO.md), [som](game/SOUND_SYSTEM.md); validar licença, custo e dispositivos |
| IA | Personalização de mundo automática, Groq owner-only e fallback local; chat livre Studio, ledger por finalidade/custo e histórico mensal Groq/Fish, v6 edge; demais superfícies e voz pendentes | [piloto](technical/NATIVE_AI_PILOT.md), [gate pré-1.0](releases/COMMERCIAL_READINESS.md); chamada real, deploy web e auditoria comercial ainda a verificar |
| Memória | Consentimento opcional, pessoal global por conta/pedagógica por aventura, perguntas naturais e diálogo localizado; migração 20261209124914 registrada | [consentimento](game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md); extração automática não implementada, revisão RGPD/E2E |
| Studio | Autorização UUID server-side, métricas/diagnóstico, catálogo e laboratórios isolados | [Studio](technical/STUDIO_IMPLEMENTATION.md), [IA e Lexo](technical/STUDIO_AI_AND_LEXO.md); teste real |
| Desempenho | Isolamento de administração comprovado por build comparável (JS inicial gzip -8,7%); redução de sync duplicado e renderizações sem mudança implementada | [Auditoria](technical/PERFORMANCE_AUDIT.md); CI desta etapa, tráfego e aparelho pendentes |
| Segurança/operação | Supabase dedicado, migrações e regressões, GitHub main e CI | [pendências](KNOWN_ISSUES.md), [segurança](technical/SECURITY.md); conferir realidade antes de declarar |
Próxima unidade em [handoff](06_HANDOFF.md). Evidência antiga: [histórico](history/DEVELOPMENT_RECORDS_2026-12-09.md), [original integral](https://github.com/guyoshi/Lexorune/blob/d48e76dd50d2dc99c7f1d374a215f50303db2c23/docs/04_CURRENT_STATE.md).


09/12/2026 — Entrada aprovada: boas-vindas mobile/desktop com arte oficial, Começar agora / Já tenho uma conta, escolha de idioma antes do cadastro (seed validada para perfil; não libera variantes nem altera conta existente), versão em Configurações > Conta, seletor PT/EN compacto. Sessão: preservado storage SDK e renovação; INITIAL_SESSION nula faz getSession fora do callback, erros temporários ou sessão anterior ausente oferecem retry e retorno ao login explícito, online permite retry, marcador não secreto sem tokens, recuperação de senha e gate Studio mantidos. Google OAuth preparado e botão somente se settings públicos do projeto confirmarem provider ativo; credenciais Google/redirect allowlist e retorno real PWA não comprovados. Não alterado Supabase Auth config. Causa exata da perda no desktop não reproduzida; CI e navegador ainda a conferir. Versão 0.2.0 mantida. Sem alegar deploy.

09/12/2026 — [Espaços opcionais](game/OPTIONAL_ROOM_EXPERIENCE.md): estrutura de Biblioteca, Cinema e Salão, leitores/player e transições; catálogo vazio, Fish preparado no código sem novo deploy ou gasto. Biblioteca condicionada ao gate Vila; demais prévias Studio. CI 358/358 e smoke público aprovados; artes, sons, conteúdo, fixture browser final e teste físico pendentes.

09/12/2026 — [Entrega consolidada de Cumprimentos](pedagogy/ISLAND_CORE_AUDIT.md#integração-08--entrega-consolidada-do-motor-e-percurso-jogável-09122026): nova jornada completa no Studio e cliente do aluno conectado sob flag desativada. Foundation, SQL, Auth/HTTP local, concorrência e browser desktop/mobile sintético aprovados. Pacote de instalação revisável, sem alteração de produção. Restam validação física, ativação controlada e extensão curricular às demais fases. Versão 0.2.0 mantida.

09/12/2026 — Seleção nativa de falas diárias e estilo de perguntas naturais implementada para proprietário, fallback local e consentimento preservados. Nova migração 20261209213730 e edge v7 ACTIVE. Extração automática de memória e dúvidas em aula no backlog I-013/I-014. Validação real de provedor e publicação pendentes.

09/12/2026 — Respostas de voz no chat Studio implementadas sob demanda, cache privado separado e medição de bytes/modelo/cache; native-ai-pilot v8 ACTIVE JWT true, migração 20261209214710 aplicada. Nenhuma geração ou alteração de secrets; voz/chave/licença e chamada real pendentes, frontend/CI a verificar. Propostas de memória seletiva e dúvidas contextuais registradas, não implementadas. Ver [Fish](technical/FISH_AUDIO.md) e [chat](technical/LEXO_CHAT_AND_MEMORY.md).

09/12/2026 — WhatsLexo aprovado e rota owner-only implementada no código; contexto curricular mínimo, filtros locais iniciais, memória limitada a categoria de interesse vazia, consentimento. Não é moderação completa, memória livre, voz real nem liberação pública. Ver [chat](technical/LEXO_CHAT_AND_MEMORY.md). CI e implantação a confirmar.

09/12/2026 — Tutor v11: moderação independente, memória seletiva nos quatro campos e detalhe, dúvidas legadas, feedback oral/frases, transcrição Groq com ledger, ocultação do intercâmbio externo normal. Backend implantado JWT true, migração 20261209220733 verificada. Voz real WhatsLexo aguardando secrets/voz/licença/expurgo; nenhum fornecedor chamado, CI/publicação/validação humana pendentes. [Contrato](technical/LEXO_CHAT_AND_MEMORY.md).

10/12/2026 — Lexovila I-063–I-066: [Etapa 1](game/NPC_CATALOG.md) concluída documentalmente (elenco v1, nomes localizados, relações, regras de descoberta permanente, primeira visita, [cânone Lexo](game/COMPANION_PROPOSAL.md) e roteiro numerado). Nenhuma nova função, áudio, arte, migração, release ou gate curricular implementado por esta entrega. Próxima etapa da frente em [handoff](06_HANDOFF.md); 0.2.0 preservada.

10/12/2026 — Complemento Etapa 1 Lexovila: [cânone familiar e linguístico](game/COMPANION_PROPOSAL.md), [atlas editorial 195 países](game/LEXO_TRAVEL_ATLAS.md) e [preferências ficcionais influenciáveis](game/NPC_CATALOG.md). Conteúdo cultural em revisão, sem ativação, sem alteração de versão 0.2.0. Próxima unidade desta frente: Etapa 2.

10/12/2026 — [Etapa 2 Guardiões](game/GUARDIAN_IMPLEMENTATION.md): motor comum, objetivo de chegada da Ilha, feedback/revisão direcionados no código e duas formas de prova escrita no Studio; resgate em staging desativado. Validação/ativação pendentes, sem mudança de gate, DB real ou versão.

10/12/2026 — [Etapa 3 parcial](technical/PERSONALISATION_STAGE_3.md): cânone seletivo, atlas draft indexado, WhatsLexo textual por retrato, edição manual e catálogo Studio, planejamento de orçamento/cache. Sem alteração de produção, versão ou gates. 481/484 testes (falhas de mídia), build aprovado; validações e integração restantes no relatório.

10/12/2026 — [Etapa 4 inicial](game/NPC_DIALOGUE_IMPLEMENTATION.md), catálogo e motor NPC em Studio, 105 campos, seleção/descobertas locais e escolhas, sem Lexovila ativa. CTA revisão Guardião, nomes e regra de custo interno corrigidos. Opus 58 arquivos na main. 0.2.0; validações e persistência pendentes.

10/12/2026 — [Etapa 5 inicial](game/LEXOVILA_RUNTIME.md): Lexovila funcional em prévia Studio, reutilizando arte Work; diálogo e álbum sintéticos, câmera, caminhada, gate fechado. 503/503, build e isolamento aprovados, browser específico e música/persistência/entrada real pendentes. 0.2.0.

10/12/2026 — [Etapa 6 parcial](game/LEXOVILA_EXPANSION.md): segundo residente e encontros opcionais, dia/noite, slots e falas por progressão na prévia Studio. Work preservado, nenhuma ativação real, versão 0.2.0; próxima 7.

10/12/2026 — [Etapa 7 parcial](game/LEXOVILA_VALIDATION.md): roteiro percorrido, 514/514, testes SQL descartáveis Guardião/NPC e replay, preview visual 15 habitantes; integração real e gates incompletos. Versão 0.2.0. Próxima unidade G03-2 Ilha, não nova etapa numerada Lexovila.

15/12/2026 — Aprendizagem viva (I-089) aprovada como diretriz e registrada na [Constituição](01_PROJECT_CHARTER.md); [benchmark competitivo atualizado](business/COMPETITIVE_ANALYSIS.md). Sem implementação ou gate novo; P03-01 permanece próxima unidade global.

15/12/2026 — [Plano de aprendizagem viva](management/LIVING_LEARNING_PLAN.md) registra decisões e propostas I-090–097 e refinamentos de memória/NPC/oralidade; cronograma e contratos referenciam o plano. Implementação e validação pendentes, P03-01 inalterada.

15/12/2026 — [Plano de aprendizagem viva](management/LIVING_LEARNING_PLAN.md) registra decisões e propostas I-090–097 e refinamentos de memória/NPC/oralidade; cronograma e contratos referenciam o plano. Implementação e validação pendentes, P03-01 inalterada.
