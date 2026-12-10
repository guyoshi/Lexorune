# Marcos verificáveis — política aprovada 09/12/2026
Versão de referência: 0.2.0 (package.json). Os critérios abaixo são decomposição operacional da direção aprovada, não prova de conclusão nem autorização de custos/escopo novo. Todos os gates listados são cumulativos; somente marcar comprovado com commit/teste/documento e data. Estado inicial conservador: pendente até verificação, ainda que haja implementação parcial. Revisar a cada entrega. Não exigir autorização separada para número quando todos os gates forem cumpridos. Se mudança de escopo, pedir aprovação e registrar ADR.
| Marco | Gates obrigatórios | Estado inicial |
|---|---|---|
| 0.3.0 — fundação pedagógica e expansão segura | G03-1 governança/estrutura e CI validados; G03-2 auditar 203 unidades da Ilha, integrar núcleo e fechar metas/avaliação Pre-A1; G03-3 E2E autenticado quatro variantes, mobile/desktop, voz/mic, revisão 24h e multiaparelho; G03-4 Vila completa por EN/ES com oralidade/recombinação/revisão, biblioteca conforme escopo, gates servidor e piloto; G03-5 lacunas/privacidade críticas fechadas e autorização de ativação conforme regras | pendente |
| 0.4.0 — A1 completo | G04-1 Vila, Floresta, Cidade, Deserto completos nas variantes com protocolo e inventário; G04-2 espaços opcionais previstos aprovados/licenciados ou exceção documentada; G04-3 avaliação de saída A1, transferência/retenção, piloto humano e regressões | pendente |
| 0.5.0 — A2 completo | G05-1 Montanhas do Tempo (mountains), Portal do Amanhã (future), Oceano das Conversas (ocean), Reino da Independência (kingdom) completos nas variantes; G05-2 revisão cumulativa, autonomia, Lexo e avaliação A2 com piloto humano; G05-3 regressão de continuidade e segurança | pendente |
| 0.6.0 — B1 funcional | G06-1 Vale dos Caminhos (crossroads), Ruínas das Memórias (ruins), Porto dos Encontros (harbour) completos nas variantes; G06-2 conversação e produção/interação contextual, avaliação de autonomia e retenção com humanos; G06-3 personalização opcional/fallback, nivelamento sem lacunas validado, ou alternativa explícita autorizada | pendente |
| 0.7.0 — B2 funcional autorado | G07-1 Cidade das Invenções (workshop), Ilhas do Debate (debate) e Observatório das Ideias (observatory) completos nas variantes; G07-2 inventário, 6 modalidades, avaliação/transferência B2 e auditoria cumulativa; G07-3 nenhum mundo publicado com lacuna obrigatória; teste humano, não certificação CEFR | pendente |
| 0.8.0 — validação integral | G08-1 laboratório etapa 16 com três perfis, todas rotas/variantes, correção e repetição; G08-2 piloto humano documentado com retenção/transferência, critérios predefinidos, falhas tratadas; G08-3 IA opcional, acessibilidade, sincronização, privacidade, segurança e recuperação validadas | pendente |
| 0.9.0 — candidata comercial | G09-1 escopo anunciado completo e auditado; G09-2 zero bloqueadores críticos conhecidos, E2E real nos dispositivos suportados, suporte/monitoramento/backup; G09-3 termos, RGPD, licenças/marca, custos e distribuição avaliados; [inventário IA, custo e decisão de cotas/preço Free/Pago obrigatórios](../releases/COMMERCIAL_READINESS.md); release candidate estável | pendente |
| 1.0.0 — primeira versão comercial estável | G10-1 critérios RC comprovados e regressão final; G10-2 escopo comercial explícito, autorizações de operação/publicação e requisitos aplicáveis satisfeitos, aprovação expressa do relatório comercial de IA e limites; G10-3 publicação/monitoramento, suporte e comunicação verdadeiros, sem prometer níveis não comprovados | pendente |

