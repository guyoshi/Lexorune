# Matriz de requisitos — rastreabilidade
Status: índice histórico de requisitos e IDs, não fila de execução nem estado atual. Mantém textos e IDs anteriores, inclusive reutilizações/atualizações; referenciar ID e descrição quando ambíguo. Não criar IDs novos duplicados. Para estado, consultar [marcos](management/MILESTONES.md) e [estado atual](04_CURRENT_STATE.md); para regras, [Constituição](01_PROJECT_CHARTER.md) e [roteador](00_START_HERE.md).
| ID | Requisito | Estado registrado à época (histórico) | Etapa histórica |
|---|---|---|---|
| PED-001 | Blocos reutilizáveis e gramática contextual | aprovado | 5 |
| PED-002 | FSRS + recuperação ativa multimodal | FSRS-6 inicial, escrita/leitura/escuta; CI/E2E pendentes | 8 |
| PED-003 | Sinônimos progressivos | sugestões após retenção escrita; ensino próprio pendente | 8 |
| PED-004 | Fonética, pares mínimos e variantes | aprovado | 10 |
| PED-005 | Currículo universal A0–C2 com grafo | mapa e blueprint implementados; CI aprovado, revisão linguística pendente | 5 |
| PED-006 | Quatro habilidades e quatro eixos de Nation | aprovado | 5 |
| PED-007 | Histórias graduadas, diálogos, leitura/escuta extensiva, escrita aberta | aprovado | 10 |
| PED-008 | Escritas próprias e romanização decrescente | aprovado | 15 |
| PED-009 | Cultura, falsos cognatos e L3 | aprovado | 10 |
| PED-010 | Avaliação can-do, retenção e transferência | indicadores retenção inicial; transferência pendente | 8 |
| PED-011 | Missão de retorno, reforço, teste de avanço | retorno/reforço inicial; teste de avanço pendente | 8 |
| PED-012 | 15/30 min e emergência 5 min | revisão limitada + emergência; sessão completa pendente | 8 |
| PED-013 | Conteúdo essencial completo dentro do app | aprovado | 10 |
| GAME-001 | Capítulos/mundos/fases; caminhos paralelos | mapa da ilha inicial; caminhos paralelos pendentes | 9 |
| GAME-002 | Skins culturais, fases variáveis | arte inicial variante; conteúdo cultural pendente | 9 |
| GAME-003 | NPCs, tutorial orgânico, minichefe/boss | aprovado | 10 |
| GAME-004 | Surpresas, segredos, mistérios | aprovado | 11 |
| GAME-005 | Catálogo de minigames, aprovação individual | aprovado | 11 |
| GAME-006 | Moedas e colecionáveis sem bloquear ensino | aprovado | 11 |
| GAME-007 | Música original/licenciada | proposto | 11 |
| UX-001 | Continuar aventura/mapa/mochila | implementado; browser pendente | 9 |
| UX-002 | Onboarding por telas, opções e campo livre | implementado (CI aprovado, E2E pendente) | 4 |
| UX-003 | Configurações gerais e por aventura | parcial (tema/som/IA/perfil/aventura) | 4 |
| UX-004 | Minhas habilidades com revisão | protótipo por modalidade; CI/E2E pendentes | 8 |
| UX-005 | Feedback visual/sonoro conciso e acessível | aprovado | 6 |
| AI-001 | FLP versionado, prompts autossuficientes | dois tipos implementados; CI aprovado; E2E pendente | 7 |
| AI-002 | Importação segura, sem sobrescrita antiga | RPC SQL testada; E2E pendente | 7 |
| AI-003 | Checkpoints e retomada | parcial conversa, SQL testado | 7 |
| AI-004 | Personalização no onboarding e entre mundos | pack fase 3 restrito; integração/gate pendentes | 7 |
| AI-005 | Conversação voz externa, dúvida e avaliação | aprovado | 7 |
| DATA-001 | Aventuras independentes, auth/RLS | implementado; RLS SQL testado, E2E pendente | 4 |
| DATA-002 | Estatísticas internas e privacidade | aprovado | 13 |
| TECH-001 | PWA + Cloudflare + Supabase isolado | deploy/auth básico confirmado; PWA pendente | 3 |
| TECH-002 | TTS navegador com fallback e testes | implementado; CI aprovado, browser pendente | 6 |
| TECH-003 | ICS e prompt de lembrete GPT | aprovado | 12 |
| TECH-004 | Google OAuth e Web Push | proposto | 12 |
| TECH-005 | IA/avaliação fonética integrada futura | planejado | 15 |
| BIZ-001 | Freemium + plano pago | aprovado | 15 |
| BIZ-002 | Preço proposto e validação marca | proposto | 15 |
| DOC-001 | Constituição, visão, matriz, handoff, registros | implementado (documentos, revisão pendente) | 2 |
| UX-006 | Caminho principal único evidente e tarefas simples | implementado no dashboard inicial; browser pendente | 9 |
| PED-014 | Livros graduados com compreensão testada | aprovado | 10 |
| AI-006 | JSON temporário, fluxo guiado sem jargão | aprovado | 7 |
| TECH-006 | Scaffold, auth opcional, manifest, CI | build e testes iniciais aprovados; runtime parcial | 3 |
| DATA-003 | Administração separada, autorização servidor e troca segura de senha | planejado | 13 |
| UX-007 | Três alternativas de UI e aprovação antes de design definitivo | propostas apresentadas e direção híbrida aprovada pelo criador | 9 |
| PED-015 | Motor de prática inicial com modalidades e checkpoint | implementado; RLS SQL testado, CI aprovado, browser pendente | 6 |
| UX-008 | Interface PT/EN e expansão FR/IT/DE | inicial implementado; CI aprovado, browser pendente | 6 |
| DOC-002 | Pesquisa e fontes antes de cada etapa | aprovado | contínuo |
| UX-009 | Interface e explicações unificadas | implementado; CI aprovado; E2E pendente | 7 |
| UX-010 | Origem e residência por seleção de países; busca opcional | implementado; CI aprovado, browser pendente | 9 |
| UX-011 | Escolha explícita da interface/explicações após nome | implementado; CI aprovado, browser pendente | 9 |
| UX-012 | Sugestão de língua materna pelo país de origem, sem etapa obrigatória | implementado; CI aprovado, browser pendente | 9 |
| UX-013 | Identidade Terras de Rune híbrida e navegação responsiva | implementado; browser pendente | 9 |
| UX-014 | Idioma explícito no login e edição durante criação de aventura | implementado; CI aprovado, browser pendente | 9 |
| UX-015 | Cartões de alvo com autônimo, bandeira e região | implementado no código; CI/E2E pendentes | 9.1 |
| UX-016 | Confirmação e recuperação/redefinição visual de senha | implementado no código; CI, redirect e E2E pendentes | 9.1 |
| UX-017 | Navegação icon-first e cartões de fase interativos acessíveis | CI aprovado; browser pendente | 10.1 |
| PED-016 | Motor multi-fase e desbloqueio validado no servidor | núcleo de rotas por locale, pack mínimo, sessões/recibos e aplicação escrita testados SQL/CI; E2E, concorrência real e avaliação multimodal pendentes | 10.1 |
| AI-007 | World pack completo pré-mundo, inclusive Ilha; slots versionados | pack mínimo v2 com contexto+frase para toda rota, validação SQL/CI; geração ampla e slots futuros 10.5; E2E pendente | 10.1/10.5 |
| DATA-004 | Perfil de aprendizagem próprio, minimização e prévia; sem memória GPT | planejado | 10.5/13 |
| PED-017 | Diagnóstico adaptativo e nível automático por habilidade | planejado | 10.1/10.5 |
| PED-018 | Auditoria CEFR, missões por fase e volume flexível | planejado | 10/15 |
| QA-001 | Simulação integral, avaliação separada, ajuste e regressão | planejado | 16 |
| UX-018 | Dois mapas com caminhos e revelação progressiva; substituir grade | mapa inicial implementado, CI aprovado; browser, transição real e OR pendentes | 9/10.1 |
| UX-020 | Lexoland continental e arquipélago inicial, atlas com rotas, medalhões e câmera | implementado em branch; testes de dados/câmera locais; build/CI e browser pendentes | 9/10.1 |
| UX-021 | Mapa local continental da Vila, rota EN/ES, cenas de fase e biblioteca global | código visual, rota local e CI 283/283 aprovados; navegador/servidor pendentes; Vila não ativada | Mundo 2 |
| AI-008 | Memória conversacional opcional e compilação em conteúdo pedagógico por nível | planejado | 10.5 |
| AI-009 | Árvores de subperguntas pedagógicas e intercâmbio FLP por sessão completa | planejado, ADR-0010 | 10.5 |
| PED-019 | Fluência funcional A0–B2, núcleo lexical/gramatical obrigatório e observação em conversa | planejado, ADR-0011 | 10/15/16 |
| AI-010 | Rascunho dos 12 contextos da Ilha, prévia e importação | migração e SQL verificados; UI e build em CI aprovados; E2E pendente; não é pack de ensino | 10.1 |
| UX-019 | Companheiro recorrente, fala didática e narrativa pedagógica simples | nome e componente aprovados; retratos e oito poses fonte de corpo inteiro disponíveis; seleção contextual/sazonal e E2E pendentes | 10.2–11 |
| PED-020 | Quatro fases EN/ES em laboratório isolado; prática útil e apoio breve | quatro fases integradas à rota autenticada, testes SQL/CI quatro variantes; deploy/browser/áudio/revisão humana pendentes | 10.2 |
| PED-021 | Currículo, sequência, número de fases e chaves específicos de locale/versão | implementado e testado com 4 variantes e fase sintética extra ES-MX | 10.1/15 |
| PED-022 | Prática, aplicação escrita independente e retenção tardia separadas | SQL/CI aprovados; critérios provisórios, oral e E2E pendentes | 10.1/10.2 |
| PED-023 | Imersão adaptativa: comandos ensinados, pré-requisitos lexicais/gramaticais e apoio sob demanda | aprovado, planejado ADR-0013 | 10.3–10.5/16 |
| PED-024 | Núcleo autoral por língua, overlays regionais, preferência de voz e alternativas legítimas | aprovado; base compartilhada e projeções locale existem; gerador/overrides e fallback de voz explícito pendentes | 10.3–10.5 |
| PED-025 | Cultura plural verificada integrada aos mundos existentes e objetivos úteis | aprovado, planejado | 10.3–15 |
| AI-011 | MCP autenticado como transporte preferencial de pack/sessão; sincronização, status, fallback JSON | aprovado, especificado; endpoint, OAuth, publicação e teste real pendentes | 10.5a/b |
| PED-026 | Fases 5–8 núcleo EN/ES e overlays regionais, avaliação e retenção | integração SQL/CI verificada, browser e revisão humana pendentes | 10.3 |
| AI-012 | Transporte independente de fornecedor; MCP piloto sem custos novos, voz ida/volta e IA interna futura | decisão ADR-0014, especificação, implementação e teste reais pendentes | 10.5/15 |
| AI-013 | Escolher armazenamento privado próprio (Drive/GitHub) ou MCP/manual; adaptadores com escopo mínimo, consentimento e teste ida/volta | especificado, não implementado; teste de elegibilidade Free/Pro pendente | 10.5 |
| PED-027 | Fases 9–12, leitura graduada e Guardião escrito cumulativo, reforço/retensão | SQL/CI verificados nas 4 variantes; E2E, oral e validação humana pendentes | 10.4 |
| AI-014 | Quatro opções de integração configuráveis para piloto comparativo (manual, MCP, Drive, GitHub) | autorizado, implementação e elegibilidade pendentes | 10.5a |
| AI-014 (atualização) | Quatro opções de transporte | preferências e fluxo manual implementados/CI e SQL; Drive conector testado; MCP/Drive/GitHub no app pendentes | 10.5a |
| PED-028 | Plano diário, comandos e ajuda condicional, interesses opcionais, relatórios pós-prática | base implementada e testada; imersão ampla e personalização futura pendentes | 10.5b |
| UX-015 | Salvar configurações sem metadados imutáveis e primeira missão IA autossuficiente | código/SQL/CI aprovados; deploy e reteste E2E pendentes | piloto 10.5 |
| AUDIO-001 | Biblioteca fixa Fish Audio, catálogo por locale, orçamento, admin e reprodução cacheada | código/CI, SQL e Edge deploy verificados; chave/vozes/aprovação e teste real pendentes | piloto |
| UX-016 | Prática concluída leva ao desafio; fase aprovada retorna ao mapa | código e CI verificados; navegador pendente | piloto |
| PED-029 | Distribuição de fases A0–B2 EN/ES e auditoria por famílias | 134/136 fases propostas; autoria, validação granular e humana pendentes | 15 |
| PED-030 | Dificuldade por expressão/modalidade, aula adaptativa e feedback de acerto/nota/erro | plano LESSON_QUALITY; implementação e piloto pendentes | 10/15/16 |
| PED-031 | Orçamento léxico e prontidão gramatical/funcional por nível | plano LEVEL_READINESS, 270 fases e 40 grupos EN/ES; inventário e evidência pendentes | 15/16 |
| PED-030 (atualização) | Adaptação de prática e feedback três estados | piloto por diagnóstico implementado nas dez fases ordinárias, feedback em 12; SQL/CI verificados; browser, dificuldade granular, revisão específica e oralidade pendentes | 10/15/16 |
[Original integral](https://github.com/guyoshi/Lexorune/blob/d48e76dd50d2dc99c7f1d374a215f50303db2c23/docs/03_REQUIREMENTS_MATRIX.md) · [Histórico](history/DEVELOPMENT_RECORDS_2026-12-09.md).
