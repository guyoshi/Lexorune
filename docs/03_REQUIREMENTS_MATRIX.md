# Matriz de requisitos — rastreabilidade
Status: índice histórico de requisitos e IDs, não fila de execução nem estado atual. Mantém requisitos e IDs anteriores, inclusive reutilizações/atualizações; referenciar ID e descrição quando ambíguo. Estados antigos foram retirados da tabela ativa; histórico de execução permanece no Git e relatórios de mudanças. Não criar IDs novos duplicados. Para estado, consultar [marcos](management/MILESTONES.md) e [estado atual](04_CURRENT_STATE.md); para regras, [Constituição](01_PROJECT_CHARTER.md) e [roteador](00_START_HERE.md).
| ID | Requisito | Etapa histórica |
|---|---|---|
| PED-001 | Blocos reutilizáveis e gramática contextual | 5 |
| PED-002 | FSRS + recuperação ativa multimodal | 8 |
| PED-003 | Sinônimos progressivos | 8 |
| PED-004 | Fonética, pares mínimos e variantes | 10 |
| PED-005 | Currículo universal A0–C2 com grafo | 5 |
| PED-006 | Quatro habilidades e quatro eixos de Nation | 5 |
| PED-007 | Histórias graduadas, diálogos, leitura/escuta extensiva, escrita aberta | 10 |
| PED-008 | Escritas próprias e romanização decrescente | 15 |
| PED-009 | Cultura, falsos cognatos e L3 | 10 |
| PED-010 | Avaliação can-do, retenção e transferência | 8 |
| PED-011 | Missão de retorno, reforço, teste de avanço | 8 |
| PED-012 | 15/30 min e emergência 5 min | 8 |
| PED-013 | Conteúdo essencial completo dentro do app | 10 |
| GAME-001 | Capítulos/mundos/fases; caminhos paralelos | 9 |
| GAME-002 | Skins culturais, fases variáveis | 9 |
| GAME-003 | NPCs, tutorial orgânico, minichefe/boss | 10 |
| GAME-004 | Surpresas, segredos, mistérios | 11 |
| GAME-005 | Catálogo de minigames, aprovação individual | 11 |
| GAME-006 | Moedas e colecionáveis sem bloquear ensino | 11 |
| GAME-007 | Música original/licenciada | 11 |
| UX-001 | Continuar aventura/mapa/mochila | 9 |
| UX-002 | Onboarding por telas, opções e campo livre | 4 |
| UX-003 | Configurações gerais e por aventura | 4 |
| UX-004 | Minhas habilidades com revisão | 8 |
| UX-005 | Feedback visual/sonoro conciso e acessível | 6 |
| AI-001 | FLP versionado, prompts autossuficientes | 7 |
| AI-002 | Importação segura, sem sobrescrita antiga | 7 |
| AI-003 | Checkpoints e retomada | 7 |
| AI-004 | Personalização no onboarding e entre mundos | 7 |
| AI-005 | Conversação voz externa, dúvida e avaliação | 7 |
| DATA-001 | Aventuras independentes, auth/RLS | 4 |
| DATA-002 | Estatísticas internas e privacidade | 13 |
| TECH-001 | PWA + Cloudflare + Supabase isolado | 3 |
| TECH-002 | TTS navegador com fallback e testes | 6 |
| TECH-003 | ICS e prompt de lembrete GPT | 12 |
| TECH-004 | Google OAuth e Web Push | 12 |
| TECH-005 | IA/avaliação fonética integrada futura | 15 |
| BIZ-001 | Freemium + plano pago | 15 |
| BIZ-002 | Preço proposto e validação marca | 15 |
| DOC-001 | Constituição, visão, matriz, handoff, registros | 2 |
| UX-006 | Caminho principal único evidente e tarefas simples | 9 |
| PED-014 | Livros graduados com compreensão testada | 10 |
| AI-006 | JSON temporário, fluxo guiado sem jargão | 7 |
| TECH-006 | Scaffold, auth opcional, manifest, CI | 3 |
| DATA-003 | Administração separada, autorização servidor e troca segura de senha | 13 |
| UX-007 | Três alternativas de UI e aprovação antes de design definitivo | 9 |
| PED-015 | Motor de prática inicial com modalidades e checkpoint | 6 |
| UX-008 | Interface PT/EN e expansão FR/IT/DE | 6 |
| DOC-002 | Pesquisa e fontes antes de cada etapa | contínuo |
| UX-009 | Interface e explicações unificadas | 7 |
| UX-010 | Origem e residência por seleção de países; busca opcional | 9 |
| UX-011 | Escolha explícita da interface/explicações após nome | 9 |
| UX-012 | Sugestão de língua materna pelo país de origem, sem etapa obrigatória | 9 |
| UX-013 | Identidade Terras de Rune híbrida e navegação responsiva | 9 |
| UX-014 | Idioma explícito no login e edição durante criação de aventura | 9 |
| UX-015 | Cartões de alvo com autônimo, bandeira e região | 9.1 |
| UX-016 | Confirmação e recuperação/redefinição visual de senha | 9.1 |
| UX-017 | Navegação icon-first e cartões de fase interativos acessíveis | 10.1 |
| PED-016 | Motor multi-fase e desbloqueio validado no servidor | 10.1 |
| AI-007 | World pack completo pré-mundo, inclusive Ilha; slots versionados | 10.1/10.5 |
| DATA-004 | Perfil de aprendizagem próprio, minimização e prévia; sem memória GPT | 10.5/13 |
| PED-017 | Diagnóstico adaptativo e nível automático por habilidade | 10.1/10.5 |
| PED-018 | Auditoria CEFR, missões por fase e volume flexível | 10/15 |
| QA-001 | Simulação integral, avaliação separada, ajuste e regressão | 16 |
| UX-018 | Dois mapas com caminhos e revelação progressiva; substituir grade | 9/10.1 |
| UX-020 | Lexoland continental e arquipélago inicial, atlas com rotas, medalhões e câmera | 9/10.1 |
| UX-021 | Mapa local continental da Vila, rota EN/ES, cenas de fase e biblioteca global | Mundo 2 |
| AI-008 | Memória conversacional opcional e compilação em conteúdo pedagógico por nível | 10.5 |
| AI-009 | Árvores de subperguntas pedagógicas e intercâmbio FLP por sessão completa | 10.5 |
| PED-019 | Fluência funcional A0–B2, núcleo lexical/gramatical obrigatório e observação em conversa | 10/15/16 |
| AI-010 | Rascunho dos 12 contextos da Ilha, prévia e importação | 10.1 |
| UX-019 | Companheiro recorrente, fala didática e narrativa pedagógica simples | 10.2–11 |
| PED-020 | Quatro fases EN/ES em laboratório isolado; prática útil e apoio breve | 10.2 |
| PED-021 | Currículo, sequência, número de fases e chaves específicos de locale/versão | 10.1/15 |
| PED-022 | Prática, aplicação escrita independente e retenção tardia separadas | 10.1/10.2 |
| PED-023 | Imersão adaptativa: comandos ensinados, pré-requisitos lexicais/gramaticais e apoio sob demanda | 10.3–10.5/16 |
| PED-024 | Núcleo autoral por língua, overlays regionais, preferência de voz e alternativas legítimas | 10.3–10.5 |
| PED-025 | Cultura plural verificada integrada aos mundos existentes e objetivos úteis | 10.3–15 |
| AI-011 | MCP autenticado como transporte preferencial de pack/sessão; sincronização, status, fallback JSON | 10.5a/b |
| PED-026 | Fases 5–8 núcleo EN/ES e overlays regionais, avaliação e retenção | 10.3 |
| AI-012 | Transporte independente de fornecedor; MCP piloto sem custos novos, voz ida/volta e IA interna futura | 10.5/15 |
| AI-013 | Escolher armazenamento privado próprio (Drive/GitHub) ou MCP/manual; adaptadores com escopo mínimo, consentimento e teste ida/volta | 10.5 |
| PED-027 | Fases 9–12, leitura graduada e Guardião escrito cumulativo, reforço/retensão | 10.4 |
| AI-014 | Quatro opções de integração configuráveis para piloto comparativo (manual, MCP, Drive, GitHub) | 10.5a |
| AI-014 (atualização) | Quatro opções de transporte | 10.5a |
| PED-028 | Plano diário, comandos e ajuda condicional, interesses opcionais, relatórios pós-prática | 10.5b |
| UX-015 | Salvar configurações sem metadados imutáveis e primeira missão IA autossuficiente | piloto 10.5 |
| AUDIO-001 | Biblioteca fixa Fish Audio, catálogo por locale, orçamento, admin e reprodução cacheada | piloto |
| UX-016 | Prática concluída leva ao desafio; fase aprovada retorna ao mapa | piloto |
| PED-029 | Distribuição de fases A0–B2 EN/ES e auditoria por famílias | 15 |
| PED-030 | Dificuldade por expressão/modalidade, aula adaptativa e feedback de acerto/nota/erro | 10/15/16 |
| PED-031 | Orçamento léxico e prontidão gramatical/funcional por nível | 15/16 |
| PED-030 (atualização) | Adaptação de prática e feedback três estados | 10/15/16 |
[Original integral](https://github.com/guyoshi/Lexorune/blob/d48e76dd50d2dc99c7f1d374a215f50303db2c23/docs/03_REQUIREMENTS_MATRIX.md) · [Histórico](history/DEVELOPMENT_RECORDS_2026-12-09.md).
