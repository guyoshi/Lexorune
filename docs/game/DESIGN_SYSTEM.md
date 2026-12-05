# Design
Mobile-first, leve e responsivo. Menu: Continuar aventura predominante, Explorar mapa, Minha mochila, seletor de idioma, configurações. Mochila reúne conhecimentos, habilidades, coleção e progresso. Uma pergunta por tela no cadastro, opções prontas e campo livre orientado. Uma tarefa por tela de exercício, texto mínimo, ajuda sob demanda. Feedback: nova palavra/forma, tradução, exemplo opcional, confirmação curta; sons de acerto/erro/recompensa e animação configuráveis. Acessibilidade: contraste, teclado, leitor de tela, redução de movimento, sem dependência exclusiva de cor/áudio. Tema claro/escuro/auto nas superfícies sem apagar skins culturais. SVG/WebP/CSS leves, áudio compacto, licenças registradas. Marca centralizada.

Critério de usabilidade: criança de 8–9 anos consegue entender a tarefa e os botões sem instruções externas. Não confundir simplicidade da interface com público menor de idade. JSON oculto como detalhe técnico temporário, importação guiada.

Gate etapa 9: propor três direções visuais completas antes de implementar, com home, mapa, exercícios, NPCs, recompensa e mochila em mobile/desktop. Explicar vantagens, acessibilidade e desempenho; criador escolhe ou combina. Nenhuma paleta/arte definitiva sem aprovação.

Etapa 6 apenas UI funcional provisória; interface PT/EN selecionável. Aprovação de três propostas na etapa 9 permanece obrigatória.

Interface e explicações possuem uma configuração única; sem pergunta redundante por aventura. Missão externa em três ações, instruções técnicas opcionais.

Aprovação explícita do criador: Terras de Rune como base visual, paisagens naturais e diversidade cultural da Odisseia Encantada, cartografia e diários de Crônicas de Lexorune. Isométrico acolhedor, magia em ambientes vivos e claros, interface limpa; esta direção está aprovada, implementação definitiva ainda pendente. Onboarding: origem e residência por lista selecionável de países/territórios, busca opcional, sem digitação livre como resposta.

Onboarding: nome → idioma da interface e das explicações (escolha explícita PT/EN, tradução imediata, esclarecer que não é idioma-alvo) → origem/residência → língua materna → outros idiomas → IA. O idioma estudado vem no wizard de aventura. Conta existente mantém preferências e pode mudar nas configurações.

Revisão do onboarding aprovada pelo criador: nome → interface/explicações → origem/residência → outros idiomas → IA. Língua materna não é pergunta obrigatória: inferência conservadora pelo país de origem, nunca residência/interface; desconhecido em casos ambíguos/não suportados. Correção opcional em configurações. Preservar escolhas antigas já salvas; não confundir hipótese com fato.

0.0.7: Terras de Rune híbrida aplicada em código: superfícies claras/pergaminho/violeta, ouro, arte vetorial isométrica original com variações de telhado EN/ES, portal e bússola, logo atualizado, tema escuro/auto, layouts adaptáveis, mapa de 12 fases (só fase 1 jogável), navegador Aventura/Mapa/Mochila/Configurações, retrato do Guardião e medalha visual de prática (não recompensa de domínio). Nenhum minigame novo. Sem alegar WCAG conformidade antes de auditoria. Login com seleção explícita de idioma prevalece no perfil ao entrar; trocar interface no wizard de aventura preserva dados e persiste. Idioma global único.

## Direção visual adicional aprovada pelo criador
Priorizar ícones vetoriais consistentes, bandeiras + autônimo/região, mapas e cartões interativos, indicadores de progresso e estados visuais. Substituir rótulos longos por ícone + texto curto; manter nome acessível, foco, contraste, teclado, ajuda sob demanda e texto pedagógico essencial. Não depender apenas de cor ou emoji. Ações primárias inequívocas; interação de fase futura só inspeciona detalhes, não desbloqueia aula.

## ADR-0009 — Cartografia progressiva
Dois mapas: (1) mapa principal ilustrado com todos os mundos do currículo ativo da aventura, caminhos e portais originais, atual destacado, concluídos revisitáveis e bloqueados cinzentos com cadeado; distinguir não implementado de bloqueado por competência. (2) mapa local exclusivo do mundo atual, caminho orgânico integrado à paisagem com marcos circulares, câmera acompanha fase atual e revela apenas próxima imediata e percurso descoberto; não mostrar todas as futuras. Revisitar caminho anterior, sem spoilers. Ao terminar mundo retornar ao mapa principal para próximo mundo, após evidência e pack válido. Substituir grade provisória de quadradinhos como interface principal. Referência de navegação Super Mario World/Donkey Kong, sem copiar arte, marcas ou personagens. Teclado, foco, toque, contraste, estados acessíveis, reduced motion e alternativa linear só de fases reveladas. Visibilidade não concede desbloqueio; servidor decide.

ADR-0010: preservar bifurcações locais, caminhos equivalentes/obrigatórios, reforços e opcionais com convergência definida pelo currículo. Não liberar fases por animação nem revelar ramos futuros indiscriminadamente. Perguntas filhas opcionais em intervalos de sessões.

ADR-0011: mapa principal da jornada inicial mostra 15 mundos A0–B2, seis avançados ficam no catálogo futuro. Mapa local revela apenas a janela de fases imediatas, com caminhos de pré-requisitos; mapa não concede autorização.

Proposta do criador: companheiro recorrente como voz principal das aulas, balões, retrato, áudio opcional, narrativa simples e surpresas com valor pedagógico. Nome/arte pendentes; ver COMPANION_PROPOSAL.md. Não prejudicar acessibilidade ou progressão.

Rune aprovado como companheiro didático (nome definitivo, arte posterior); componente compartilhado de diálogo e feedback com monograma temporário. Priorizar a expressão alvo, instruções mínimas, texto/áudio acessíveis. História é suporte à prática e consistência, nunca quota de estudo; sem mecânicas coercivas.

ADR-0012: mapa local consome grafo da rota do idioma, usa ordem própria, quantidade dinâmica, fase autorizada pelo servidor. Mundos compartilhados. Rune apresenta exercícios e feedback; desafios escritos sem modelo. Mostrar acesso a pack quando faltante, preservar prática legada sem falso avanço.

ADR-0013: Rune usa alvo compreensível progressivamente; botão de ajuda/tradução com ícone e nome acessível, interface global permanece. Cultura real dentro dos mundos existentes. MCP guia visual Conectar > Estudar > Abrir IA > Enviar resultado > Voltar, estado pendente/em curso/validação/sincronizado/erro, timestamp e retry; não afirmar sucesso antes do servidor. Voz variante exata ou fallback informado/opt-in.
