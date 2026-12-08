# Matriz de requisitos
Estados: aprovado (não implementado), proposto, planejado, em desenvolvimento, implementado, testado, lançado, adiado, descartado. Toda alteração exige evidência/commit/teste. O arquivo antigo não conta como entrega. Estados refletem evidências registradas.
| ID | Requisito | Estado | Etapa |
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

## Escolha de armazenamento pelo aluno — complemento aprovado à ADR-0014
O aluno pode escolher onde manter os arquivos de intercâmbio IA: repositório GitHub privado dedicado de sua propriedade, pasta/arquivos Google Drive privados de sua propriedade, MCP direto sem intermediário ou modo manual. Não exigir conta externa nem tornar preferência imutável. Na 10.5 implementar primeiro contrato comum e provar leitura/escrita ida e volta no piloto interno com dados sintéticos; disponibilizar cada opção ao público somente se compatível com conta/plano, privacidade, simplicidade e nenhum custo obrigatório. A escolha de armazenamento é distinta da escolha de IA. Supabase segue autoridade para currículo, evidências, validação e progresso. Não usar repo do código nem repo compartilhado entre alunos.

| AI-013 | Escolher armazenamento privado próprio (Drive/GitHub) ou MCP/manual; adaptadores com escopo mínimo, consentimento e teste ida/volta | especificado, não implementado; teste de elegibilidade Free/Pro pendente | 10.5 |

| PED-027 | Fases 9–12, leitura graduada e Guardião escrito cumulativo, reforço/retensão | SQL/CI verificados nas 4 variantes; E2E, oral e validação humana pendentes | 10.4 |
| AI-014 | Quatro opções de integração configuráveis para piloto comparativo (manual, MCP, Drive, GitHub) | autorizado, implementação e elegibilidade pendentes | 10.5a |

| AI-014 (atualização) | Quatro opções de transporte | preferências e fluxo manual implementados/CI e SQL; Drive conector testado; MCP/Drive/GitHub no app pendentes | 10.5a |
| PED-028 | Plano diário, comandos e ajuda condicional, interesses opcionais, relatórios pós-prática | base implementada e testada; imersão ampla e personalização futura pendentes | 10.5b |
| UX-015 | Salvar configurações sem metadados imutáveis e primeira missão IA autossuficiente | código/SQL/CI aprovados; deploy e reteste E2E pendentes | piloto 10.5 |

