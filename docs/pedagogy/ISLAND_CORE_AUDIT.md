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
