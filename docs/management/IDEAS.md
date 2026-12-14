# Registro vivo de ideias e decisões de trabalho
Status: vigente. Toda ideia nova do Gui entra aqui no momento em que for apresentada; classificar explicitamente, sem transformar brainstorm em autorização. IDs estáveis, atualizar mesma entrada. Veja [governança](../standards/DOCUMENTATION_STANDARD.md).
| ID | Data | Ideia / origem | Status | Marco / dependências |
|---|---|---|---|---|
| I-001 | 09/12/2026 | Reorganizar toda documentação, uma fonte por regra e roteador IA | em execução | 0.3 / estrutura e simulação documental concluídas; validação final pendente |
| I-002 | 09/12/2026 | Modularizar mundos, recursos e elementos comuns para 10+ línguas, sem perder qualidade | em execução | 0.3 / arte, bancos e planejamento migrados; validação HTTP/CI e expansão por língua pendentes |
| I-003 | 09/12/2026 | Benchmarking recorrente sistema e conteúdo, com impacto curricular anterior/futuro | implementada | 0.3 / protocolo |
| I-004 | 09/12/2026 | Protocolo de criação de mundo e gates de qualidade/avaliação | implementada | 0.3 |
| I-005 | 09/12/2026 | Marcos verificáveis 0.3–1.0 e promoção de versão sem aprovação numérica separada | implementada | 0.3 / política vigente |
| I-006 | 09/12/2026 | Registro de toda ideia nova e distinção ideia/aprovada/implementada/validada | implementada | 0.3 |
| I-007 | 09/12/2026 | Portal narrativo Floresta entre trechos | discussão | 0.4 / [preview](../game/FOREST_CITY_MAP_PREVIEW.md), não autorizado |
| I-008 | 09/12/2026 | Nivelamento sem lacunas | aprovada para planejamento | 0.6 / [especificação](../pedagogy/PLACEMENT_WITHOUT_GAPS.md), implementação exige gate previsto |
| I-009 | 09/12/2026 | Biblioteca, cinema, jogos graduais, ambientes, transições, áudio e coleção progressiva | implementada (estrutura) | 0.3–0.4 / [experiência](../game/OPTIONAL_ROOM_EXPERIENCE.md); conteúdo, artes, áudio, testes e gates pendentes; minigames individuais exigem aprovação |
Inventário inicial parcial; recuperar ideias históricas de ADRs, handoff, roadmap e propostas durante auditoria, sem inventar status. Para ideias novas, adicionar origem, critérios, decisão, dependências e evidência/link conforme evolui.