### Piloto: continuidade de fase e biblioteca Fish Audio (2026-12-05)
Relato: após a primeira aula, aparentemente a mesma aula reabria. Causa de UX encontrada: prática completa não equivale a aprovação; o CTA Continuar voltava ao menu e Praticar permanecia destaque. Agora conclusão da prática abre desafio de aplicação escrito diretamente, aprovação retorna ao mapa atualizado, falha oferece reforço e tentativa explícita, repetição da prática é opcional. Plano diário identifica prática já concluída por runs da aventura/locale/versão e mostra desafio. Sem alterar critérios de aprovação ou progresso. CI 47584915593: 72/72. Reteste autenticado e deploy do frontend pendentes.
Áudio: migração 20261205234716 aplicada: bucket privado lexorune-course-audio, leitura autenticada apenas namespace fixo, ledger sem acesso learner, reserva serializada de bytes e deduplicação. Função course-audio versão 1 ACTIVE verify_jwt=true no Supabase, autentica usuário e ID de administrador configurado no servidor; código e dependências em ebc9dc5b4335c85103f63a8f6de0e54143e6b263. Geração desligada por padrão, exige chave, modelo, 4 IDs de voz, limite de bytes, aprovação hash do catálogo e confirmação explícita. Catálogo derivado do código: 288 arquivos únicos nas 4 variantes, 4664 bytes de texto total (inclui frases, instruções e leituras, não todo currículo futuro). Player busca MP3 salvo antes de TTS local, fallback, sem chamada paga pelo estudante. Admin pode selecionar variante ou uma frase, conferir MP3 salvo via URL assinada curta, gerar apenas faltantes, ver modelo/previsão conservadora de custo e parar após arquivo atual. Mudança de modelo/voz não refaz arquivos anteriores; UI sinaliza diferença, substituição versionada manual ainda pendente. Não gerar lotes enquanto currículo não aprovado.
Revisão do Editor de Livros (guyoshi/dimensoesinfinitas, Editor de Livros/ESCOLHER_GERADOR_DE_AUDIO.md e Narrador/fishaudio_bridge.py): chave somente no serviço local, seleção IDs de voz, cache SHA-256 por modelo/idioma/voz/texto/velocidade/sample rate, orçamento e log por bytes UTF-8, teste individual, correção de pronúncias sem modificar manuscrito, normalização de volume. Reaproveitados conceitos de controle de custo, cache, seleção e prévia; Lexorune preserva asset estável por texto+locale e modelo/voz no ledger para não gerar de novo automaticamente. Não importar chaves, vozes ou dados do Editor; nenhum arquivo do Editor alterado. Dicionário de pronúncia revisado por idioma, voz/modelo/revisão para substituição explícita, comparação de vozes, normalização e áudio dinâmico de material personalizado ficam pendentes. Não copiar tags dramáticas ou retries automáticos que podem consumir créditos novamente. Setup em docs/technical/FISH_AUDIO.md.
CI final 47585012730: 73/73, build e npm audit --omit=dev zero vulnerabilidades reportadas. SQL rollback verificou reserva, replay, orçamento e privilégio negado ao estudante; bucket privado. Readback: 0 reservas, 0 arquivos. Nenhuma geração API acionada, nenhuma chave configurada por esta operação, nenhum crédito consumido. Advisor INFO ledger sem policy intencional (service-only), demais INFO anteriores, WARN senha vazada permanece. Deploy da função confirmado, execução autenticada com chave Fish, áudio real, painel administrativo no browser e Cloudflare não confirmados. 10.5 continua parcial; conclusão de integrações externas e personalização ampla pendente.

| AUDIO-001 | Biblioteca fixa Fish Audio, catálogo por locale, orçamento, admin e reprodução cacheada | código/CI, SQL e Edge deploy verificados; chave/vozes/aprovação e teste real pendentes | piloto |
| UX-016 | Prática concluída leva ao desafio; fase aprovada retorna ao mapa | código e CI verificados; navegador pendente | piloto |

| PED-029 | Distribuição de fases A0–B2 EN/ES e auditoria por famílias | 134/136 fases propostas; autoria, validação granular e humana pendentes | 15 |

| PED-030 | Dificuldade por expressão/modalidade, aula adaptativa e feedback de acerto/nota/erro | plano LESSON_QUALITY; implementação e piloto pendentes | 10/15/16 |
| PED-031 | Orçamento léxico e prontidão gramatical/funcional por nível | plano LEVEL_READINESS, 270 fases e 40 grupos EN/ES; inventário e evidência pendentes | 15/16 |

| PED-030 (atualização) | Adaptação de prática e feedback três estados | piloto por diagnóstico implementado nas dez fases ordinárias, feedback em 12; SQL/CI verificados; browser, dificuldade granular, revisão específica e oralidade pendentes | 10/15/16 |

| PED-REVIEW-SESSION | Revisão inicial adaptativa por expressão/modalidade, orçamento 5/15/30, fechamento com evidência | incremento em branch; CI e SQL sintético aprovados; deploy/E2E e integração Mochila pendentes | 10.5 |


06/12/2026 — Correção solicitada pelo criador: separar Integração com IA de Memória de aprendizagem; perguntar opcionalmente ao fim de uma prática (transição antes de avançar), sem interromper exercício ou bloquear progresso. Primeira pergunta após 2 fases praticadas, subpergunta depois de 3 e em outro run, como hipótese inicial calibrável; não repetir pergunta pulada, consentimento explícito, editar/apagar/desativar em Configurações > Memória. GitHub: indicar/remover referência de repo dedicado, link para criar privado; endereço salvo não prova propriedade, privacidade ou autorização. GitHub App dedicado, autorização real e read/write continuam pendentes; não usar token do aluno nem repo do código. Sem custos. Branch em teste; não alegar publicação antes de verificar.


