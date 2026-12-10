# NPCs

> **Status e autoridade (09/12/2026):** Catálogo conceitual de NPCs; nomes/funções são ideias, não lista de NPCs publicados. Lexo é companheiro permanente, guardiões e NPCs distintos. Repertório elegível e aprendizagem antes da narrativa. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/f2bd178555ff1830591d7f344fa527b24b4c4b7c/docs/game/NPC_CATALOG.md).

Bibliotecário (revisão), Exploradora (rotas), Mensageiro (escuta), Guardião (chefes), Comerciante (situações/expressões), Criatura misteriosa (sons), músico (escuta). Diálogos graduais: instrução de apoio, depois idioma-alvo conhecido. Feedback breve de palavra descoberta e registro na biblioteca; domínio só por evidência.


## I-063 — Santuário e habitantes: direção aprovada em 10/12/2026, especificação evolutiva
Status: conceito e regras abaixo aprovados pelo criador; implementação não iniciada nesta entrega. Nome, elenco final, cânone pessoal do Lexo, ciclos de tempo, alcance das relações e detalhes de UX ainda sujeitos a decisão. Santuário é rótulo provisório, ID estável sanctuary; nomes de lugar e personagens em catálogo localizado, nunca chaves de progresso. IDs internos por espécie (ex. rabbit, owl), independentes do nome no idioma-alvo; se duas personagens da mesma espécie, sufixo estável. Nomes, trocadilhos e humor adaptados ao alvo e variantes, não mera tradução literal. Lexo permanece marca/identidade oficial. Espécies propostas abaixo não são elenco fechado.

### Narrativa e autonomia
Habitantes viviam juntos, partiram para explorar Lexoland e não retornaram, presos por Guardiões. Revelar organicamente: sem prólogo obrigatório sobre resgate; breve pista em aula/encontro pertinente antes do primeiro Guardião, descoberta do primeiro animal no encontro e dos demais após a conquista. Um ou dois balões por momento; aprendizagem permanece principal. Guardião comprova objetivo comunicativo próprio do mundo; ver [protocolo obrigatório](../standards/WORLD_CREATION_STANDARD.md). Resgate idempotente por aventura/locale, servidor confirma conclusão conforme gates; não por clique, IA ou compra. Não rebaixar progresso legado; migração/resgate de aprovados deve respeitar evidência existente e regras aprovadas, não inventar domínio. Definir tratamento de nivelamento futuro sem falsificar resgates.

### Ambiente e navegação
- Pixel art original simples, ilha ampla explorável por câmera/pan de toque, praias, árvores, floresta, casas e caminhos; cada habitante tem casa, zonas preferidas, caminhada e idle. Sem manutenção, fome, grind, punição, moedas ou simulação física complexa. A população, elementos e música evoluem por resgates; sprites/tile layers reutilizáveis, sem 3D pesado. Work produzirá arte conforme contrato futuro, não nesta documentação.
- Navegação inferior: Aventura/Mapa/Santuário/Mochila; Configurações na engrenagem superior. Entrada do Santuário exibe ação Entrar; após confirmação/ação explícita, módulo em tela cheia, apenas seta voltar como controle de navegação persistente (controles contextuais de diálogo/coleção quando necessários). Voltar abre confirmação de saída; cancelar permanece; confirmar restaura tela anterior. Desmontar/suspender cena principal e seus loops durante exploração; carregar código/assets sob demanda, regiões/objetos visíveis, liberar timers, áudio e listeners ao sair; restaurar estado sem perder progresso. Navegação por teclado, foco, leitor de tela, reduced motion e alternativa acessível de habitantes, não depender de câmera ou gesto.
- Toque abre diálogo; ! fixo para assunto relevante, pulsante acessível para mensagem muito importante, não criar urgência falsa. Emoções/emoji breves sobre NPC com alternativa textual, sem depender de cor/animação. Coleção com silhueta e ??? antes do resgate; não revelar nome/perfil futuro. Perfil e diálogos no alvo conforme compreensão, ajuda/glossário e áudio autoral quando disponível.
- Proposta técnica: duas faixas visuais (dia/noite) derivadas do relógio local, tint/overlay e poucas rotinas/falas específicas; opcional depois do piloto, sem relógio acelerado, clima ou agenda complexa. Nunca fechar diálogos/animais por horário: tocar casa/atalho deve permitir contato. Mudanças de fuso ou ausência não geram perda. Decisão final pendente.

