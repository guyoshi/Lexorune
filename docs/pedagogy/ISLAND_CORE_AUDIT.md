# Auditoria do núcleo da Ilha — triagem editorial G03-2
Status: proposta de alocação por unidade, 09/12/2026, base 30e351989165d5826f6b22791dd3e0657318a259. Não é novo currículo publicado, alteração de gate, certificação de Pre-A1 ou comprovação de eficácia. O [contrato de autoria](LESSON_AUTHORING_CONTRACT.md) é vinculante; esta auditoria registra decisões editoriais preliminares para revisão e integração, sem autorização de ampliar escopo ou liberar a Vila.

## Fonte de trabalho
- [Auditoria EN](../../curriculum/worlds/01-island/audit-en.json) e [auditoria ES](../../curriculum/worlds/01-island/audit-es.json): 203 registros por língua, incluindo 39 chunks centrais, 64 suplementares, 100 prioritários. Quatro variantes (812 instâncias de referência; não são 812 sentidos independentes ou auditorias humanas).
- IDs de núcleo referenciam src/lib/worlds/island/content.ts; suplementares e suas variantes em src/lib/island-lexical.ts; prioritários e âncoras em src/lib/priority-frequency.ts, ranking em [high-frequency-100](../../curriculum/planning/high-frequency-100.json). Não copiar textos de modelos no inventário de decisões; consultar fonte quando editar. Os planos por mundo ficam em curriculum/worlds.
- Cada registro contém origem/ID, fase atual, decisão proposta, fase recomendada, razão, perfil de evidência e alertas quando identificados. As formas prioritárias têm coincidências literais do núcleo por variante, explicações contextuais (scaffolds) e coincidência com forma do suplemento. Coincidência não comprova equivalência de sentido; alias não prova ensino. Campo directOral identifica apenas uso direto de chunk nas missões fixas, não competência oral demonstrada.
- Critérios: utilidade comunicativa Pre-A1, dependências, fase de gramática, significado/registro do modelo e redundância semântica. Não empurrar todos os 100 para a Ilha. As categorias são hipóteses editoriais por unidade; justificativas comuns podem ser compartilhadas por um grupo de função semelhante.

| Decisão proposta | EN | ES | Significado |
|---|---:|---:|---|
| Núcleo existente | 39 | 39 | Manter blocos centrais, verificar qualidade e evidência |
| Núcleo Ilha a integrar | 48 | 51 | Introduzir em percurso obrigatório, em microaulas adequadas |
| Reforço | 31 | 30 | Recombinar/revisar função conhecida; validar sentido e aliases, não duplicar meta |
| Núcleo posterior | 81 | 82 | Ensinar em fase futura indicada, nunca como requisito antes do ensino |
| Extra genuíno | 4 | 1 | Registro conversacional complementar ou reconhecimento de variante informal, sem gate |
| Total | 203 | 203 | Registros, não lemas, palavras aprendidas ou contagem final de novos alvos |

Não fundir IDs/recibos de reforço. O núcleo proposto de 87 EN/90 ES é uma soma de registros, não quantidade de formas distintas. Fases posteriores são destinos editoriais propostos, não alterações nos arquivos de planejamento nem autorização de criação. Revisar se a carga cabe nas sessões e microaulas, se algum alvo precisa ser antecipado ou se é suficiente ensinar um bloco completo.

## Evidências e lacunas reais
| Perfil | Presença no código | O que falta |
|---|---|---|
| core-guided | descoberta/repetição, escuta/seleção e recuperação escrita; transfer/retention com prompts próprios nas fases de introdução; 13 dos 39 chunks referenciados diretamente nas 12 missões orais fixas (incluindo reutilizações); tarefas de leitura e síntese separadas | ampliar ou comprovar transferência oral/receptiva em função dos objetivos, contexto/variantes, evidência real e retenção humana; uma missão pode cobrir mais competências indiretamente, não deduzir 26 ausências totais |
| lexical-optional | 64 itens por variante, modelo/áudio disponível conforme aparelho, reconhecimento por significado, escrita, tentativa lesson_review_attempts; revisão prevista | fluxo só após aprovação e dentro de Mais opções; não prova aprendizagem obrigatória, aplicação espontânea, escuta avaliada ou retenção real |
| priority-optional-cloze | 100 formas por variante, mesma prática opcional, cloze do modelo; todas contêm forma no exemplo; 31 EN/28 ES com ocorrência literal e explicação em pelo menos uma variante do núcleo | cloze de frase conhecida não é transferência; ensinar usos, não só a palavra, e separar produção/recepção. Não inferir generalização a outros sentidos ou flexões |