06/12/2026 — Revisão unificada: Mochila e aquecimento consultam o mesmo histórico, catálogo, FSRS e fila; revisão manual por expressão. Cartões legados hello/morning/goodbye são sementes não destrutivas (goodbye→bye, reading→recognition), com estado FSRS original e eventos posteriores; áudio antigo não é transferido para variante desconhecida, dados originais preservados. Recuperação oral opcional com reconhecimento de fala do navegador, mediante ação explícita; correspondência lexical positiva ou 'não lembro', transcrição divergente/ausente não pontua; nunca nota fonética ou prova de fluência; áudio/transcrição não armazenados pelo Lexorune, navegador pode processar externamente. Calibração individual usa percentil 75 das últimas 30 tentativas válidas por modalidade, mínimo 5 amostras, exclui intervalos fora de 1–120s e aba oculta; tetos de tempo e itens mantidos. Sem ensaio humano real nesta etapa; medir abandono, tempo total, retenção e testar diferentes dispositivos/variantes com consentimento antes de alegar eficácia. Drive app ainda não autorizado; conector externo não equivale a conexão do Lexorune. CI, migração, navegador/deploy a verificar.


06/12/2026 — Correção solicitada: feedback adaptativo de acerto/erro/nota com superfícies e texto próprios para light/dark/auto, texto interno herda cor legível; teste de razão 4,5:1 (https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum). Mapa local contínuo horizontal em arquipélago original SVG: coordenadas semânticas fixas por fase, seleção independente de acesso, seta que se desloca e flutua, câmera acompanha, entrada animada, avanço recomendado após nova aprovação e retorno à fase ao repetir. Rota revelada reúne aprovadas/disponíveis e próximos nós plausíveis pelo grafo AND/OR; sem mostrar todo futuro, sem novas fases, sem liberar por animação. Arte provisória com ilhas de diferentes tamanhos, barcos, vilarejo, lagoa, montanhas, farol, ruínas e portal; escolha geográfica inicial do agente, sem alterar currículo. Reduced motion e lista alternativa. Sem migração, sem custo, OAuth Cloud adiado a pedido do criador. Testes estruturais de 4 variantes e contraste adicionados; browser e publicação a verificar.


07/12/2026 — Catálogo narrativo PT-BR/EN-GB das 12 fases do arquipélago integrado diretamente em main, conforme decisão explícita do criador (sem branches de trabalho/PRs novos; ver AGENTS.md). Nomes conferidos na arte vigente: fases 1–8 na ilha principal; 9–12 em quatro ilhas distintas. Preservados IDs, objetivos, acesso, coordenadas e todas as artes de fundo adicionadas posteriormente na main. Catálogo em docs/game/ISLAND_STAGE_NAMES.md. CI da base apresentava quatro falhas anteriores à alteração de nomes; não alterar testes pedagógicos fora do escopo. Conferir CI deste commit e publicação separadamente.


07/12/2026 — Criador aprovou jornada diária guiada, revisão unificada, retorno Lexo, metas flexíveis, pop-up de meta, celebração e previsão da próxima fase, animação de check/desbloqueio, interface mínima e objetivos comunicativos por nível (sem barra total). Ver `docs/game/GUIDED_DAILY_JOURNEY.md` para decisões, referências CEFR, critérios de % e sequência. Auditoria do PR histórico #1: não mesclar Python; aproveitar lacunas no motor atual. Primeiro incremento de código deriva episódios de erros e usa recorrência ativa como desempate de revisão FSRS, sem alterar datas/autorizações. Testes adicionados; CI a conferir. Separação de categorias, controlador diário, UI, animação e métricas verificadas ainda pendentes; não alegar conclusão nem publicação. Tudo diretamente em main.


