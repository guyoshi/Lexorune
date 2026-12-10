# Inventário de conteúdo por fase — auditoria 2026-12-07

> **Status e autoridade (09/12/2026):** Índice e método do inventário editorial; formas, famílias e sentidos não são medidas intercambiáveis. Para criar mundo, gere a vista a partir do arquivo por mundo/idioma, [contrato](LESSON_AUTHORING_CONTRACT.md) e [frequência](FREQUENCY_AND_REGISTER.md). Status de 07/12 é histórico. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/47754c5ded0ec35af0a57fa35e30e5aed4a98bec/docs/pedagogy/PHASE_CONTENT_LEDGER.md).


Planejamento, não publicação. Mantém as 12 fases ativas da Ilha e o grafo de desbloqueio. As formas escritas incluem flexões, chunks e variantes: **não são contagens de famílias/lemmas**. Os 4.000 alvos receptivos internos B2 permanecem um orçamento, não preenchimento comprovado. A frequência, os sentidos, as licenças de fontes e a cobertura de fala natural devem ser auditados antes de autorar cada mundo.

- [Inglês: inventário legível por fase](PHASE_CONTENT_EN.md)
- [Espanhol: inventário legível por fase](PHASE_CONTENT_ES.md)

## Consulta por mundo

Executar `node scripts/curriculum-view.mjs en ledger island` (ou `es`, `plan`, outro ID; `all` apenas para auditoria integral). Fonte única em [catálogo de mundos](../../curriculum/worlds/catalog.json) e worlds/<NN-slug>/<idioma>.json. A saída não é persistida; não editar Markdown duplicado. Campos comuns em shared, primeiras alocações e retomadas em ledger, âncoras específicas em plan. As contagens globais estão no catálogo.

## Resultado e limites

134 fases EN, 136 ES, 15 mundos, 46 macrocompetências. 1.466 formas EN e 1.471 ES, 384 e 399 retomadas explícitas respectivamente. 74 EN e 72 ES entradas antes restritas a checkpoints foram realocadas. Zero formas explicitamente novas nos checkpoints. Não equivale ao vocabulário de 4.000 famílias/lemmas pretendido. A produção original, o áudio, a avaliação de fala, o teste humano longitudinal e o preenchimento do orçamento por nível continuam em aberto. Priorizar a Ilha, completar seu conteúdo e aferir antes de criar todos os demais mundos.

## Critérios de saída

[Plano estruturado de avaliação por nível](../../curriculum/planning/level-exit-checkpoints.json). Cada nível possui tarefas novas de escuta, leitura, fala, escrita, interação e mediação, ancoradas em objetivos comunicativos. Rubricas e tarefas paralelas propostas, não certificado CEFR. Cada fase deve testar recuperação e transferência em contexto novo; não contabilizar XP, seleção ou reconhecimento de fala como fluência.

## Comparação de referência

CEFR Companion Volume (Council of Europe): descritores de ação, recepção, produção, interação e mediação, não uma lista obrigatória de gramática ou palavras. British Council/EAQUALS Core Inventory for General English: referência de sequência gramatical, funções e léxico; sequências distintas podem funcionar, mas prever contato inicial com passado e comparações em A1, antes da sistematização A2. PCIC do Instituto Cervantes: referência de inventários específicos de espanhol, especialmente tratamento, concordância, ser/estar, clíticos, tempos, subjuntivo e variantes. O inventário atual não foi cruzado item a item com corpus ou todos os descritores oficiais. Foram acrescentados focos editoriais de soletração/numerais, contato inicial com passado/comparação, aspectos temporais EN e ensino local das formas do subjuntivo necessárias em ES; não foram alterados os IDs/gates ativos.

Fontes: https://www.coe.int/en/web/common-european-framework-reference-languages ; https://www.eaquals.org/resources/the-british-council-eaquals-core-inventory-for-general-english/ ; https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/indice.htm .

## Regra de autoramento