## Próxima entrega / 0.3
- G03-1: governança, contratos e auditoria de links concluídas; fontes PNG da Ilha e derivados públicos dos cinco mundos reorganizados; equivalência binária conferida; vistas curriculares geradas e núcleo de estudo compartilhado; bancos autorais Ilha/Vila separados; JSONs editoriais consolidados com equivalência integral; simulação documental realizada e CI 48338220077 aprovado; verificação HTTP real pendente. Limpeza semântica contínua.
- G03-2: [triagem](../pedagogy/ISLAND_CORE_AUDIT.md) de 203 registros por língua proposta; revisar sentidos, pré-requisitos, integração e avaliação; não expandir/liberar antes de fechar.
- G03-3: [validação Ilha](../pedagogy/ISLAND_VALIDATION_2026-12-08.md) tem evidências automáticas e SQL; E2E autenticado físico, áudio e multiaparelho real não comprovados.
- G03-4: [Vila](../game/VILLAGE_CURRICULUM_PROGRESS.md) estágio/preview, desativada; oral/recombinação/revisão e liberação pendentes.
- G03-5: [prontidão](../releases/COMMERCIAL_READINESS.md), [issues](../KNOWN_ISSUES.md) e estado real a verificar. Floresta/Cidade/Deserto têm arte/planejamento, não aulas liberadas.
## Registro de evidência por gate
Atualizar a linha existente por gate; status comprovado exige link/commit/data e resultado verificável. Não adicionar IDs duplicados. Quando perguntar o que falta para qualquer versão, listar todos os gates não comprovados, evidências e bloqueios; não inferir percentual por quantidade de arquivos. Atualizar critérios se houver decisão expressa de escopo. C1/C2 e expansão de idiomas após primeira jornada, salvo decisão do criador.