### Diálogos e relações
- Motor determinístico autoral, grafos versionados, nós/arestas estáveis, várias escolhas comunicativamente válidas, condições por evidência e estado narrativo, glossário por chunk/sentido/variante, escrita opcional com aliases validados ou feedback neutro; não fingir avaliação semântica livre. IA usada para autoria por agentes, não a cada interação do aluno. Contexto pessoal estruturado por templates, detalhes livres apenas via slots/cache autorizados conforme [memória](WORLD_ARRIVAL_AND_MEMORY_CONSENT.md).
- Primeiros habitantes podem falar apoio e introduzir expressão clicável; novos e antigos aumentam imersão por compreensão demonstrada. Palavra nova opcional glossada, não domínio nem pré-requisito oculto. Histórias pessoais liberadas por repertório real (ex. passado). Não forçar escolhas pessoais como gabarito; narrativa e evidência separadas.
- Três estados separados: memória pessoal consentida global, evidência pedagógica por aventura/locale, variáveis ficcionais por aventura/locale (escolhas, encontros, relações), sem persistir conversa bruta. NPCs podem lembrar escolhas narrativas e comentar contradições leves, sem humilhar ou expor dados privados. Relações autorais (amigos, casal, afinidades e desentendimentos leves, inclusive espécies diferentes), sem conteúdo sexual, estereótipo, capacitismo, insulto identitário ou humilhação de aparência/corpo. Family-friendly; não tratar como autorização de coleta de dados de menores.
- Cenas entre NPCs pré-programadas por IDs, pré-requisitos, participantes, ponto de encontro e gatilho (nova chegada, fase, escolha, evento, proximidade). Ao abrir cena, posicionar participantes ou trazer outro próximo; não programar todas as combinações possíveis. Cenas podem convidar jogador a escolher/opinar e alterar uma variável limitada (ex. dupla de amigos, próxima cena); sem simulação social emergente complexa. Não bloquear diálogo por posição/horário. Relações fixas autorais primeiro; influência limitada depois de testar. Novos moradores podem gerar falas de boas-vindas nos antigos.
- Studio: catálogo por personagem, espécie/ID, locale, mundo, tema, prerequisitos por item/modalidade, emoção/voz, flags, relação, trigger, slot de personalização, texto, glossário, aliases e fallback. Visualizar grafo, pesquisar/filtrar, editar/importar com revisão, simular perfil/progresso, detectar nós órfãos/inacessíveis, ciclos sem saída, IDs duplicados, dependências futuras, traduções faltantes, repetição e cobertura. Não editar evidência do aluno. Publicação versionada e revisada; consultar/alterar por ID sem duplicar conteúdo. Testes quatro variantes, consentimento, replay/retomada, idempotência e desempenho.
- Ao criar/revisar QUALQUER mundo: novo habitante, expandir repertório/novas árvores de TODOS os anteriores pertinentes, revisar incompatibilidades e humor/nomes regionais, relações/cenas, atualizar catálogo e testes. Registrar explicitamente novos nós/IDs e ausência justificada quando não houver novas conversas relevantes. Nenhuma IA pode considerar mundo completo sem essa ficha; enquanto motor não implementado, produzir especificação/slots sem liberar nem inventar evidência.

### Elenco inicial proposto (não aprovado individualmente)
| Mundo/ID | Espécie/ID sugerido | EN / ES provisórios | Temas |
|---|---|---|---|
| island | rabbit | Oliver / Olivio | primeiras interações, ajuda, amizade |
| village | dog | Charlie / Chispa | família, casa, identidade, profissões |
| forest | squirrel | Hazel / Avellana | rotina, horários, lazer, música |
| city | cat | Milo / Miga | comida, compras, serviços |
| desert | camel | Sahara / Duna | viagens, direções, transporte |
| mountains | goat | Alpine / Bruma | passado, experiências, narrativas |
| future | butterfly | Nova / Alba | planos, convites, sonhos |
| ocean | otter | Finn / Nado | cultura, opiniões, recomendações |
| kingdom | beaver | Baxter / Astilla | reparos, instruções, problemas |
| crossroads | wolf | Ash / Ceniza | imprevistos, hipóteses, negociação |
| ruins | elephant | Atlas / Memorio | memória, história, relatos |
| harbour | parrot | Piper / Palique | trabalho, entrevistas, notícias |
| workshop | octopus | Octavia / Octavio | tecnologia, projetos, processos |
| debate | raven | Raven / Cuervo | perspectivas, argumentação |
| observatory | owl | Orion / Orión | ciência, síntese, ideias |
Lexo pode visitar o Santuário desde o início como companheiro, não conta como resgate; relações e presença inicial ainda a confirmar. Nomes de UI do local candidatos: Santuário/Sanctuary/Santuario; Vila das Runas/Runehaven/Villa Runa; Toca & Cia./Critter Cove/Animaldea; Ilha dos Laços/Bond Bay/Isla de los Lazos. Nenhum nome novo aprovado.

### Sequência de construção (proposta)
1. Contratos comuns Guardião, catálogo, perfil canônico Lexo e slots de memória; definir nome/arte/elenco e cenas iniciais.
2. Em paralelo corrigir WhatsLexo, implementar/validar personalização contextual e diagnóstico de IA sem ampliar acesso; ver [chat](../technical/LEXO_CHAT_AND_MEMORY.md).
3. Motor Guardião e prova da Ilha, alinhados à auditoria curricular G03-2; testar falhas/retomada e resgate.
4. Motor de diálogos local e Studio com fixtures e testes, coleção e persistência/RLS. Arte modular pixel art em Work pode avançar após contrato de medidas/tiles/âncoras.
5. Entrada/shell isolado, cena navegável, primeiro habitante, música, interação e integração; piloto sem custo marginal de IA.
6. Slots/cache autorizados, instrumentação e primeira personalização; cena dupla só após dois moradores disponíveis em preview; dia/noite e relações influenciáveis depois de núcleo estável.
7. Testes reais, privacidade, desempenho, acessibilidade, migração e gates; expansão por mundo; versão conforme marcos cumulativos. Não promover 0.3 apenas por Santuário.
