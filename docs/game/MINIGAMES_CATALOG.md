# Catálogo de jogos — conceitos e decisões

> **Status e autoridade (09/12/2026):** Catálogo histórico de propostas abaixo e decisões de conceito em 09/12/2026. Entusiasmo/aprovação de conceito não equivale à aprovação de uma ficha de implementação completa, custos, liberação ou prova de eficácia. A aprovação de espaços de jogos não aprova suas mecânicas. Consultar [espaços](WORLD_OPTIONAL_SPACES.md) para localização e [protocolo](../standards/WORLD_CREATION_STANDARD.md) para critérios. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/f2bd178555ff1830591d7f344fa527b24b4c4b7c/docs/game/MINIGAMES_CATALOG.md).

| Jogo | Mecânica / aprendizagem |
|---|---|
| Memória Encantada | Pares palavra/imagem/emoji, depois recuperação sem pistas |
| Ponte das Palavras | Ordenar blocos, depois produzir frase |
| Caverna dos Ecos | Discriminar áudio/pares mínimos |
| Corrida dos Exploradores | Respostas avançam percurso, não penalizar lentidão |
| Mercado Maluco | Comprar itens por instrução |
| Oficina de Frases | Reparar erros |
| Labirinto dos Sinônimos | Alternativas adequadas em contexto |
| Dragão dos Sons | Percepção/reprodução fonética |
| Pergaminho Perdido | Leitura e pistas |
| Portal dos Diálogos | Respostas contextualizadas |
| Jardim dos Caracteres | Kana e outras escritas |
| Melodia Misteriosa | Completar letra original/licenciada |
| Torre dos Números | Preços, horários, numerais |
| Detetive Linguístico | Interpretar diálogos |
| Alquimia das Palavras | Formação e transformação |
Antes de propor, criar ou revisar um jogo: seguir a [base obrigatória de design e ficha de validação](MINIGAME_DESIGN_FOUNDATION.md). Começar com 1–3 aprovados; não fazer todos indiscriminadamente.


08/12/2026 — Direção refinada pelo criador: cenários de vida real não limitados ao bioma; 12 ilustrações locais dos desafios orais implementadas (arte existente + SVG original, sem fotos externas; catálogo allowlist para futura IA, sem geração paga). Postais: proposta editorial detalhada em curriculum/planning/cultural-postcard-editorial.json e docs/game/WORLD_OPTIONAL_SPACES.md: 30 slots EN e 30 ES, 2 por mundo, objetivos, fase-pai real, prop e fontes candidatas ainda não validadas individualmente. Biblioteca Mundo 2, proposta jogos Mundo 3/cinema Mundo 4, expansões sem duplicar coleções; cenário passivo → interativo após requisito e retorno ao mapa, sem pop ou espera arbitrária, uma novidade opcional por visita. 3 ramos adultos A2/B1/B2, quatro variantes com listas preliminares, 18+ autodeclarado e opt-in desligado por padrão fora do onboarding; filtro servidor/lojas/cache/revisão isolada obrigatório antes de habilitar. Nenhuma fase cultural, jogo, cinema, biblioteca ou conteúdo adulto ativado. Frequência progressiva e registro natural documentados em docs/pedagogy/FREQUENCY_AND_REGISTER.md, japonês futuro, sem lista inventada além das 100 iniciais. Correções de grafia já implementadas na 918544ba (CI aprovado); diferenças de persistência mantidas explícitas. Versão 0.1.1 mantida, sugere-se não mudar até validar alpha. Testes e deploy visual a conferir.

## Seleção e refinamento pelo criador — 09/12/2026
Fonte: conversa sobre ideias de jogos, retorno numerado de Gui. Conceitos aceitos e discussões abaixo; nomes provisórios. Não há instrução para programar todos imediatamente. Reconciliar a lista anterior: os conceitos equivalentes são candidatos a evoluir, não jogos duplicados automaticamente. Seguir [base obrigatória](MINIGAME_DESIGN_FOUNDATION.md), repertório realmente ensinado, quatro variantes quando elegíveis, aprovação de ficha individual, evidência de retenção e teste humano. Todos os jogos ficam exclusivamente no Salão de Jogos; cenário interno de um jogo não é o mapa principal.