| Gate | Status | Evidência | Restante |
|---|---|---|---|
| G03-1 | em andamento | [primeiro commit de governança](https://github.com/guyoshi/Lexorune/commit/a69c2bae7ace8a438f566c2fb8b9320c085482f8) | Documentação e arte reorganizadas; vistas curriculares e núcleo compartilhado; JSONs consolidados; [ensaio de roteamento](../history/GOVERNANCE_ROUTING_VALIDATION_2026-12-09.md); [CI aprovado](https://github.com/guyoshi/Lexorune/actions/runs/48338220077); verificação HTTP real pendente |
| G03-2 | em andamento | [triagem e entrega integrada de Cumprimentos](../pedagogy/ISLAND_CORE_AUDIT.md), [Foundation](https://github.com/guyoshi/Lexorune/actions/runs/48365217041), [HTTP/JWT local](https://github.com/guyoshi/Lexorune/actions/runs/48364922574), [concorrência](https://github.com/guyoshi/Lexorune/actions/runs/48364594220), [browser](https://github.com/guyoshi/Lexorune/actions/runs/48365217073), 09/12/2026 | Validação física/piloto e instalação/ativação revisadas; Cortesia, Esclarecimento e demais unidades, Pre-A1 e piloto humano |
| G03-3 | pendente | — | Comprovar critérios do gate acima |
| G03-4 | pendente | Três fundos autorais de Biblioteca/Cinema/Jogos e primeiro livro I-056 (quatro variantes, nove artes) no catálogo de prévia (10/12/2026); conteúdo ainda condicionado aos gates | Conteúdo, integração real da Vila, som, piloto, gates e E2E; a arte não conclui o marco |
| G03-5 | pendente | — | Comprovar critérios do gate acima |
| G04-1 | pendente | — | Comprovar critérios do gate acima |
| G04-2 | pendente | — | Comprovar critérios do gate acima |
| G04-3 | pendente | — | Comprovar critérios do gate acima |
| G05-1 | pendente | — | Comprovar critérios do gate acima |
| G05-2 | pendente | — | Comprovar critérios do gate acima |
| G05-3 | pendente | — | Comprovar critérios do gate acima |
| G06-1 | pendente | — | Comprovar critérios do gate acima |
| G06-2 | pendente | — | Comprovar critérios do gate acima |
| G06-3 | pendente | — | Comprovar critérios do gate acima |
| G07-1 | pendente | — | Comprovar critérios do gate acima |
| G07-2 | pendente | — | Comprovar critérios do gate acima |
| G07-3 | pendente | — | Comprovar critérios do gate acima |
| G08-1 | pendente | — | Comprovar critérios do gate acima |
| G08-2 | pendente | — | Comprovar critérios do gate acima |
| G08-3 | pendente | — | Comprovar critérios do gate acima |
| G09-1 | pendente | — | Comprovar critérios do gate acima |
| G09-2 | pendente | — | Comprovar critérios do gate acima |
| G09-3 | pendente | — | Comprovar critérios do gate acima |
| G10-1 | pendente | — | Comprovar critérios do gate acima |
| G10-2 | pendente | — | Comprovar critérios do gate acima |
| G10-3 | pendente | — | Comprovar critérios do gate acima |

09/12/2026 — G03-4/G04-2: [estrutura dos espaços](../game/OPTIONAL_ROOM_EXPERIENCE.md) em código; CI 48347428669 (358 testes + build) e smoke público 48347428748 passaram. Conteúdos, fundos, sons, teste físico, integração Fish e autorização de mundos não concluídos. Não promover versão com base nesta estrutura.

10/12/2026 — G03-2: [inventário EN multiword](../pedagogy/EN_MULTIWORD_VERBS.md) com 100 prioridades, 150 formas PHaVE mapeadas, 202 formas/204 sentidos propostos e 30 fórmulas iniciais. Planejamento transversal; falta validar sentidos, frequência falada por variante, cobertura existente e integrar por versão, começando pela Ilha. Nenhum gate concluído. G03-4/planejamento posterior: prévias Floresta/Cidade/Deserto com curvas suaves e rede do Deserto corrigida ([relatório](../game/DESERT_MAP_ART.md)); não implica aulas ou mundos liberados.

10/12/2026 — G03-2/G03-3: prévia compacta de Cumprimentos `greet-reference-preview-2`, 20% menos atividades de aprendizagem, alternativas naturais e acentos com nota; Foundation 48531069828 e browser 48531069777 aprovados nas quatro variantes, mobile sintético/temas, gravação sintética, falha mídia, retomada, desafio e 24h simuladas. [Evidências e limites](../pedagogy/REFERENCE_LESSON.md#revisão-integral-solicitada-pelo-criador--10122026). Não comprova eficácia/piloto físico, retenção real, multiaparelho, publicação nem novos clipes; release/gates preservados. Preparar revisão versionada após aprovação humana; nenhum marco concluído.

10/12/2026 — Frente transversal I-063/I-064: [direções aprovadas e fila proposta](IDEAS.md#i-063i-064--segunda-rodada-de-decisões-do-criador-10122026). Candidata a desenvolvimento paralelo à fundação 0.3: (1) especificação e catálogo; (2) autonomia prometida na chegada e Guardião integrador da Ilha, alinhados a G03-2; (3) módulo Santuário/coleção/navegação em Studio; (4) diálogo autoral local e primeiro habitante; (5) preferências contextualizadas em aula e reutilização seletiva autorizada; (6) auditoria/ajuste WhatsLexo em paralelo; (7) E2E/privacidade/desempenho/piloto e ativação autorizada; (8) habitantes posteriores conforme cada mundo. Elaborar contrato final após decisões pendentes. Não é gate novo obrigatório nem comprovação dos G03-1 a G03-5; preservar prioridade da auditoria Ilha e Vila, versão 0.2.0 e todos os critérios de promoção. Qualquer inclusão como requisito de release exige decisão explícita e reconciliação do escopo.


10/12/2026 — I-063/I-064, terceira rodada: [contrato evolutivo Santuário/NPCs](../game/NPC_CATALOG.md), [Guardião obrigatório](../standards/WORLD_CREATION_STANDARD.md), [cânone Lexo](../game/COMPANION_PROPOSAL.md), [memória](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md), [WhatsLexo](../technical/LEXO_CHAT_AND_MEMORY.md) e [orçamento](../releases/COMMERCIAL_READINESS.md). Sequência detalhada no contrato NPC: padrões e catálogo → correção chat/personalização em paralelo e Guardião alinhado G03-2 → motor diálogo/Studio → ilha e primeiro habitante → cache e métricas → validação e expansão. Dia/noite, relações influenciáveis, nomes e elenco definitivo ainda propostas. Status 0.2.0, documentação apenas; não mudar critérios de release nem adiar auditoria da Ilha/Vila por arte ou gamificação. Considerar núcleo Santuário como parte desejada de 0.3 se compatível com gates e aprovação de escopo, não como promoção automática.

10/12/2026 — I-063/I-065/I-066, quarta rodada: nome Lexovila aprovado (localização editável), espaço e história inteiramente opcionais, dia/noite simples e variáveis autorais aprovados; relações narrativas limitadas, melhor amigo do Lexo como último resgatado (identidade pendente). [Sequência revisada e recomendações de desbloqueio](../game/NPC_CATALOG.md) é a referência de execução desta frente. Abertura voluntária após Guardião da Ilha, organização de silhuetas e preenchimento manual de perfil ainda a confirmar; reserva automática/explicita aprovada em princípio. Estado documental, sem código ou gates cumpridos; 0.3 continua sujeita aos critérios existentes.
