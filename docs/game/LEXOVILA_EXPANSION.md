# Lexovila — Etapa 6, expansão da experiência
Status 10/12/2026: implementação parcial de expansão em Studio na main; nenhuma publicação de mundo, resgate, diálogo ou memória de aluno. 0.2.0. [Contrato](NPC_CATALOG.md), [motor](NPC_DIALOGUE_IMPLEMENTATION.md), [runtime](LEXOVILA_RUNTIME.md), [arte Work](LEXOVILA_ART_PROTOTYPE.md).

## Entregue
- Segundo morador Charlie/Chispín (dog), exclusivamente por simulação do segundo resgate no Studio. Estado por variante/aventura sintética permanece ao sair/reentrar. Work mantém responsabilidade pela arte; a [entrega visual posterior](LEXOVILA_ART_DELIVERY.md) substituiu o marcador provisório por sprite SVG e casa/rota, e permite testar todos os 15 moradores no Studio. Revisão humana de aspecto e interiores pendentes. Cena de encontro usa centro de âncoras, não teleporte/caminhada cinematográfica definitiva.
- Dois encontros autorais opcionais iniciais: scene.village.welcome (Oliver e Charlie reencontram-se depois dos cumprimentos), scene.village.activity (ler, desenhar ou ambos); resultado autoral condicionado à opção, somente após evidência forest.routine. Seleção não altera domínio nem dados pessoais, fechar não consome; estado deriva amizade confirmada pelo reencontro, atividade em comum só após ouvir a consequência posterior. Não define melhor amigo automaticamente, sem medidor/XP/obrigação. Fichas e álbum disponíveis a qualquer hora, inclusive via alternativa acessível; cenas por ícone contextual ou álbum. Outros três encontros candidatos existentes (comida/reencontro/projeto) permanecem no catálogo, não ativados nesta prévia de dois moradores. Sem romance novo.
- Dia/noite usa relógio local, não localização/servidor: noite 21–06, manhã 06–12, dia 12–18, anoitecer 18–21 (provisório, não padrão cultural universal); uma única imagem com tint por CSS, sem alterar contraste de painéis. Horário manual apenas para teste Studio. Não altera elegibilidade de fala/descoberta, sem restrições por sono, fuso ou ausência. Saudação muda somente quando expressão é conhecida no contexto (em inglês Good evening ao encontrar, não Good night); espanhol e apoio localizados. Horas/falas não são prova de aprendizagem.
- Slots autorais: nome localizado de participante, contagem de moradores com singular/plural e guarda de evidência (village.home/alphabet), cumprimento por horário, interesse pessoal estrutural opcional (leisure.topic=reading/art, forest.likes, com consentimento simulado). Sem texto livre, sem chamada de IA, sem consulta ao perfil. Ausência/revogação/valor não reconhecido → fala genérica. Estado ficcional e interesse de aluno não se misturam. A ligação ao armazenamento pessoal autorizado, versões/revisões/cache e orçamento continua bloqueada pela Etapa 3.
- Novas falas de moradores anteriores por progressão: Oliver em Vila (contagem, reencontro) e Floresta (mapas/gostos), Charlie em Floresta (bola/gostos). Catálogo revision 2; 15 habitantes/105 fatos e 7 variáveis permanecem, IDs preservados. [Testes](../../tests/sanctuary-expansion.test.mjs) verificam as âncoras novas nos currículos EN/ES; não significam que todas as palavras foram ensinadas ou que conteúdo está pronto para alunos.

## Ficha obrigatória para cada novo mundo
A cada mundo, consultar currículo real EN/ES e variantes, inventariar todas as personagens anteriores, registrar as novas falas relevantes por residente, fases/itens e modalidade, glossário/fallback, cenas e referências a relações/descobertas. Quando não houver nova conversa pertinente, justificar por personagem; não gerar falas vazias para cumprir quantidade. Atualizar grafo, catálogo, validação de caminhos permanentes e testes; não confundir fase concluída com cada chunk dominado. Nenhuma descoberta dependerá de evento de tempo limitado ou escolha social. Estado de autor/editor é candidato até revisão humana e ativação autorizada.
| Mundo | Expansão atual / autoria futura |
|---|---|
| Ilha | Coelho, introdução e fatos candidatos existentes. |
| Vila | Charlie, dois encontros, contagem; piloto sintético implementado. |
| Floresta | Retomadas Oliver/Charlie e consequência da atividade; Hazel e sua árvore ainda candidata. |
| Cidade | Reusar conversa de comida de Milo e Oliver, expandir anteriores pertinentes. |
| Deserto | Viagens/direções, autoria de Sahara e retomadas anteriores pendentes. |
| Montanhas | Histórias/passado, autoria de Alina e retomadas anteriores pendentes. |
| Portal do Amanhã | Convites e planos, Nova e retomadas pendentes. |
| Oceano | Opiniões/mídia, Fiona e reencontro candidato com Milo, retomadas pendentes. |
| Reino | Instruções/projetos, Baxter e cena candidata com Nova, retomadas pendentes. |
| Encruzilhada | Escolhas e hipóteses, Ash e retomadas pendentes. |
| Ruínas | Memórias/narrativas, Atlas e retomadas pendentes. |
| Porto | Entrevistas/trabalho, Piper e retomadas pendentes. |
| Oficina | Invenções, Octavia e retomadas pendentes. |
| Debate | Perspectivas, Corbin e retomadas pendentes. |
| Observatório | Síntese, Orion e reencontro final sem spoiler, retomadas pendentes. |

A matriz não é a autoria integral dos 15 mundos nem lista de publicação. Quando a produção paralela do Work alterar layout/sprites, verificar novamente os contratos e preservar o trabalho. A arte final, a música em camadas e a sincronização real continuam Etapa 5.

## Evidências e limites
Etapa 5 browser isolado 48617208725 passou desktop/mobile em fixture. Etapa 6 commits ba4e689, 12e0a98, 6ae0e7c, da5e879, 39b8c3b: cenas, relógio, segundo morador, testes, correção de tipagem, slot pessoal sintético. Foundation 48619035158 508/508 testes, build falhou por tipo de path opcional; correção da5e879 confirmou Foundation 48619121267 e browser 48619121175 com sucesso. Browser 48619035230 passou desktop/mobile simulado com segundo morador e consequência. Verificações finais do código 39b8c3b: Foundation 48619281041 passou 509/509 testes, build, isolamento Studio/AudioAdmin e auditoria npm (zero vulnerabilidades); browser isolado 48619280774 passou desktop e mobile simulado. Studio browser 48619280826 public-smoke passou e synthetic-ui falhou no teste preexistente do Cinema vazio. A preferência estruturada foi validada por testes unitários, não por dados de aluno. A expectativa de Cinema vazio foi corrigida na [Etapa 7](LEXOVILA_VALIDATION.md). Sem mudanças nos binários visuais, dados de aluno, Supabase, deploy manual ou custo de IA. 
A [Etapa 7](LEXOVILA_VALIDATION.md) realizou validação parcial e documenta os resultados atuais, não promoção automática. Fechar dependências das Etapas 2–6: prova independente/oral e FK/SQL de resgate, RLS e persistência de estado, sync/multi-dispositivo, armazenamento pessoal e cotas/cache/telemetria, curadoria cultural, repertório de todas as variantes, assets/trilha, navegação real, teste físico/acessibilidade/privacidade e eficácia humana. Cumprir gates 0.3 existentes, manter Vila desativada e não declarar produção ou lançamento.