## Achados prioritários de revisão
- O menu atual em IslandStudy.tsx exige approval para abrir LexicalPractice, cuja interface declara vocabulário extra sem efeito na aprovação. Esta é a lacuna estrutural do G03-2. Não resolver apenas movendo botões: planejar ensino e avaliação servidor/cliente versionados, sem revogar recibos antigos ou bloquear alunos existentes retroativamente.
- EN: to em Nice to meet you (infinitivo) não comprova destino; like em I'd like não comprova gostar; that de repetição não comprova demonstrativo distante. Got em have got é escolha regional. Gonna consta como reconhecimento informal no planejamento, mas LexicalPractice permite/exige escrita se o aluno seguir o conjunto; separar modalidade e impedir que esse registro vire produção obrigatória.
- ES: sólo/solo representam o mesmo sentido limitativo no banco, com IDs e ranks separados; preservar memória e grafia permitida, evitar contar dois conhecimentos. Si/sí, tu/tú, el/él, esta/está, como/cómo e que/qué precisam permanecer distintos. Modelo de cuando (Llama cuando llegues) usa subjuntivo; não cobrar essa estrutura antes de ensiná-la, substituir exemplo inicial ou manter para fase apropriada.
- Suplementares: hunger/thirst/temperature EN e tener hambre/sed/frío/calor ES exigem blocos diferentes; uno/un no modelo numeral, Good night versus Buenas noches, surname/last name, favour/favor, bolígrafo/pluma e zumo/jugo exigem revisão de sentido, gênero e contexto. Evitar ensinar exemplo de pedido com gramática desconhecida e depois cobrá-la. Bye tem gloss PT “Até logo” no modelo Goodbye/Adiós; distinguir despedida neutra e promessa de reencontro.
- Esses alertas não são todas as possíveis falhas: 40 registros EN e 46 ES têm reviewFlags, alguns são compartilhados entre línguas e precisam apenas de revisão na pertinente. Nenhum gabarito foi alterado.

