# Marcos verificáveis — política aprovada 09/12/2026

Arte 2D (11/12/2026): piloto de Lexo em cinco atlas PNG RGBA, partes móveis, olhos/boca independentes, quatro vistas e prévia. Revisão visual e decisão de integração pendentes; sem novo gate.

Arte 2D (11/12/2026): refinamento de 189 peças SVG de frente e perfis de Lexo, Oliver e Charlie, com filme da vila regenerado e teste de paridade; revisão visual pendente, sem mudança de gate.

Biblioteca 2D (11/12/2026): balões de fala/pensamento/sonho em 21 frames, conteúdo externo localizado, impacto com texto opcional por cena e cinco molduras 16:9; sem novo gate.

Biblioteca 2D (11/12/2026): nove sequências de efeitos com 43 frames SVG e taça com líquido opcional; teste de seleção de quadro e manifesto, sem mudança de gate.

Biblioteca 2D (11/12/2026): panela, tampa e frigideira como objetos de cozinha independentes, com pontos de pega e encaixe; sem mudança de gate.

Biblioteca 2D (11/12/2026): duas mesas modulares de cena e tábua de cortar; manifesto de pivôs/âncoras e teste estrutural, sem mudança de gate.

Biblioteca 2D (11/12/2026): dois novos rigs (dog e squirrel), 21 objetos cotidianos e sete veículos modulares SVG; validação estrutural automatizada, revisão visual e filme final pendentes. Sem mudança de gate/versionamento.

Guarda-roupa 2D (11/12/2026): 13 looks e 9 acessórios combináveis nas quatro vistas, mais cinco objetos de rotina. Figurino de atuação sem novo gate, profissão canônica ou vídeo publicado.

Biblioteca 2D (11/12/2026): dezoito cenários em camadas, dois figurinos opcionais e expressões de susto/braveza; não altera gate ou cânone editorial.

Biblioteca 2D de curtas (11/12/2026): rigs reutilizáveis de Lexo e Oliver em `assets/films/_shared/`, sem mudança de gate/versionamento. Dez cenários em camadas e cinco movimentos base incluídos; revisão visual e filme específico pendentes.

Ilha Studio (11/12/2026): [fechamento editorial e protocolo de piloto](../pedagogy/ISLAND_STUDIO_FINAL_REVIEW.md); prévia ampliada, metas lexicais por sentido, eficácia humana e integração oficial continuam pendentes.

Arte Lexovila (11/12/2026): retratos dos 15 habitantes ligados às falas da prévia do Studio por ID; não altera gates de resgate, Vila ou versão.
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

10/12/2026 — Frente transversal Lexovila I-063–I-066: **Etapa 1 concluída documentalmente**, elenco v1, cânone, relações, descobertas recuperáveis, localização, apresentação e roteiro de sete etapas no [contrato NPC](../game/NPC_CATALOG.md). Próxima unidade desta frente: Etapa 2, motor de Guardiões e revisão por competência, em consonância com G03-2/G03-3; ver [handoff](../06_HANDOFF.md). Preservar prioridade da Ilha/Vila, versão oficial 0.2.0 e critérios cumulativos de promoção. Nenhum gate comprovado por esta documentação. Etapas 3–7 e publicação não concluídas. Custos e pesquisa comercial pendentes; não ativar IA paga nem público.

10/12/2026 — Etapa 1 ampliada (I-065/I-063): [biografia e família](../game/COMPANION_PROPOSAL.md), [atlas 195 países](../game/LEXO_TRAVEL_ATLAS.md) em rascunho cultural, [preferências influenciáveis](../game/NPC_CATALOG.md). Cobertura estrutural não equivale a verificação cultural, conteúdo integrado ou gate cumprido. Próxima etapa 2; auditoria dos campos culturais e integração nas etapas 3/4, sem bloquear a aprendizagem. Nenhuma mudança de versão.

10/12/2026 — Etapa 2 em execução: [Guardião do Porto, motor comum, feedback por competência, revisão existente, formas de Studio e resgate SQL descartável](../game/GUARDIAN_IMPLEMENTATION.md). G03-2/3 não comprovados; preservar versão 0.2.0, prova oficial e gates. CI específico e validação humana/servidor pendentes; mídia paralela com falhas identificadas. Nenhum novo gate concluído.

10/12/2026 — Frente Lexovila: [Etapa 3 parcial](../technical/PERSONALISATION_STAGE_3.md), commits c72f64f e 246f47c; catálogo de cânone e países draft, WhatsLexo textual, Studio preferências, orçamento/cache planejado. 481/484 testes (3 mídias ausentes), build aprovado; sem deploy, DB real ou ativação; G03-2/3 e gate comercial permanecem abertos. Guardiões das Runas: conceito aprovado pelo criador, arte e prova integral não liberadas.