| ID | Jogo | Decisão de conceito | Mecânica e próxima validação |
|---|---|---|---|
| I-033 | Mercado das Palavras (evolução de Mercado Maluco) | aprovado, entusiasmo explícito; referência Overcooked | Clientes fazem pedidos falados; pegar, preparar e entregar produtos corretos. Começar com 1 pedido e poucos itens ensinados, sem tempo obrigatório. Variar quantidades, pedidos, vozes, alterações e cenários (café/loja/hotel). Depois, movimento simultâneo opcional. Prototipar 60–180 s, mouse/toque/teclado, áudio/replay, sem penalidade de latência. |
| I-034 | Ecos da Floresta | discussão: Gui pediu explicação | Sequência crescente de sons/expressões associadas a criaturas, reproduzir a sequência oralmente ou selecionar fontes; sem confundir seleção com produção. Referência Simon/Genius. Comparar com Corrente da Memória e Orquestra, manter só se tiver identidade pedagógica própria. |
| I-035 | Portas Encantadas | aprovado com refinamento: teste de Einstein simplificado | Ouvir pistas e deduzir porta/objeto/pessoa; começar com 3 portas, cor/animal, avançar para relações e negação. Validador de solução única; replay e ajuda; resposta por ação. |
| I-036 | Correio dos Viajantes | discussão: Gui pediu exemplo prático | Receber instrução falada, memorizar destino, navegar num pequeno cenário próprio e entregar pacote; depois múltiplas encomendas ou instruções encadeadas; diálogo de entrega opcional. Distinguir de Mercado e Portas por memória de instruções/navegação. |
| I-037 | Ponte das Respostas | conceito positivo, viabilidade em discussão | Guardião pergunta, resposta oral ilumina trecho. Perguntas fechadas ou estruturas/slots com variantes autoradas; ASR converte em texto e validação determinística, sem LLM pago obrigatório. Resposta realmente aberta exigiria avaliação semântica mais robusta. ASR indisponível, divergente ou inconclusivo não é erro do aluno; alternativa acessível com modalidade separada. Não inferir qualidade fonética de transcrição. |
| I-038 | Runas da Memória (Memória Encantada) | aprovado | Pares auditivo-imagem, escrito-imagem, pergunta-resposta, expressão-situação; depois recuperação sem cartas. Baralhar e alimentar com itens elegíveis de revisão, registrar modalidade real. |
| I-039 | Orquestra dos Ecos | discussão: Gui pediu exemplo prático | Escutar expressão natural, acompanhar acentos/ritmo tocando, reproduzir e comparar com referência; marcações de tempo autoradas, não inventar análise fonética. Não reduzir a jogo de batida sem escuta/compreensão. |
| I-040 | Detetive de Lexoland | aprovado com refinamento do Gui | Ouvir depoimentos dos NPCs, repetir/selecionar perguntas conforme nível, comparar pistas e escolher culpado quando considerar suficiente. Casos autorados, dedução única demonstrável, sem acusar com base apenas em estereótipos ou contradição insuficiente. |
| I-041 | Corrente da Memória | aprovado como ideia do Gui, substitui Pescaria das Expressões | Memória acumulativa/relativa: ouvir e reproduzir expressão anterior, acrescentando palavra/estrutura em posição natural. Ex.: Red → A red dog → A big red dog → A lovely big red dog → A lovely big old red dog. Posteriormente frases: I eat → I eat bread → I eat bread every morning → I eat bread every morning before work. O exemplo original de Gui é RED, RED DOG, BIG RED DOG, BIG PRETTY RED DOG, BIG PRETTY TIRED RED DOG; ordem ajustada para o inglês natural, sem tratar convenção como regra absoluta. Adaptar às estruturas do idioma; não copiar ordem inglesa no espanhol. Usar palavras e gramática ensinadas; só mostrar nova informação em modo avançado. |
| I-042 | Palavras Cruzadas e Runas Perdidas | aprovado | Pistas preferencialmente faladas, também descrições e definições contextualizadas; palavras cruzadas/anagramas ortográficos. Adaptar ao sistema de escrita da língua. |