Implementada nestas entradas significa contrato/registro gravado, não aplicação em todos os mundos nem promoção de versão. Ver [commit de governança](https://github.com/guyoshi/Lexorune/commit/a69c2bae7ace8a438f566c2fb8b9320c085482f8).

## Ideias recuperadas dos documentos centrais
| ID | Data | Ideia / origem | Status | Marco / dependências |
|---|---|---|---|---|
| I-010 | 08/12/2026 | Studio focado em observação real, QA e calibração, não editor duplicado | implementada (parcial) | 0.3/0.8 / [Studio](../technical/STUDIO_IMPLEMENTATION.md) |
| I-011 | 08/12/2026 | Pronúncia local automática na repetição elegível, sem nota/gate | implementada (piloto) | 0.3 / [Pronunciada](../technical/PRONUNCIADA_PILOT.md) |
| I-012 | 09/12/2026 | Biblioteca global seis gêneros, livros só após novo pedido | aprovada (prévia) | 0.3 / [biblioteca](../game/LIBRARY_EDITORIAL_DESIGN.md) |
| I-013 | 09/12/2026 | Memória global consentida e perguntas naturais nos mundos; extração automática de fatos das conversas solicitada para backlog | implementada (parcial); extração delimitada de categoria/detalhe e 4 campos, recuperação seletiva e remoção explícita implementadas; validar e ampliar | 0.3/0.8 / [consentimento](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md), [memória/chat](../technical/LEXO_CHAT_AND_MEMORY.md) |
| I-014 | 09/12/2026 | IA nativa pedagógica, esclarecimento de dúvidas em aulas (backlog confirmado), aplicação espontânea, voz futura | aprovada (piloto interno; dúvidas legadas e feedback oral/frases integrados para dono; moderação independente, validação real pendente) | 0.6/0.8 / [piloto](../technical/NATIVE_AI_PILOT.md) |
| I-015 | 09/12/2026 | Chegada cinematográfica atlas e mapa local | implementada (Ilha) | 0.3 / [chegada](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md) |
| I-016 | 09/12/2026 | Evento mudança de plataforma/aviso de partida Deserto | ideia | 0.4 / [arte](../game/DESERT_MAP_ART.md), decisão futura |
| I-017 | 07/12/2026 | Segredos ambientais sem anúncio, ajuda contextual | aprovada (parcial) | 0.3/0.4 / [espaços](../game/WORLD_OPTIONAL_SPACES.md) |
| I-018 | 08/12/2026 | Lexo progressivamente no alvo, adaptação de humor, catálogo | implementada (piloto) | 0.3–0.7 / [progressão](../pedagogy/LEXO_LANGUAGE_PROGRESSION.md) |
| I-019 | 05/12/2026 | Intercâmbio manual, Drive, GitHub, MCP comparáveis e privados | aprovada (parcial) | 0.6/0.8 / [ADR 0014](../decisions/0014-provider-independent-ai-and-zero-cost-pilot.md) |
| I-020 | 05/12/2026 | ICS e prompt de lembrete | aprovada | marco a confirmar / [roadmap histórico](https://github.com/guyoshi/Lexorune/blob/d48e76dd50d2dc99c7f1d374a215f50303db2c23/docs/05_ROADMAP.md) |
| I-021 | 05/12/2026 | Avaliar OAuth e Web Push | ideia | marco a confirmar / [roadmap histórico](https://github.com/guyoshi/Lexorune/blob/d48e76dd50d2dc99c7f1d374a215f50303db2c23/docs/05_ROADMAP.md) |
| I-022 | 09/12/2026 | Localizar perguntas pessoais e utilizar preferências registradas no diálogo do Lexo | implementada | [d48e76d](https://github.com/guyoshi/Lexorune/commit/d48e76dd50d2dc99c7f1d374a215f50303db2c23), validação real pendente |
Não esgota ideias históricas; conferir status e fonte antes de implementar.

## Ideias recuperadas de pedagogia/game (catálogos de propostas, não novas autorizações)
| ID | Data | Ideia / origem | Status | Marco / dependências |
|---|---|---|---|---|
| I-023 | anterior a 09/12/2026 | Catálogo de 15 minigames (Memória Encantada, Ponte das Palavras, Caverna dos Ecos, Corrida dos Exploradores, Mercado Maluco, Oficina de Frases, Labirinto dos Sinônimos, Dragão dos Sons, Pergaminho Perdido, Portal dos Diálogos, Jardim dos Caracteres, Melodia Misteriosa, Torre dos Números, Detetive Linguístico, Alquimia das Palavras) | ideia | [catálogo](../game/MINIGAMES_CATALOG.md); aprovação individual antes de implementação |
| I-024 | anterior a 09/12/2026 | Eventos: mercador de expressões, porta misteriosa, músico viajante, corrida, mercado noturno, garrafa com mensagem, ponte interrompida, pista futura, caverna de ecos, festival cultural | ideia | [eventos](../game/EVENTS_CATALOG.md); verificar objetivo e aprovação de mecânica |
| I-025 | 05/12/2026 | Episódios narrativos com poção, transformação, resgate e objetos confundidos | ideia | [companheiro](../game/COMPANION_PROPOSAL.md); não interromper ensino |
| I-026 | anterior a 09/12/2026 | Loja cosmética opcional e recompensas sem grind | ideia | [economia](../game/REWARDS_ECONOMY.md); sem custo/mecânica nova não autorizada |
| I-027 | anterior a 09/12/2026 | Widget com próximo destino e revisão, ícones comemorativos, lembretes opt-in e experimentos de bem-estar/retenção | ideia | [pesquisa de concorrente](../pedagogy/DUOLINGO_TEARDOWN_REVIEW.md); não confundir com I-020/I-021 já registrados |
| I-028 | 09/12/2026 | Pergunta natural sobre meio de transporte no Deserto e falas contextualizadas | aprovada (prévia de catálogo) | [Deserto](../game/DESERT_MAP_ART.md); após desert.transport autorizado, persistência/eligibilidade e consentimento |
| I-029 | anterior a 09/12/2026 | NPCs de apoio: bibliotecário, exploradora, mensageiro, guardião, comerciante, criatura misteriosa e músico | ideia | [NPCs](../game/NPC_CATALOG.md); não confundir funções conceituais com NPCs existentes |
| I-030 | 09/12/2026 | Remover documentação obsoleta da árvore ativa, preservar decisões, evidências e histórico de modificações | em execução | 0.3 / [padrão documental](../standards/DOCUMENTATION_STANDARD.md) |

| I-031 | 09/12/2026 | Otimizar desempenho real sem desfazer refatorações recentes nem mudar pedagogia (pedido Gui) | implementada (parcial) | 0.3 / [auditoria](../technical/PERFORMANCE_AUDIT.md), medir tráfego e dispositivos antes de novas mudanças |

| I-032 | 09/12/2026 | Base de criação de jogos inspirada na Nintendo e nos oito pilares pedagógicos; pedido Gui para documentar seções 1 e 2 | implementada (contrato) | G04-2 / [base de design](../game/MINIGAME_DESIGN_FOUNDATION.md); aprovação individual e testes de jogos futuros |

| I-033 | 09/12/2026 | Mercado das Palavras, inspirado na dinâmica de Overcooked; pedidos auditivos e ação contextual | aprovada (conceito) | G04-2 / [catálogo](../game/MINIGAMES_CATALOG.md); ficha, aprovação de implementação e validação |
| I-034 | 09/12/2026 | Ecos da Floresta, sequência auditiva estilo Genius; Gui rejeitou expressamente | rejeitada | [decisão](../game/MINIGAMES_CATALOG.md); não retomar sem nova aprovação |
| I-035 | 09/12/2026 | Portas Encantadas, teste de Einstein simplificado com pistas orais | aprovada (conceito) | G04-2 / [catálogo](../game/MINIGAMES_CATALOG.md); ficha, aprovação de implementação e validação |
| I-036 | 09/12/2026 | Correio dos Viajantes, instruções e entregas; Gui rejeitou expressamente | rejeitada | [decisão](../game/MINIGAMES_CATALOG.md); não retomar sem nova aprovação |
| I-037 | 09/12/2026 | Ponte das Respostas: básico estruturado sem LLM obrigatório, expansão livre avançada condicionada à avaliação semântica confiável | aprovada (conceito) | [catálogo](../game/MINIGAMES_CATALOG.md); ficha, autorização futura de implementação e validação |
| I-038 | 09/12/2026 | Runas da Memória, pares e recuperação posterior | aprovada (conceito) | G04-2 / [catálogo](../game/MINIGAMES_CATALOG.md); ficha, aprovação de implementação e validação |
| I-039 | 09/12/2026 | Rádio dos Ecos: ouvir e reproduzir frase completa sem ler; Gui aprovou retransmissão de mensagens e sugeriu filtro sonoro de rádio | aprovada (conceito) | [catálogo](../game/MINIGAMES_CATALOG.md); ficha, validação de inteligibilidade/ASR e autorização futura, não desenvolver |
| I-040 | 09/12/2026 | Detetive de Lexoland: interrogatórios com perguntas predefinidas, inspiração Ace Attorney, preferência por níveis avançados | aprovada (conceito) | [catálogo](../game/MINIGAMES_CATALOG.md); ficha, autorização futura de implementação e validação |
| I-041 | 09/12/2026 | Corrente da Memória: expansão acumulativa em ordem natural, novos adjetivos ensinados antes da recuperação | aprovada (conceito) | [catálogo](../game/MINIGAMES_CATALOG.md); ficha, autorização futura de implementação e validação |
| I-042 | 09/12/2026 | Palavras cruzadas com pistas faladas e adaptação ortográfica | aprovada (conceito) | G04-2 / [catálogo](../game/MINIGAMES_CATALOG.md); ficha, aprovação de implementação e validação |
| I-043 | 09/12/2026 | Comunidade assíncrona do salão: desafios, mensagens, áudios, categorias e pontos para autor e resolvedor; moderação prévia | aprovada (conceito) | [catálogo](../game/MINIGAMES_CATALOG.md); ficha, autorização futura de implementação e validação |
| I-044 | 09/12/2026 | Pontuação acumulativa que só cresce no Salão de Jogos, sem perda por erro | aprovada (princípio) | [economia](../game/REWARDS_ECONOMY.md); regras e implementação pendentes |
| I-045 | 09/12/2026 | Jogos somente no Salão; regras de ouro confirmadas; sem centelhas lúdicas espalhadas no mapa | implementada (contrato) | [base](../game/MINIGAME_DESIGN_FOUNDATION.md); preservar segredos pedagógicos existentes |
| I-046 | 09/12/2026 | Livro A Arte de Aprender Idiomas, guia do Lexo; criador confirmou documentar para futuro | aprovada (conceito) | [proposta editorial](../game/LIBRARY_EDITORIAL_DESIGN.md); sem autorar, evitar estatística universal 90% |

| I-047 | 09/12/2026 | Medalhas e recordes pessoais opcionais do salão | ideia | [economia](../game/REWARDS_ECONOMY.md); pensar no futuro, sem implementação |

| I-048 | 09/12/2026 | Mercador Misterioso: descrever objeto sem dizer seu nome, improvisar e reformular; Gui aprovou | aprovada (conceito) | [catálogo](../game/MINIGAMES_CATALOG.md); ficha, avaliação semântica e autorização futura |
| I-049 | 09/12/2026 | Laboratório dos Sons: discriminar palavras e sons parecidos, prosódia e inteligibilidade; Gui aprovou | aprovada (conceito) | [catálogo](../game/MINIGAMES_CATALOG.md); ficha, áudio validado e autorização futura |
| I-050 | 09/12/2026 | Fechar catálogo de dez jogos, expansões do ponto 5 e cobertura dos quatro eixos de Nation/CEFR (ponto 6), auditoria de lacunas como referência | aprovada (planejamento documentado) | G04-2 / [auditoria](../game/MINIGAMES_CATALOG.md), sem implementação nem gate cumprido; iniciar apenas por novo pedido |

| I-051 | 09/12/2026 | IA nativa automática como padrão, sem seleção de IA ou transporte externo no caminho principal; preservar fallback | aprovada (implementação parcial) | [ADR-0018](../decisions/0018-native-ai-default-and-commercial-cost-gate.md), preparação automática e chat Studio, demais superfícies pendentes |
| I-052 | 09/12/2026 | Não regenerar áudio existente por troca de modelo Fish | aprovada (regra já existente no curso) | [Fish](../technical/FISH_AUDIO.md), cache dinâmico futuro |
| I-053 | 09/12/2026 | Desenvolvimento owner-only sem cotas de conversa; Studio mede consumo e gate obrigatório comercial antes de 1.0 | aprovada (parcialmente implementada) | [piloto](../technical/NATIVE_AI_PILOT.md), [gate G09/G10](../releases/COMMERCIAL_READINESS.md) |

Entradas agrupam catálogos históricos; se uma mecânica for discutida individualmente, atribuir ID próprio e vincular ao grupo. Não presumir que todas são ideias do criador nem que foram aprovadas.

| I-054 | 09/12/2026 | WhatsLexo: nome oficial, entrada junto ao Lexo em Aventura; conversa focada em idiomas, respostas curtas e filtros antiabuso | implementada (piloto do proprietário; ASR condicionado, voz real gated) | [contrato chat](../technical/LEXO_CHAT_AND_MEMORY.md) |
| I-055 | 10/12/2026 | Ensino por frequência e utilidade; verbos de várias palavras nas aulas, consolidação temática e jogos existentes como prática | aprovada (planejamento) | [inventário e critérios](../pedagogy/EN_MULTIWORD_VERBS.md); não cria jogo novo nem muda currículo ativo |
| I-056 | 10/12/2026 | Primeiro livro graduado original O viajante perdido, roteiro ilustrado Pre-A1 e instrução Work | implementada em código/Studio; validação humana pendente | G03-4 / [ficha](../game/LIBRARY_EDITORIAL_DESIGN.md#primeiro-livro--o-viajante-perdido-i-056); verificar repertório, arte, direitos e leitor |
| I-057 | 10/12/2026 | Questionário opcional de compreensão após leitura, apoio PT/EN e imersão progressiva conforme competência | implementada para livro A0 com apoio PT/EN; progressão futura pendente | [final do livro](../game/LIBRARY_EDITORIAL_DESIGN.md#final-do-livro-i-057); sem avaliação curricular |

| I-058 | 10/12/2026 | Livro em dupla página, glossário interativo, revisar expressão no motor existente, coleção pessoal, avaliação de dificuldade para curadoria, audiolivro com elenco recorrente de ~10 papéis | implementada parcialmente (leitor/rating/prática); elenco futuro | [complementos](../game/LIBRARY_EDITORIAL_DESIGN.md#complementos-aprovados--produção-do-primeiro-livro-10122026); releitura sem ajuda ainda proposta; nenhuma voz contratada |
| I-059 | 10/12/2026 | Primeiro curta original Lexoland Um copo de água, roteiro/elementos/cue sheet e pesquisa de mídia externa | aprovada (preparação solicitada, não produção) | [roteiro](../game/OPTIONAL_ROOM_EXPERIENCE.md#primeiro-curta-original-lexoland-i-059--roteiro-de-produção-10122026); produção Claude/Fish, licenças e player pendentes |
| I-060 | 10/12/2026 | Antecipar reconhecimento/recombinação de perguntas para leitura e conversação, progressão EN/ES Ilha/Vila | aprovada (alvos curriculares planejados; autoria pendente) | G03-2/G03-4 / [auditoria](../pedagogy/ISLAND_CORE_AUDIT.md); não alterar avaliações antigas |
| I-061 | 10/12/2026 | Layout variável por livro e 2–3 vozes para papéis frequentes; preservar primeiro livro e rating | aprovada (direção editorial) | [biblioteca](../game/LIBRARY_EDITORIAL_DESIGN.md); casting futuro |
| I-062 | 10/12/2026 | Dois vídeos VOA no cinema, classificação por fases | implementada (curadoria Studio, não reprodução) | G04-2 / [cinema](../game/OPTIONAL_ROOM_EXPERIENCE.md); direitos individuais, mídia e legenda pendentes |

| I-063 | 10/12/2026 | Resgatar um animal ao concluir cada mundo; refúgio permanente que ganha habitantes, música e vida; coleção com silhuetas e perfis no alvo; diálogos ramificados por repertório demonstrado, escrita e IA seletiva | motor inicial Etapa 4 em Studio; Lexovila não ativa | [Constituição](../01_PROJECT_CHARTER.md), [Lexovila e roteiro](../game/NPC_CATALOG.md), [progressão](../pedagogy/LEXO_LANGUAGE_PROGRESSION.md); nome localizado, ilha lazy-loaded, elenco v1; preservar island.boss e gates; sem combate obrigatório, grind, pressa, manutenção ou dependência de IA |
| I-064 | 10/12/2026 | WhatsLexo descoberto ao tocar no mascote; conversar naturalmente sobre temas legítimos, usar oportunidades linguísticas em vez de redirecionar à aula; auditar falsos positivos e falhas técnicas | implementação parcial em main, teste/deploy pendentes | complementa I-054; [contrato](../technical/LEXO_CHAT_AND_MEMORY.md), [gate comercial](../releases/COMMERCIAL_READINESS.md); conservar moderação, memória consentida, limites, fallback e piloto owner-only |

10/12/2026 — Benchmark documental para I-063/I-064 (sem teste autenticado nos concorrentes): [Eva AI](https://apps.apple.com/pt/app/eva-ai-english-tutor/id6788889279) anuncia texto gratuito e voz Premium, sem quota textual publicada; [EWA](https://business.appewa.com/features) oferece prática IA por cenário, sem limite de chat consumidor verificado; [Busuu](https://help.busuu.com/hc/en-us/articles/21862192336402-What-are-Busuu-Conversations-and-how-can-they-help-me-learn-a-language) usa objetivos por cenário e tentativas gratuitas limitadas; [Talkpal](https://talkpal.ai/pricing/) anuncia 10 minutos/dia no Basic; [Speak](https://www.speak.com/blog/the-architecture-behind-ai-tutor-call) descreve chamadas abertas de 10 minutos; [Duolingo 03/11/2026](https://www.sec.gov/Archives/edgar/data/1562088/000162828026069474/q3fy26duolingo9-30x26share.htm) anuncia migração do Video Call ilimitado para Super até fim de 2026. Adaptar separação entre diálogo contextual autoral sem custo marginal de IA e chat livre limitado por orçamento real, não copiar conteúdo; testar naturalidade, retenção/transferência sem ajuda e falsas recusas. Código atual permite tópicos adequados, mas redirecionamento genérico é compartilhado por bloqueio local, moderação e validação de saída; causa da experiência relatada ainda não reproduzida. Nenhum novo gate, custo, acesso público ou mudança de código autorizado por este registro.

10/12/2026 — Gui aprovou antecipar os três espaços e desenvolver Caça ao Som como primeiro minigame. [Regras](../game/WORLD_OPTIONAL_SPACES.md) e [ficha do jogo](../game/MINIGAMES_CATALOG.md#caça-ao-som--aprovado-para-implementação-em-10122026). Implementado em código, CI e validação humana pendentes; não substituir Mercador paralelo.

### I-063–I-066 — fechamento da Etapa 1, 10/12/2026
| ID | Data | Ideia / origem | Status | Dependências |
|---|---|---|---|---|
| I-065 | 10/12/2026 | Cânone de Lexo: família, infância, viagens, aprendizado de idiomas, passado, gostos, amizades, humor e consistência entre idiomas/chat; cão adotado localizado; atlas por país | cânone seletivo parcial em código; atlas draft | [cânone](../game/COMPANION_PROPOSAL.md), [atlas](../game/LEXO_TRAVEL_ATLAS.md); validar cultura e integração Etapas 3/4 |
| I-066 | 10/12/2026 | Catálogo de campos pessoais Studio, slots/cache incremental e orçamento diário de IA consciente/automática; pesquisa concorrência e consumo por aluno | catálogo/planejador em código; persistência, geração e cotas pendentes | [memória](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md), [gate comercial](../releases/COMMERCIAL_READINESS.md) |
Lexovila e história opcionais; resgate conquista significativa. Convite voluntário após Guardião da Ilha, primeira visita cinematográfica pulável com título, vinheta, música em camadas e ! no primeiro habitante; álbum em ordem editorial não cronológica. Perfil descobrível com ações informações/conversar, fatos permanentemente recuperáveis após elegibilidade, relações narrativas influenciáveis, dia/noite e variáveis autorais. Nomes localizados; elenco v1 e melhor amigo final definidos por delegação. Controle pessoal bilíngue e adição manual discreta aprovados, sem alterar consentimento. Direção WhatsLexo textual natural, áudio de entrada; chamada de voz futura. Ver [contrato e roteiro numerado](../game/NPC_CATALOG.md), [Guardião](../standards/WORLD_CREATION_STANDARD.md), [chat](../technical/LEXO_CHAT_AND_MEMORY.md), [memória](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md). Etapa 1 concluída documentalmente; Etapa 2 é próxima nesta frente. Sem código, release, gastos ou gates novos.

10/12/2026 — Gui delegou elenco, gostos, relações e biografia completa. Acrescentados campos inicialmente indefinidos e influência narrativa sem IA, família e passado sem tragédias, 195 aventuras e gostos regionais separados dos globais; [atlas](../game/LEXO_TRAVEL_ATLAS.md) ainda rascunho cultural, verificar fontes por campo antes de publicar, sem inventar memes/artistas ausentes. Identidade dos Guardiões permanece em discussão, não substituir motor obrigatório. Etapa 1 ampliada documentalmente, sem custo/código/release; próxima etapa 2.

10/12/2026 — Gui aprovou Guardiões das Runas (conceito, não arte final ou ativação), pediu recuperação seletiva de fatos, nomes familiares localizados, localização gramatical de país e humor por público, rejeitou meme do bilhete como padrão. [Entrega Etapa 3](../technical/PERSONALISATION_STAGE_3.md). I-063–I-066 permanecem com dependências descritas; preservar ética e gates.

10/12/2026 — Gui determinou CTA direto para revisão personalizada após Guardião, correção de mídia Opus, gênero correto dos nomes em cada idioma e orçamento automático invisível ao aluno. [Etapa 4](../game/NPC_DIALOGUE_IMPLEMENTATION.md) integra motor inicial e Studio, sem ativar resgates/IA/mundos. I-063/I-066: manter dependências e limites.


| I-067 | 10/12/2026 | Gui: unificar os dois botões do cabeçalho numa engrenagem que abre configurações, nova aventura e saída | implementada em código; CI e aparelho pendentes | G03-3 / [Design](../game/DESIGN_SYSTEM.md); preservar troca de aventura e Studio autorizado, sem mudar gates |

| I-068 | 10/12/2026 | Gui: contexto visual progressivo, textos mínimos, fala/escuta prioritárias também no desafio, pacote de falas Lexo por fase; testar só Cumprimentos antes de replicar | implementada em prévia; validação humana, oral livre e release pendentes | G03-2/G03-3 / [Aula-modelo](../pedagogy/REFERENCE_LESSON.md) e [contrato](../pedagogy/LESSON_AUTHORING_CONTRACT.md); sem extras ou avanço ao mundo 2 |

| I-069 | 10/12/2026 | Gui: dois objetivos diários guiados e sincronizados, atalho de revisão no mapa, orientação única do Lexo após primeira aula, sem tutorial | implementado em código, validação pendente; integração de retenção por evidência ainda parcial | [Jornada diária](../game/GUIDED_DAILY_JOURNEY.md); G03-3; não modificar gates |

| I-070 | 10/12/2026 | Gui: vídeo por palavra/frase nova, fallback temporário rastreável, aula inicial mais leve conforme evidência, auditoria do motor e revisão cumulativa | cobertura e adaptação preview implementadas; curadoria/validação e domínio cumulativo formal pendentes | [mídia](../technical/EXTERNAL_MEDIA.md), [aula](../pedagogy/REFERENCE_LESSON.md), [revisão](../pedagogy/REVIEW_ENGINE.md) |

| I-071 | 11/12/2026 | Gui: implementar domínio cumulativo, completar vídeos da aula 1; tolerar sotaque temporário com marcação explícita | incremento de domínio e inventário implementado; validação e lacunas de vídeo pendentes | [Revisão](../pedagogy/REVIEW_ENGINE.md), [Mídia](../technical/EXTERNAL_MEDIA.md) |

| I-072 | 11/12/2026 | Gui: fila Studio de vídeos externos com link e aprovação humana simples, incorporar após validação | fila de links implementada; persistência e incorporação automática pendentes | [mídia](../technical/EXTERNAL_MEDIA.md) |

| I-073 | 11/12/2026 | Gui: Guardiões com áudio→áudio, narrativa e resgate breve, zoom out, desbloqueio visual; Lexo personalizado por fatos e perguntas no alvo com resposta livre; histórico de feedback sem expiração | contratos e prévias/ajustes implementados; servidor/resgate/slots de IA pendentes; extras aguardam aprovação | [Guardião](../game/GUARDIAN_CONVERSATION_AND_CINEMATICS.md), [personalização](../technical/PERSONALISATION_STAGE_3.md) |

| I-074 | 12/12/2026 | Gui: identidade permanente de páginas, Lexo contextual e feedback específico, vídeos por expressão, diálogo espontâneo/cumulativo e chunks, adaptação por evidência, desafio único e motor oral central, revisão unificada, métricas por nível/coorte com exclusão de testes, acervo Fish cacheado | direção aprovada; implementação e validação pendentes | G03-2/G03-3 / [contrato](../pedagogy/LESSON_AUTHORING_CONTRACT.md), [aula-modelo](../pedagogy/REFERENCE_LESSON.md), [analytics](../technical/ANALYTICS.md), [áudio](../technical/FISH_AUDIO.md); validar Cumprimentos, migrar legado sem apagar progresso; replicar para todos mundos |

13/12/2026 — I-074 refinada: checklist autoral verificável e correção iterativa, biblioteca de modelos jogáveis com aprovação por versão, suporte integral a novas línguas/interfaces, dublagem seletiva, curadoria nativa e organização do Studio; [plano consolidado](LESSON_CONSOLIDATION_PLAN.md). Inspiração futura (ideia, não implementação): conversa com Lexo e habitantes da Lexovila inspirada em Video Call, com objetivos/skills, reação e continuidade, sem chat obrigatório, métricas de aprendizagem e orçamento. Incorporar em I-064 e I-063 sem novo recurso aprovado automaticamente.


## Expansão futura de acervos — pedidos de Gui, 13/12/2026
| ID | Data | Ideia / origem | Status | Marco / dependências |
|---|---|---|---|---|
| I-075 | 13/12/2026 | Gui: adicionar clássicos e livros de outros autores à Biblioteca quando o aluno demonstrar repertório para ler; versões graduadas e integrais | aprovada para planejamento; produção futura | [biblioteca](../game/LIBRARY_EDITORIAL_DESIGN.md); I-009/I-012/I-056–058; direitos por edição/idioma/território, auditoria curricular e leitor escalável |
| I-076 | 13/12/2026 | Gui/Tainara: espaço/evento musical opcional, ouvir com letra sincronizada e completar lacunas em dificuldades progressivas; músicas antigas ganham novas atividades conforme repertório; novas músicas são descobertas ao avançar | discussão; planejamento registrado, não implementação | [espaços opcionais](../game/WORLD_OPTIONAL_SPACES.md); definir localização e nome, conteúdo, licenças de letra/composição/gravação, timing, acessibilidade, custo e aprovar protótipo |
| I-077 | 13/12/2026 | Gui: 15.º modelo oficial, identificação auditiva contextual, revisão cumulativa em frases naturais; conservar 14 modelos com objetivos distintos | implementada em catálogo e prévia; integração curricular gradual pendente | [contrato](../pedagogy/LESSON_AUTHORING_CONTRACT.md); testes, áudio autorizado e uso após ensino; não libera aulas |


| I-078 | 13/12/2026 | Gui: escolher narração mais lenta desde a primeira escuta em livros e vídeos | implementada em código; CI/dispositivo pendentes | [biblioteca](../game/LIBRARY_EDITORIAL_DESIGN.md); controle compartilhado 1×/0,85×/0,7×, sem alterar acervo |
| I-079 | 14/12/2026 | Gui: cronograma central até B2/1.0, ordem dos mundos, quantidades editoriais, destino obrigatório de todas as ideias e próxima ação atualizada após cada entrega | implementada documentalmente; metas recomendadas, execução pendente | [cronograma mestre](MILESTONES.md#cronograma-mestre-de-execução-até-10--14122026); preservar gates e aprovações |