07/12/2026 — Oito aperfeiçoamentos aprovados pelo criador, entregues incrementalmente em main. Ver `docs/pedagogy/ADAPTIVE_SYNC_PILOT.md` para decisões, implementação, evidências e limites. Sincronização diária por união de buckets UTC de 5s, revisão por CAS e deduplicação diária, claim único de celebração, Lexo com histórico/importações privados, gramática por formas explicitamente classificáveis, reforço limitado, 15 exercícios de blocos × 4 variantes, calendário ampliado, prática de pronúncia local com dicas e gravação temporária e calibração por tempo ativo. Avaliação fonética automática NÃO implementada: reconhecimento lexical/qualidade do sinal não substituem fonética. Calibração humana ainda NÃO validada: apenas 6 tentativas temporizadas existentes no momento da leitura agregada. Não inventar dados. Novos testes SQL sintéticos rollback passaram; 142/142 testes, build e audit de dependências aprovados no commit 0f2eddf (run 47859045084). Revalidar HEAD e deploy. Próximo: E2E autenticado em dois dispositivos e microfone, validação humana e auditoria curricular conjunta, manter lembrete existente. Não alterar Google Cloud, não contratar serviços, não mesclar PR histórico #1.


### 2026-12-07 — integração GitHub e cobertura curricular
- GitHub: migração 20261207211140 aplicada, Edge Function github-exchange v2 ACTIVE; autorização de device flow, seleção privada de um único repositório, tokens criptografados e expiração curta, teste de leitura/escrita, publicação/revisão de missão e leitura/validação de resultado. **Bloqueado na configuração e autorização real do GitHub App**, teste externo de ida e volta pendente. [Ativação](https://github.com/guyoshi/Lexorune/blob/main/docs/technical/GITHUB_SETUP.md). Drive e MCP adiados. Sem API paga.
- Exportação de contexto JSON com evidências por modalidade, sem informações identificáveis; editor manual de frases do Lexo e importação IA revisada/deduplicada, sincronização existente. Testes automatizados não substituem teste browser/dispositivos.
- [Inventário curricular](https://github.com/guyoshi/Lexorune/blob/main/docs/pedagogy/PHASE_CONTENT_LEDGER.md): EN 134 fases/1.466 formas, ES 136/1.471; 15 mundos, 46 macrocompetências, checkpoints sem formas novas explícitas; tarefas de saída por 6 modalidades. Planejamento, não curso ativo nem prova B2; completar inventário de famílias/lemmas, conteúdo e avaliação humana. Não mudar gates da Ilha. C1/C2 preservados para depois.
- [Preparação mobile](https://github.com/guyoshi/Lexorune/blob/main/docs/technical/MOBILE_READINESS.md) e [análise do teardown](https://github.com/guyoshi/Lexorune/blob/main/docs/pedagogy/DUOLINGO_TEARDOWN_REVIEW.md): sem dependências nativas novas ou APK; propostas não implementadas.


### 2026-12-07 — vocabulário cumulativo e reinício voluntário
- Exercícios de combinação só elegíveis quando todos os chunks requeridos têm evidência de descoberta ou acerto em prática ordinária na variante atual. O modelo deve conter somente formas canônicas desses chunks; exceções explícitas são nomes fictícios Leo/Eva e a adaptação de artigo espanhol el mapa, explicada antes da prática. Distratores rearranjam as mesmas palavras. Não confundir exposição com domínio; revisão de dificuldades continua prioritária. Banco atual: 15 modelos por variante, 60 no total. Aplicar a mesma regra ao autorar novas fases: ensinar primeiro vocabulário novo e função/forma, recombinar repertório crescente, explicar mudanças gramaticais e nunca exigir palavras desconhecidas em avaliação. Sem novos mundos, mudanças de IDs ou áudio pago.
- Configurações → Recomeçar do zero → Zerar todos os dados. Confirmação explícita digitada ZERAR (RESET em EN), aviso permanente e cancelamento. RPC autenticada e restrita ao próprio uid, confirmação validada no servidor; migração 20261207220131 aplicada. Apaga perfil, aventuras e dependências em cascata e conexões locais Drive/GitHub, mantém auth.users/login e conteúdo global. Limpa cache local da conta/aventuras e preferências do aparelho, recarrega para onboarding. Não apaga arquivos de terceiros, backups ou caches de outros aparelhos; revogação externa é separada. Nenhum dado real foi resetado. Regressão SQL com duas contas sintéticas e rollback passou: confirmação inválida não apaga, escopo/cascata, preservação da segunda conta e login, idempotência e bloqueio anon. Testes/build/audit do commit 8b7b5a4 no run 47929484080 com etapas aprovadas; publicação Cloudflare e teste de interface autenticada em navegador/aparelhos ainda não confirmados.


07/12/2026 — fechamento funcional inicial da Ilha EN/ES: [ISLAND_COMPLETION.md](pedagogy/ISLAND_COMPLETION.md). As 12 fases já tinham núcleo principal; ampliado de 15 para 43 combinações por variante (112 novas, 172 total), todas as fases com prática opcional, vocabulário cumulativo preservado. Preparação padrão sem IA pelo mesmo pack/gate autorizado; IA JSON opcional, GitHub/Drive aguardam configuração, MCP adiado. Lexo apenas falas oficiais e sugestões da IA, editor manual do jogador removido, importações antigas preservadas sem distinção de fonte. Migração 20261207221519 aplicada; regressão SQL rollback aprovou 48 fases em quatro rotas e 172 combinações; CI 154/154 build/audit no ac16275. Núcleo de piloto completo, não certificado Pre-A1: inventário lexical, fala, áudio e validação humana/navegador/deploy ainda pendentes. Não alterar progressão nem gerar áudio pago.


07/12/2026 — Refinamento visual de escuta e pronúncia solicitado pelo criador: na repetição, uma única barra responsiva com modelo (som/pausa), microfone/parar, ouvir própria voz e lixeira; dicas regionais em ! e orientação/privacidade em ?, mantendo PT/EN e nomes acessíveis. Na descoberta/escuta, controle compacto por ícone, mantendo alternativa de leitura e regras de evidência. Avisos reais de microfone/áudio e qualidade continuam visíveis. Gravação local temporária, sem serviço novo nem avaliação automática. Login já contém Lexo oficial responsivo (mapa desktop, retrato mobile); preservado. Escolha visual: rótulos curtos sob ícones para distinguir modelo e voz própria; testes estruturais adicionados, CI/browser/deploy ainda a verificar. Referências técnicas: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html e https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play .


07/12/2026 — Interface GitHub compacta: guia iniciante recolhível Como conectar?, avisos de segurança em !, ajuda de conexão em ?, status real curto, passos de instalar/autorizar/testar conforme estado, ícones acessíveis de atualizar/desconectar/gerenciar, PT/EN. Preservado protocolo privado, sem migração ou custo. App de piloto e segredos ainda não configurados: conectores não oferecem essas ações administrativas; atalho de registro pré-preenchido e procedimento em docs/technical/GITHUB_SETUP.md. CI, teste autenticado e deploy pendentes.


07/12/2026 — Corrigida provável causa do fundo invisível relatado na Vila da Gentileza: pseudo-elemento fixed com z-index negativo sem contexto isolado, atrás do fundo do body. Shell de aula isolado, backdrop sem interceptar toque, cover responsivo (pode recortar bordas), assets escuros próprios em dark/auto escuro, título com contraste por sombra. Os 12 IDs e os pares WebP existentes são preservados; courtesy reutiliza praça como aprovado. Teste estrutural e existência de assets adicionados; CI e confirmação visual em produção pendentes. Não alterar progressão.


07/12/2026 — Reprodução automática aprovada pelo criador: preferência independente de música/efeitos, ativada por padrão e persistida no mix local do aparelho. Tentativa única após 400 ms em descoberta, repetição e compreensão auditiva no estudo da Ilha, prática legada e laboratório; não tocar em escolha/escrita, transferência ou retenção. Usar player existente, manter opção manual e alternativa em texto; bloqueio/falha da tentativa automática retorna a idle sem revelar texto. Cancelar tentativa em interação manual, gravação, avanço, ocultação e saída; ducking existente preservado. Sem geração de áudio novo, sem migração ou custo. Testes estruturais/unitários acrescentados; CI e comportamento real do navegador/mobile ainda a conferir.


07/12/2026 — Revisão recomendada: botão compartilhado entre home e mapa mantém marca verde e check quando o estado diário existente é done, mesmo sem itens vencidos. Pular não concede check. Ao clicar no concluído, abre revisão opcional não automática, preservando exclusão dos itens já avaliados hoje e possibilidade de fila vazia. No dia seguinte o estado diário é recalculado. Sem alterar dados, regras de revisão ou migrações. Consulta agregada em Supabase Lexorune confirmou zero arquivos na biblioteca oficial e zero registros de geração Fish nesta data; player continua fallback do navegador, sem gasto. Testes novos; CI e publicação a conferir.


07/12/2026 — Redesign desktop híbrido aprovado explicitamente pelo criador após propostas de aventura/mapa/aulas/mochila/configurações. Breakpoint escolhido 1000px: rail lateral fixo e idioma; home em colunas com Lexo oficial, meta real e destino disponível; mapa expandido com painel lateral (grafo/fog/servidor preservados); aula de cenário em viewport, personagem lateral, painel largo, Enter na escrita e indicador decorativo de atividade de áudio (não medição acústica). Mochila: contadores reais, cartões filtráveis e detalhe de modalidades; sem % de domínio inventada. Configurações: categorias aparência/áudio/conta, demais navegam às telas existentes; administração de áudio continua restrita pelo servidor. Login ampliado com arte existente. CSS desktop-only, mobile preservado salvo agrupamento semântico e atalho de teclado. Sem migração, serviços, conteúdo ou progressão novos. Referências: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html ; https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html . Testes estruturais novos; CI e verificação visual autenticada ainda pendentes; revisar mobile separadamente após aprovação.

07/12/2026 — Acabamento desktop: categorias persistentes nas subpáginas existentes de perfil, aventura, integração, memória e administração; revisão/blocos abertos pela mochila sem rail desktop; mapa mundial com informação lateral. Sem alteração de autorização, avaliação ou banco. CI do primeiro commit desktop: testes/build/audit aprovados; segunda rodada e inspeção visual autenticada a conferir.


07/12/2026 — Redesign mobile aprovado integralmente pelo criador, sem substituir desktop: abaixo de 1000px, shell sem moldura, safe areas, navegação inferior, login com arte e Lexo oficiais, splash durante carregamento real, boas-vindas antes do mapa, aulas com cenário/mascote e painel inferior, teclado via VisualViewport, indicador de áudio decorativo, celebração de aprovação real. Mapa local com sheet expansível por botão/gesto, marcador Lexo, zoom pinça centrado na região atual e controles +/- nos dois mapas, preservando gates; mochila em cartões ou lista, modal nativo de detalhes; configurações por subtelas; vibração opcional local independente do som, padrão ligada, pulsos curtos e no-op onde indisponível. Referências: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate ; https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport ; https://developer.mozilla.org/en-US/docs/Web/API/Touch_events . PWA standalone existente preservada, viewport-fit cover; sem SDK nativo, APK, gasto ou alteração pedagógica. CI de gestos e primeira versão visual: testes/build/audit aprovados; últimos testes novos e inspeção física iOS/Android pendentes; vibração depende do navegador/sistema, não garantida no iOS. Valores reais, sem inventar métricas. Revisar a aparência real em telas pequenas e teclado aberto antes de declarar visual final.


## Descoberta orgânica e curiosidade (diretriz aprovada pelo criador, 07/12/2026)
Inspirada na filosofia de exploração de Zelda: Breath of the Wild, sem copiar arte, personagens ou conteúdo. O jogador aprende fazendo, por curiosidade, experimentação segura e pistas contextuais, não por uma sequência de tutoriais obrigatórios. A ação principal deve ser evidente, com consequência previsível e possibilidade de voltar. Lexo oferece uma instrução curta no momento em que ela é necessária; ajuda secundária em ?, notas em !, exemplos e explicações expansíveis. Estado vazio deve ensinar o propósito e o próximo passo. Introduzir controles no contexto, sem bloquear a exploração; símbolos desconhecidos têm rótulo acessível e feedback. Curiosidades e segredos opcionais podem ser descobertos ao tocar elementos do mundo, sem penalidade, cronômetro coercivo, recompensa aleatória paga ou obrigação de descobrir para avançar. A surpresa pode ser uma fala, reação, expressão cultural ou pequena animação; nunca um efeito destrutivo, gasto ou alteração de dados sem confirmação. Não ocultar requisitos, consentimento, segurança, erro ou próxima ação essencial em enigmas. Não antecipar respostas de desafios. Curiosidades não são evidência de domínio. Critério de aceitação: novato encontra o próximo passo sem ajuda externa; entende resultado e como voltar; pode ignorar extras. Preservar tema claro/escuro, movimento reduzido, teclado, leitor de tela e mobile/desktop. Novas mecânicas lúdicas só com aprovação específica.


07/12/2026 — Criador aprovou as 36 descobertas opcionais até B2 e orientação orgânica do novato. [EXPRESSION_EXTRAS.md](pedagogy/EXPRESSION_EXTRAS.md) e curriculum/planning/expression-extras-prea1-b2.json registram todas as fases/expressões aprovadas para autoramento; EN/ES inventários e currículos atualizados. Duas bifurcações da Ilha implementadas como piloto cliente após pack e pai aprovado, marcador estrela, rota principal intacta, contexto PT/EN, três expressões por variante, áudio e reconhecimento, visita local separada na mochila; não conta domínio. 34 futuras aguardam mundo, revisão lexical/registro/corpus, autoramento de atividades e validação. Persistência sincronizada e retenção extras pendentes. Sem logo, migração ou custo. Auditoria do novato anterior e correção de locale: CI b3baaa45, run 47945002881, sucesso; teste humano autenticado e deploy pendentes. CI novo a conferir.

07/12/2026 — Acabamento do primeiro uso: pista curta visível no mapa mobile, botão direto para explorar na mochila vazia; seção de descobertas visitadas permanece na mochila carregada, sessões opcionais excluídas do gesto de troca de abas. Autoáudio somente na etapa de descoberta conforme preferência existente; não na home nem na pergunta de compreensão. CI piloto b323a478 run 47946869794 aprovado; verificação autenticada/aparelho ainda pendente. Sem alteração de logo ou progressão.


07/12/2026 — Versão oficial 0.1.1 informada pelo criador, alinhada no package.json (antes 0.0.7), brand.ts, cabeçalho login/home e README (antes 0.0.1-dev). Política obrigatória em docs/releases/VERSION_POLICY.md: propor número e diferenças antes de alterar, aprovação explícita, nota individual e evidências; 1.0.0 primeiro comercial estável. Avaliação docs/releases/COMMERCIAL_READINESS.md: piloto da Ilha, 1/15 mundos; próxima sugestão 0.2.0 após validação real, não aplicada. Sem mudança curricular/DB, tag ou publicação. CI anterior ec530289 aprovado; CI da versão a conferir. Proposta de descoberta escondida por pistas ambientais após aprovação de fase, sem temporizador/penalidade e com ajuda acessível sob demanda, ainda não aprovada nem implementada. Logo oficial permanece até seleção do criador.


07/12/2026 — Segredos ambientais aprovados pelo criador, com refinamento obrigatório: após cumprir a fase-pai e ter pack válido, aparece APENAS um pequeno detalhe cintilante animado na paisagem, sem texto, tooltip visível, anúncio, pista espontânea do Lexo, lista de segredos inéditos, estrela de missão ou caminho marcado. Sem obrigação ou prazo. Primeiro toque/clique/Enter revela o caminho e marcador (som existente quando permitido); segundo abre a atividade opcional. Lista e nome só após descoberta voluntária; título acessível neutro antes do toque, anúncio para leitor de tela só após interação, brilho estático em movimento reduzido, alvo de 44px e prioridade dos nós centrais. Revelação persiste localmente por aventura/locale; visitas anteriores contam como reveladas; sem storage mantém estado enquanto o mapa estiver montado. Aprovação central, conteúdo, pack, progresso, logo e versão oficial 0.1.1 intactos. As duas fases piloto existentes usam o mecanismo; 34 futuras seguem a diretriz. Sincronização remota de extras, teste autenticado em aparelhos e publicação ainda pendentes. CI da versão 0.1.1 f387d030 (47947958716) e documentação 89267a23 (47948015880) aprovados; conferir CI novo. Sugestão de release 0.2.0 só após validação da Ilha e aprovação do criador.


08/12/2026 — Criador aprovou como marca oficial o livro-raposa azul (imagem gerada aprovada: logo_renard_livre_aux_pages_colorées.png). Vetorização simplificada diretamente dos contornos da imagem aprovada, cores planas para leitura em favicon; livro creme, orelhas laranja, olhos azul/verde, páginas azul/verde e fundo azul #218FFC. Substituídos public/icon.svg, icon-192.png, icon-512.png, icon-maskable-512.png (símbolo dentro da área segura), apple-touch-icon.png; mesmos caminhos existentes para header, splash, favicon e manifest, sem alterar mascote nem tema. README com marca oficial; corrigido texto antigo 0.0.7 no fallback de conexão para fonte única appVersion. Versão oficial permanece 0.1.1. CI anterior dos segredos 47949133417 aprovado; teste de PNG e CI novo a conferir; publicação/cache do favicon e instalação física não confirmados. Extras continuam independentes: não contam no núcleo, meta diária, revisão 24h ou fila geral; proposta de contabilizar tempo ativo e integrar revisão/memória sem tornar obrigatória aguarda aprovação. Sincronização de extras ainda pendente.


08/12/2026 — Integração pedagógica das duas descobertas do mundo 1 aprovada pelo criador. As 2 fases extras (6 expressões por variante, 24 IDs estáveis entre EN-GB/US e ES-ES/MX) mantêm conteúdo, áudio, contexto, desafio de reconhecimento e segredo ambiental após pai aprovado; não alteram 12 fases centrais, gates nem CEFR. Tempo efetivamente ativo usa o mesmo useActiveStudy e syncDaily, não conta só abrir/tocar, nem concede quickDone. Primeira resposta correta registrada com UUID determinístico em lesson_review_attempts (RLS e escopo existente; sem migração, sem resposta bruta); cada expressão entra no catálogo, histórico, mochila e contexto, com revisão geral elegível após 24 horas desde primeira observação correta, reconhecimento prioritário até primeiro teste atrasado, depois FSRS e demais modalidades conforme orçamento. Revisão manual individual pode ocorrer antes; não substitui primeira retenção. Fases completas e parcialmente estudadas reaparecem entre dispositivos a partir de recibos; brilho revelado sem nenhuma resposta ainda é local. Contador home só descobertas completas, sem revelar total oculto. Visitas antigas locais são preservadas, mas exigem revisitar/responder para criar evidência real; sem retrodatação. Registro exige conexão; erro oferece tentativa novamente sem perder questão. Falas livres na home não geram cartas. Núcleo e blockKnown não alterados, versão 0.1.1 mantida. CI da integração 0dc46bec run 47954808867: testes/build/audit aprovados; CI deste acabamento, deploy e validação autenticada multiaparelho ainda pendentes. Próxima sugestão 0.2.0 após validar Ilha e autorização. As outras 34 fases continuam planejamento para mundos futuros. Referências técnicas internas: review.ts (FSRS), lesson_review_attempts, use-daily-journey.ts; sem novo serviço/custo. Não confundir reconhecimento com domínio ou prova de nível.