10/12/2026 — [Etapa 4 inicial](../game/NPC_DIALOGUE_IMPLEMENTATION.md): motor/Studio NPC, fichas 105, escolhas, álbum, reoferta e nomes localizados; revisão direta Guardião e reserva automática invisível ao aluno; Opus 58 arquivos restaurados (CI 48612962194). Foundation 48613221354 492/493, único link pendente corrigido, build aprovado; novo CI, browser, persistência e integração servidor pendentes. Próxima etapa 5 sob solicitação. Sem mudança de versão/gates/custo.

10/12/2026 — Lexovila: arte modular em prévia isolada (terreno, atlas de casas/natureza, 16 construções, colisões por pegada e primeiro sprite rabbit); consultar [contrato visual](../game/LEXOVILA_ART_PROTOTYPE.md). Sprite aguarda aprovação do Gui. Nenhum resgate, diálogo, desbloqueio ou gate alterado; teste de browser/dispositivo e integração na jornada pendentes.

10/12/2026 — [Etapa 5 inicial](../game/LEXOVILA_RUNTIME.md): prévia integrada ao Studio, reutiliza arte do Work, lazy/câmera/entrada/coelho/interação/álbum; sem alteração de binários, nav real, produção ou gates. 503/503 e build/isolamento aprovados (48616467821); teste isolado de browser adicionado, trilha e persistência pendentes. Próxima frente 6 quando pedida, 0.2.0.

10/12/2026 — [Etapa 6 parcial](../game/LEXOVILA_EXPANSION.md): segundo residente/cenas/relógio/slots em Studio, motor rev2 e matriz de continuidade. Foundation e browser isolado aprovados antes do último slot; revalidação pendente. Próxima 7, gates 0.3 e dependências preservados, versão 0.2.0.

10/12/2026 — [Etapa 7 parcial](../game/LEXOVILA_VALIDATION.md): Foundation 514/514, SQL Guardião e persistência experimental, replay e browser isolado aprovados; 15 habitantes em prévia Work. Gates G03-1–5 permanecem incompletos; privacidade Git público confirmada. Sem deploy/migração/ativação. Próxima unidade curricular: G03-2 Ilha (Cortesia/Esclarecimento), piloto físico e demais bloqueios; versão 0.2.0.

10/12/2026 — Frente G03-3: objetivos diários e atalho do mapa com estado comum; primeira orientação do Lexo após prática inicial; prioridade de revisão por fase devida no orçamento existente. Implementação em código, CI e dispositivo pendentes; retenção formal multifase/novo motor e validação humana ainda abertas. Ver [jornada diária](../game/GUIDED_DAILY_JOURNEY.md). Sem avanço de versão.

11/12/2026 — Mastery Engine incremento 1: critérios por modalidade, contagem derivada por mundo, reserva para memória antiga vencida, registro separado de sotaque e direitos. CI/validação humana e homologação de mídia a confirmar; integração oral, retenção formal e release de Cumprimentos ainda dependem de gates existentes. Não iniciar outras aulas nesta entrega.

11/12/2026 — G03-2/G03-3: novo contrato transversal do Guardião (interação oral e narrativa curta), prévia oral e cinemática independente, transição local→atlas; pergunta pessoal no alvo e resposta livre. [Contrato](../game/GUARDIAN_CONVERSATION_AND_CINEMATICS.md), [personalização](../technical/PERSONALISATION_STAGE_3.md). Feedback sem expiração: migration Supabase 20261211011628 aplicada e verificada, sem apagar linhas; exclusão explícita e proteção do titular preservadas. Testes finais/build/dispositivo pendentes; gates de resgate/servidor e integração IA sem alteração. Segredos auditados, aguardam aprovação de estrutura.

11/12/2026 — Gui aprovou melhoria das quatro descobertas da Ilha: mídia por expressão, aplicação oral curta, revisão existente. Studio inventaria 48 pares opcionais sem vídeo aprovado. Fotografias CC0 de rua/café/estação registradas para prévia Guardião; validação audiovisual e cobertura restante pendentes. Não alterados IDs, recibos nem gates; reconciliar sobreposição núcleo/extra antes da ativação.

11/12/2026 — G03-3: simplificação visual da beta de avaliação oral em Configurações, aprovada pelo Gui. Cabeçalho padrão, instruções secundárias em i, controle de gravação direto (consentimento e envio explícitos), resultado mais recente e campos de frase dita/resultado esperado, histórico recolhível e relatório integral. Sem alteração de avaliação oficial, cotas, dados, APIs, versão ou gates. Teste estrutural incluído; CI, publicação e microfone em aparelho físico a verificar.

11/12/2026 — Gui aprovou revisão experimental após 27 amostras humanas de pedido de água: dificuldade ASR em sotaque britânico, silêncio alucinado, paráfrases não reconhecidas. Beta de Configurações: detecção conservadora de silêncio PCM local/servidor, comparação manual Whisper V3 e V3 Turbo (idioma automático em ambos; não forçar reconhecimento para o alvo), fallback semântico GPT-OSS-20B somente para significado incerto com qualidade ASR aceita, resposta JSON fechada, sem retry, máximo 256 tokens, mesmas reservas 30/100/500 e atestado Free. Feedback curto Lexo com fade 5,5 s, reduced motion e resultado persistente no histórico da sessão; metadados de modelo/fonte/tokens no relatório local. Não altera Guardião oficial, LessonOralBeta padrão, recibos, plano, cobrança ou gates. Medição agregada de tokens por modelo e distinção de motivo no ledger ainda pendentes; não ativar comercialmente. CI, Edge Function, publicação e repetição humana pendentes. Referências Groq https://console.groq.com/docs/speech-to-text e https://console.groq.com/docs/rate-limits (11/12/2026).