### Exemplos de interação para futura ficha
- Mercado: ouvir “Two apples, please”, recolher duas maçãs, entregar; cliente reage; mais tarde pedidos com negação e alterações. O idioma realiza uma ação real. Não copiar identidade visual nem conteúdo de Overcooked.
- Portas: ouvir “The treasure is not behind the red door” e “The dog is guarding the treasure”; três portas com animais distintos, única solução; validar as combinações antes de publicar.
- Correio: ouvir “Take this parcel to the woman who lives near the bridge. Her house has a yellow roof”, observar cenário e entregar; permitir replay, começar com vocabulário de direção simples; exemplos não autorizam nível fixo.
- Ponte: “Are you hungry?” aceita respostas afirmativas/negativas autoradas; “What's your name?” admite nome variável sem exigir dado real; a fala move a ponte, sem cronômetro obrigatório.
- Orquestra: “Can I have some water, please?” escutar → acompanhar acentos daquela gravação → reproduzir; não pontuar entonação sem método validado; oferecer replay e atividade acessível separada.
- Detetive: três suspeitos depõem sobre o desaparecimento de um bolo, horários e locais; testemunha ou pista independente confirma ação; escolher culpado e obter explicação. Uma contradição isolada não prova culpa.
- Corrente: mostrar/escutar uma descrição por rodada; ocultar antes de tentar recuperar; no modo avançado ouvir só a informação nova, reconstruir estrutura inteira. Erro dá apoio e nova tentativa. Não exigir sequências artificialmente longas em conversação real.

### Direção inicial de prototipagem (proposta)
Começar pelo Mercado (preferência forte de Gui), com escopo pequeno e recursos compartilhados de áudio/revisão; Runas como segunda candidata de baixo risco e Portas ou Corrente como terceira. Depois avaliar Correio, Detetive, Ponte, Orquestra e Ecos conforme viabilidade. Palavras cruzadas permanecem no plano editorial. Não antecipar ensino nem liberar coleção/mundo por teste. Arte/nomes/ordem final e critérios de pontuação por partida ainda sujeitos a ficha e aprovação.

## Interações sociais no Salão — proposta derivada da ideia de Gui (I-043)
Gui propôs que um jogador crie pergunta e resposta, outro tente adivinhar, ambos recebam pontos se houver acerto; também mensagens e áudios reutilizáveis por outros. Aprovação para explorar conceito, não implementar ainda. Fluxo proposto: criar desafio em idioma/nível → validar formato/alternativas aceitas → fila de moderação (incluindo texto, transcrição e áudio quando aplicável) → publicar sob pseudônimo → outro jogador resolve → verificação de resposta → registrar pontuação idempotente para ambos. Começar assíncrono, texto estruturado/perguntas curadas e banco de desafios editoriais claramente identificados; nunca fingir que NPC é usuário real. Partida nunca depende de alguém estar online. Desafios com respostas múltiplas exigem alternativas autoradas ou revisão, não rejeitar resposta semanticamente correta por formato.

Outras ideias propostas: adivinhar objeto descrito, identificar expressão falada, completar frase, resolver desafio de áudio gravado, cadeia de frases cooperativa; correções comunitárias opcionais inspiradas no Busuu em etapa futura, sem chat aberto, sem promessa de resposta rápida. Moderação humana/automática em camadas, não apenas filtro NSFW; também assédio, dados pessoais, links, spam, direitos autorais, áudio, exposição de menores, denúncia/bloqueio, consentimento e retirada. Política/idade, permissões e proteção de gravações precisam ser aprovadas antes de piloto; priorizar adulto opt-in, sem envio automático de dados externos. Limites de abuso, idempotência, não pontuar autocorreção, contas cúmplices ou desafio repetido; não incentivar farming. Pontuação do salão segue [economia](REWARDS_ECONOMY.md). Propor ficha separada e validar volume/moderação antes de interação pública.

### Referências complementares (verificadas em 09/12/2026)
- Cambridge English Grammar Today: https://dictionary.cambridge.org/grammar/british-grammar/adjectives-order e British Council: https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/adjective-order — ordem usual, não absoluta; adaptar por idioma e corpus.
- MDN SpeechRecognition: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition — suporte variável e possível serviço remoto de reconhecimento; não prometer funcionamento offline ou processamento local universal. Reusar interfaces existentes conforme verificação de runtime, consentimento e fallback.