Consultar o inventário e o orçamento de LEVEL_READINESS.md antes de propor conteúdo. Toda unidade nova recebe identificação de lema/sentido/forma, prioridade/fonte/licença, fase inicial, retomadas espaçadas, variantes, tarefa e evidência por modalidade. O registro de primeira alocação é editorial: verificar caminhos alternativos antes de tratar uma forma como conhecida. Se o aluno ainda não aprendeu um pré-requisito, ensinar localmente antes de avaliar. Reutilizar blocos em novas funções e temas; não repetir a mesma aula. Se a carga real não couber, subdividir em microaulas sem inflar a contagem de fases.


### 2026-12-07 — vocabulário cumulativo e reinício voluntário
- Exercícios de combinação só elegíveis quando todos os chunks requeridos têm evidência de descoberta ou acerto em prática ordinária na variante atual. O modelo deve conter somente formas canônicas desses chunks; exceções explícitas são nomes fictícios Leo/Eva e a adaptação de artigo espanhol el mapa, explicada antes da prática. Distratores rearranjam as mesmas palavras. Não confundir exposição com domínio; revisão de dificuldades continua prioritária. Banco atual: 15 modelos por variante, 60 no total. Aplicar a mesma regra ao autorar novas fases: ensinar primeiro vocabulário novo e função/forma, recombinar repertório crescente, explicar mudanças gramaticais e nunca exigir palavras desconhecidas em avaliação. Sem novos mundos, mudanças de IDs ou áudio pago.
- Configurações → Recomeçar do zero → Zerar todos os dados. Confirmação explícita digitada ZERAR (RESET em EN), aviso permanente e cancelamento. RPC autenticada e restrita ao próprio uid, confirmação validada no servidor; migração 20261207220131 aplicada. Apaga perfil, aventuras e dependências em cascata e conexões locais Drive/GitHub, mantém auth.users/login e conteúdo global. Limpa cache local da conta/aventuras e preferências do aparelho, recarrega para onboarding. Não apaga arquivos de terceiros, backups ou caches de outros aparelhos; revogação externa é separada. Nenhum dado real foi resetado. Regressão SQL com duas contas sintéticas e rollback passou: confirmação inválida não apaga, escopo/cascata, preservação da segunda conta e login, idempotência e bloqueio anon. Testes/build/audit do commit 8b7b5a4 no run 47929484080 com etapas aprovadas; publicação Cloudflare e teste de interface autenticada em navegador/aparelhos ainda não confirmados.



## Guia de vocabulário por mundo — decisão 10/12/2026

A consulta `node scripts/curriculum-view.mjs en vocabulary forest` (es para espanhol, all para os 15 mundos) mostra em lista única as formas novas do mundo, retomadas, estado de autoria por fase e exigências obrigatórias de atividades opcionais, quando registradas. É projeção gerada dos JSONs existentes, sem duplicação. `newForms` são alvos editoriais a reconciliar por sentido, núcleo, reforço ou extra no autoramento; não são lista de domínio nem classificação final de todas as palavras. Não equiparar forma/chunk a lema, não declarar lista completa de 4.000 famílias. As formas necessárias às atividades opcionais têm prioridade obrigatória explícita: registrar em `ledger.requiredBeforeOptionalActivities` do mundo de prazo, por variante e significado, verificar ensino/prática nas aulas normais e evidência elegível antes de cobrar a ação; sem alteração automática de gate ou inclusão nas contagens históricas. Se necessário antecipar a introdução para mundo anterior, referenciar a origem sem duplicar primeira alocação. Enquanto inventário do jogo ou autoramento estiver incompleto, restringir pedidos aos itens elegíveis, não introduzir núcleo no tutorial do jogo. Primeiro registro: I-033 (Floresta, antes de forest.likes) para EN/ES, com ovo, chop/fry/fridge e pedidos curtos; lista completa de alimentos/receitas ainda depende do protótipo. A alocação em fases individuais fica para o autoramento dos mundos.