11/12/2026 — Gui solicitou remover limites artificiais de desenvolvimento e acompanhar cotas reais. Migração 20261211142305: reserva exclusiva do criador autenticado, somente beta híbrida de Configurações, sem 30/100/500 e sem consumir novos contadores públicos; alunos e Guardião oficial mantêm cotas, serialização, validação, consentimento e atestado Free. Não reiniciar contadores antigos. Groq 429/retry-after respeitado na beta; não há retry automático. Cabeçalhos RPD/TPM observados na beta e piloto nativo, Studio exibe última leitura e link aos limites completos, sem inferir TPD/segundos de áudio do provedor. Histórico beta local sem corte de 30 para criador; reservas, modelo e tokens semânticos novos registrados, antigos sem modelo conhecido. Nenhuma alteração de plano/cobrança/gates. Testes e publicação a confirmar. Fonte https://console.groq.com/docs/rate-limits (11/12/2026).

11/12/2026 — Studio reorganizado a pedido do Gui: quatro áreas e atalhos diretos; ferramentas de teste e conteúdo deixam de ser páginas longas empilhadas. Ver docs/technical/STUDIO_IMPLEMENTATION.md. Sem alterações de servidor, cobrança ou gates; CI, publicação e conferência física pendentes.

11/12/2026 — Nova bateria humana da beta: 8 gravações, V3 e Turbo 1/4 reconhecidas corretamente cada, com erros de idioma automático. Gui autorizou idioma guiado, confiança conservadora, fallback e comparação do mesmo áudio. Beta híbrida passa a enviar ISO en/es por padrão, sem prompt contendo resposta; opção auto e comparação só na prévia Studio do proprietário (autorização servidor). Limiares experimentais: no_speech <= .30, avg_logprob >= -.65, compressão <= 2.4, mínimo três janelas PCM audíveis; não é VAD calibrado. Proprietário pode consumir até dois ASR por gravação (segunda tentativa quando regra não confirma ou comparação explícita), com segunda linha de ledger por modelo; até uma chamada semântica. Divergência ou falta de confirmação negativa vira incerto, sede isolada incerta; idioma transcrito não prova língua falada. Sem alteração oficial, cobrança, consentimento ou dados de aluno. Fonte https://console.groq.com/docs/speech-to-text. Repetir testes humanos pareados, silêncio/ruído e idiomas cruzados antes de promover. CI e publicação a confirmar.

11/12/2026 — Gui autorizou novo ajuste após comparação pareada: V3 3/5 transcrições corretas, Turbo 1/5; falso idioma em escrita latina e veto do secundário. Beta: coerência conservadora (escrita não latina, þ/ð, divergência explícita de idioma), não diagnostica língua falada; logprob experimental -.75, primário plausível forte ou regra correta com baixo no_speech pode sobreviver a secundário incerto, contradição plausível continua incerta. Reproduzir WAV exato localmente antes/depois de envio, revogar ao sair/regravar/ocultar; botão Studio usa áudio existente do curso via storage, sem sintetizar ou gravar microfone, exige consentimento/envio explícito e reporta origem. Sem novo fornecedor ou dependência. Filtro PCM ainda heurístico; Silero VAD (MIT, modelo de cerca de 2 MB + runtime), WebRTC VAD WASM e Vosk offline são candidatos a avaliar, sem presumir precisão GB. Distil Whisper EN da Groq descontinuado. Fontes https://github.com/snakers4/silero-vad https://alphacephei.com/vosk/models https://console.groq.com/docs/deprecations https://console.groq.com/docs/speech-to-text. Benchmark com áudio de curso ainda não executado contra fornecedor. Nenhum gate oficial alterado. Commits 3156a475 e c0b561fa: Foundation, Guardian e navegação responsiva aprovados; backend beta publicado versão 5; publicação frontend e teste humano pendentes.

11/12/2026 — Nova bateria humana: 9 testes de microfone, 3 positivos aprovados, 5 incertos, 1 negativo (transcrição incorreta). Auto produziu idioma islandês mesmo com texto inglês idêntico; silêncio continua sem VAD efetivo. Teste de controle falhou: verificação SQL confirmou 0 objetos em lexorune-course-audio e nenhuma chamada recente para os outros cenários. Botão de referência ajustado para um clique após consentimento, estado de carregamento explícito, erro com origem reference no histórico e mensagem Lexo, sem upload em falha; sucesso envia WAV existente e preenche texto de referência. Nenhuma geração de voz, custo ou alteração oficial. Benchmark real depende de publicar áudio previamente autorizado; não confundir fallback TTS com áudio de referência.