## Referências pedagógicas verificadas nesta triagem
Consulta 09/12/2026: [descritores CEFR](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search), [British Council/Eaquals](https://www.teachingenglish.org.uk/publications/case-studies-insights-and-research/british-council-eaquals-core-inventory-general), [PCIC](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/indice.htm). Pre-A1 prioriza expressões elementares e informação simples; inventários EN/ES ajudam a organizar funções/gramática, não prescrevem ordem exata do Lexorune. Ranking existente de OpenSubtitles é aproximação; não houve cruzamento de cada forma com corpus oral regional nem teste de concorrentes nesta triagem. Antes de autorar, revisar frequência/sentido/registro com fontes e falantes e aplicar [benchmark de sistema e conteúdo](../standards/BENCHMARK_STANDARD.md). Não alegar que estas fontes validam todas as escolhas editoriais.

## Próxima unidade
1. Resolver alertas semânticos/regionais e validar alocação por sentido, corpus e objetivo; mapear pré-requisitos do modelo palavra a palavra, inclusive antecipações nas fases e no Lexo. Preparar matriz de ensino → escuta/recuperação → transferência oral/escrita/receptiva → retenção.
2. Desenhar integração incremental do núcleo por fase, começando greet/courtesy/repair; medir carga diária e reutilizar motor. Manter revisão prévia e vida real/criação/desafio na ordem do contrato; não exigir 87/90 registros em uma sessão nem criar microarquivos por frase.
3. Auditar chaves/recibos de servidor e rotas/versão antes de alterar gates; propor migração que preserve aprovação/progresso existente. Testes quatro variantes, UI PT/EN, áudio e transferência. Só depois de integrar e avaliar com evidência adequada concluir G03-2. Vila segue desativada.

## Revisão aprofundada 01 — greet, courtesy, repair (09/12/2026)
Status: revisão documental e proposta de integração, não alteração de runtime. Fontes lidas nesta unidade: audit-en/es.json, src/lib/worlds/island/content.ts (chunks, aliases e assessment), src/lib/island-lexical.ts e src/lib/priority-frequency.ts. O link da conversa compartilhada não abriu neste ambiente; a main e o handoff vigente governam a continuidade. Sem teste físico, execução de CI, corpus regional quantitativo ou validação por falantes. Não mudar contagens/IDs de triagem por esta nota.

### Matriz de alocação por ID e sentido
| Fase | Núcleo vigente (IDs core) | Candidatos obrigatórios suplementares | Frequência a integrar | Reforço limitado / extra |
|---|---|---|---|---|
| greet | hello, morning, bye | afternoon, night, day | — | EN freq-064 good; extras freq-050 oh, freq-056 yeah, freq-095 hey. ES freq-088 hola; extra freq-050 bueno |
| courtesy | thanks, please, excuse, sorry | favour, moment, wait | EN freq-075 okay | EN freq-001 you, freq-002 i; ES freq-010 lo, freq-012 por, freq-070 gracias |
| repair | understand, repeat, slowly, meaning | word, sentence, question, answer, speak, listen | ES freq-015 una, freq-071 vez | EN freq-029 can; ES freq-013 qué, freq-027 eso |

11 core + 12 suplementares + 1 prioritário EN / 2 ES = 24/25 registros candidatos obrigatórios, não 24/25 competências independentes. As âncoras de frequência antigas não são ordem de ensino. Não puxar friend/today/tomorrow para greet, enter/pass/permission para courtesy como palavras livres, nem os itens de repair destinados a help, need, have e mundos posteriores. Preservar cada ID e memória. Os candidatos abaixo especificam usos limitados, não todos os sentidos das formas.

### Revisão linguística e pré-requisitos
| ID | Modelo de ensino proposto EN / ES | Pré-requisito, limite e avaliação |
|---|---|---|
| hello, morning | Hello / Hola; Good morning / Buenos días | ensinar resposta a cumprimento; não inferir todo o adjetivo good ou plural espanhol |
| bye | Goodbye / Adiós; Bye / Adiós | gloss PT neutro “Tchau / Adeus (despedida)” em vez de impor Até logo. Hasta luego é alternativa contextual; não equivalência universal nem promessa obrigatória de reencontro |
| afternoon | Good afternoon / Buenas tardes | bloco fixo e cena de chegada à tarde; sem traduzir evening como sinônimo universal |
| night | Good night / Buenas noches | despedida ao fim do dia ou antes de dormir; ES também na chegada à noite. Lacuna EN: Good evening para chegada; propor exposição e prática explícitas antes de exigir distinção; não adicionar ID silenciosamente |
| day | Have a good day / Que tengas un buen día | fórmula de despedida, não posse ou domínio de subjuntivo. Ensinar bloco inteiro sem cobrar flexão; se carga excessiva, dividir em microaula da mesma fase |
| thanks, please | Thank you / Gracias; Please / Por favor | gratidão e cortesia como atos; you objeto em thanks; i introduzido em sorry, não paradigma; por fórmula, não todos os usos; gracias/hola sem duplicar meta |
| excuse, sorry | Excuse me / Disculpe ou Perdón; Sorry / Lo siento ou Perdón | três cenas distintas: chamar atenção, passar, reparar um acidente. Con permiso é adequado para passagem, não alias irrestrito de chamar atenção. Perdón legítimo em mais de um contexto; não usar mesma resposta como distractor incorreto nem exigir uma forma única. Preservar recibos históricos |
| favour | Can you do me a favour? / ¿Me haces un favor? (familiar), ¿Me hace un favor? (cortês) | substituir modelo isolado “A favour, please” por pedido natural. en-US favor, en-GB favour; ensinar frase fixa com intenção antes de pedir produção. Não exigir conjugação ou generalizar can/do/me antes do ensino |
| moment | One moment, please / Un momento, por favor | ensinar one/un como parte do bloco; não exigir números/artigos como paradigmas |
| wait | Wait, please / Espera, por favor; Espere, por favor | esperar é lema, espera/espere são formas de tratamento. Ensinar contraste de registro por contexto, reconhecer ambas; não cobrar imperativo livre |
| EN freq-075 | Okay, thank you | aceitação + agradecimento já ensinado; aceitar OK/okay conforme escrita; não supor concordância para toda interjeição |
| understand, repeat, slowly, meaning | I don't understand / No entiendo; Can you repeat that, please? / ¿Puedes repetirlo, por favor?; More slowly, please / Más despacio, por favor; What does that mean? / ¿Qué significa eso? | ensinar os quatro pedidos como blocos. Can em pedido, qué interrogativo (não que conjunção), eso contextual; lo em Lo siento não comprova todos os objetos; explicitar contraste sem antecipar gramática |
| word | What does this word mean? / ¿Qué significa esta palabra? | substituir EN What is this word? quando a intenção for significado; ensinar this word/esta palabra como bloco com apoio; não exigir demonstrativos gerais antes de identify |
| sentence | Repeat the sentence, please / Repite la frase, por favor; Repita la frase, por favor | frase/sentence em contexto pedagógico; apresentar the/la e imperativo como blocos; não exigir paradigma |
| question | A question, please / Una pregunta, por favor | ensinar artigo+substantivo; permite ES freq-015, sem alegar domínio de gênero de palavras novas |
| answer | The answer / La respuesta; após apresentação What's the answer? / ¿Cuál es la respuesta? | primeiro reconhecer o rótulo; ensinar pergunta fixa antes de recuperar. Qual/cuál e concordância não são metas gerais aqui |
| speak | Speak more slowly, please / Habla más despacio, por favor; Hable más despacio, por favor | recombinar slowly + verbo explicitamente ensinado; aceitar registro de tratamento coerente |
| listen | Listen, please / Escucha, por favor; Escuche, por favor | compreensão de instrução como competência receptiva, depois produção em papel de interlocutor; não marcar escuta pelo simples playback |
| ES freq-071 | Otra vez, por favor | ensinar otra vez como pedido de repetição; não exigir domínio de otra ou uso temporal livre |

Verificar também lacuna de resposta ao agradecimento (You're welcome / De nada), por auditoria do restante do banco, antes de decidir ID/alocação. Não adicionar novas competências ou mudar gates por esta revisão. Extra informal oh/yeah/hey/bueno não ganha gate; yeah no modelo atual antecipa I'm fine e hey antecipa How are you? (fase state); usar só formas ensinadas em contexto receptivo ou adiar descoberta. Não impor produção de interjeições.

### Sequência e matriz de evidência para autoria
Manter a ordem oficial greet → courtesy → name → repair, não mover name ou suprimir pré-requisitos. Microaulas são segmentos retomáveis do percurso, não fases adicionais no mapa. Hipótese para piloto de 15/30 min: 2–3 segmentos por fase, 3–4 alvos contextualizados por segmento, continuar outro dia se necessário; medir tempo e esforço reais, sem cronômetro coercivo. Ações essenciais seguem a tela principal e não ficam no !/Mais opções.
| Fase | Aula: apresentar, ouvir/repetir, reconhecer, recuperar sem modelo | Vida real e criação | Desafio independente | Revisão ≥24h |
|---|---|---|---|---|
| greet | chegada neutra/manhã; tarde/noite e despedida; contraste de intenção em cena | chegar a uma recepção no fim do dia e sair mais tarde, usando expressões ensinadas; combinar cumprimento + despedida quando elegível | novo lugar/horário sem tradução nem resposta na tela; distinguir chegada de saída | nova situação com horário distinto; alternar escuta contextual e produção sem modelo |
| courtesy | gratidão/pedido; atenção vs desculpa; favor/espera/momento e aceitação EN | pedir um instante a alguém que ajuda, agradecer; usar combinação de dois blocos previamente ensinados | responder a acidente ou chamar desconhecido em situação inédita; aceitar alternativas legítimas por função | alternar cenas, não repetir prompt literal; separar fala, escrita e reconhecimento |
| repair | não entender/repetir/devagar; significado/palavra/frase; pergunta/resposta/escutar/falar e outra vez ES | interlocutor fala rápido; aluno escolhe pedir repetição ou redução de velocidade, depois pergunta significado; combinação com por favor já ensinado | novo áudio com interrupção contextual, resposta sem modelo; instrução simples a parceiro usando bloco ensinado | pedir reparação em contexto novo e interpretar instrução ou pedido ouvido |

A tarefa de vida real acontece antes de Crie frases; desafio não reutiliza o prompt de ensino. A celebração fica na posição do contrato. Em cada fase, produzir fixtures PT/EN de contexto e quatro variantes-alvo; apoio explícito após tentativa fica distinto de produção independente. Sem áudio/mic disponível oferecer caminho acessível e registrar modalidade realmente observada, não conceder evidência oral fictícia. Nenhum gabarito desta matriz foi implantado.

### Plano técnico de integração versionada (a implementar após inspeção)
1. Inspecionar chaves de rotas e recibos SQL atuais, catálogo/coleção, motor compartilhado e estado da jornada. Definir manifest por fase e locale, distinguir IDs legados e novos alvos; não reaproveitar um ID histórico com sentido incompatível.
2. Criar percurso incremental em nova versão compatível com rota/recibos existentes, incluindo exposição antes de qualquer avaliação. Para aluno legado, preservar aprovações e oferecer percurso guiado de lacunas sem invalidar fases já aprovadas; não marcar novas competências automaticamente. Especificar regra exata de migração e RLS antes de executar.
3. Validar inventário, todos os alvos, aliases contextualizados, ausência de alvo futuro nos modelos cobrados, retomada, revelação da coleção, fila FSRS e prova de transferência/retensão. Testar quatro variantes e duas interfaces; SQL/cliente devem concordar. Verificar no celular/desktop e com alunos reais; sem prova de fala por ASR lexical, sem declaração de Pre-A1.
4. Primeira entrega de código: greet; depois courtesy; depois repair, com regressão a cada incremento. Preservar name e demais fases e Vila desativada. Próximo bloco editorial: demais registros do núcleo e suas alocações; não aumentar versão antes de todos gates 0.3.

### Benchmark de conteúdo e sistema (consulta documental em 09/12/2026)
- [British Council, A1 speaking](https://learnenglish.britishcouncil.org/free-resources/speaking/a1) e [Checking understanding](https://learnenglish.britishcouncil.org/free-resources/speaking/a1/checking-understanding): exposição contextual, escuta e ensaio de expressões úteis. Adaptar sequência com recuperação independente, não copiar exercícios. Não é teste de eficácia nem inventário Pre-A1.
- [Instituto Cervantes, PCIC](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/indice.htm) e [MCER, funções sociais](https://cvc.cervantes.es/ensenanza/biblioteca_ele/marco/cap_05_07.htm): atos de contato e cortesia, não lista exata de fases; sustenta avaliar intenção e não traduções isoladas.
- [Cambridge, greetings/farewells](https://dictionary.cambridge.org/pt/gramatica/british-grammar/greetings-and-farewells-hello-goodbye-happy-new-year) e [favour/favor](https://dictionary.cambridge.org/dictionary/english/do-a-favour): distinção de chegada/saída e grafia regional. Sem validação quantitativa de frequência por variante.
- [Busuu, descrição de speaking practice](https://help.busuu.com/hc/en-gb/articles/19367617005970-Mastering-language-skills-through-speaking-practice): exemplo ouvido antes da produção. Adaptar modelagem e feedback claro dentro da ação única; não copiar interface nem contratar IA ou inferir nota fonética confiável. Foi leitura de documentação do produto, não teste do aplicativo ou dos planos de preço. Privacidade, offline e desempenho não avaliados.
- Custo novo zero nesta etapa documental. Comparar depois com dados de prática/retensão; referências não certificam resultados do Lexorune.
