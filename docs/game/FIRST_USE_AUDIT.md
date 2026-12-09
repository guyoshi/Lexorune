# Percurso do novato — auditoria 07/12/2026

> **Status e autoridade (09/12/2026):** Auditoria estática histórica de 07/12; não prova experiência de novato atual. Fluxo e layout atuais em [jornada](GUIDED_DAILY_JOURNEY.md), [design](DESIGN_SYSTEM.md) e [chegada](WORLD_ARRIVAL_AND_MEMORY_CONSENT.md). Verificar com usuário novo real. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/f2bd178555ff1830591d7f344fa527b24b4c4b7c/docs/game/FIRST_USE_AUDIT.md).

Auditoria estática dos componentes e fluxos reais, não uma sessão autenticada de teste com usuário. Logo fora do escopo.
| Tela | Diagnóstico | Ação |
|---|---|---|
| Login/cadastro | Campos rotulados e fluxo de confirmação; manter | Sem redesenho adicional |
| Perfil | Assistente em passos; escolha de IA pode parecer obrigatória | Lexo esclarece que integração é opcional para jogar |
| Nova aventura | Escolhas de idioma/objetivo/tempo; distinguir autodeclaração de avaliação | Fala sobre desafios encontrarem ponto de partida |
| Abertura / atlas | Botão de entrar e mundo atual; interação de mapa nem sempre evidente | Ajuda contextual de arrastar, zoom, seleção, bloqueio |
| Ilha | Caminho iluminado e ação principal existentes | Pista curta do Lexo no início; não bloquear mapa |
| Preparação | Termos técnicos e duas rotas podem confundir | Priorizar Começar agora; IA opcional |
| Prática, escuta e pronúncia | Modelo/controles rotulados, ? e !, reprodução automática conforme preferência, instruções e alternativas existentes | Manter; conferir em aparelho, não revelar resposta |
| Desafio/avaliação | Diferenciar prática de aprovação; não entregar soluções | Manter as regras e instruções existentes |
| Mochila | Vazio pouco explicativo | Lexo explica que expressões surgem após descobertas |
| Configurações | Categorias e tutoriais recolhíveis; integração pode parecer exigência | Ajuda contextual afirma que IA é opcional |
| Revisão | Recomendação e estado concluído do dia | Manter |
| Balões | Retrato antes dentro de cartão sem ponta | Retrato separado e seta visual na direção do retrato, ambos os lados |
## Descobertas do Lexo
32 entradas autorais (6 gerais em inglês, 6 em espanhol, 5 de cada uma das quatro variantes en-GB, en-US, es-ES, es-MX). Cada aventura recebe só sua família e variante, com limiar de fases aprovadas. Português ou inglês de interface para significado, humor e contexto de uso. Saudações, aniversários, interesses autorizados e frases praticadas continuam existindo; datas especiais têm prioridade. A seleção usa estado sincronizado já existente, sem novos dados de domínio, sem áudio pago, sem mudança do contrato de importação por IA. As expressões regionais não são necessariamente exclusivas do país. Futuras curiosidades devem ser autorais, verificadas, adequadas ao nível, não obrigatórias, sem revelar respostas.
## Próxima validação
Teste humano com conta nova: confirmar cadastro, preparar sem IA, abrir mapa, descobrir e concluir primeira prática e desafio, voltar à mochila, revisar, ajustar áudio e voltar; verificar ponta de balão nos dois temas, truncamento, leitor de tela e idioma correto. Não declarar teste humano concluído sem executá-lo.


## Descoberta orgânica e curiosidade (diretriz aprovada pelo criador, 07/12/2026)
Inspirada na filosofia de exploração de Zelda: Breath of the Wild, sem copiar arte, personagens ou conteúdo. O jogador aprende fazendo, por curiosidade, experimentação segura e pistas contextuais, não por uma sequência de tutoriais obrigatórios. A ação principal deve ser evidente, com consequência previsível e possibilidade de voltar. Lexo oferece uma instrução curta no momento em que ela é necessária; ajuda secundária em ?, notas em !, exemplos e explicações expansíveis. Estado vazio deve ensinar o propósito e o próximo passo. Introduzir controles no contexto, sem bloquear a exploração; símbolos desconhecidos têm rótulo acessível e feedback. Curiosidades e segredos opcionais podem ser descobertos ao tocar elementos do mundo, sem penalidade, cronômetro coercivo, recompensa aleatória paga ou obrigação de descobrir para avançar. A surpresa pode ser uma fala, reação, expressão cultural ou pequena animação; nunca um efeito destrutivo, gasto ou alteração de dados sem confirmação. Não ocultar requisitos, consentimento, segurança, erro ou próxima ação essencial em enigmas. Não antecipar respostas de desafios. Curiosidades não são evidência de domínio. Critério de aceitação: novato encontra o próximo passo sem ajuda externa; entende resultado e como voltar; pode ignorar extras. Preservar tema claro/escuro, movimento reduzido, teclado, leitor de tela e mobile/desktop. Novas mecânicas lúdicas só com aprovação específica.


07/12/2026 — Criador aprovou as 36 descobertas opcionais até B2 e orientação orgânica do novato. [EXPRESSION_EXTRAS.md](../pedagogy/EXPRESSION_EXTRAS.md) e curriculum/planning/expression-extras-prea1-b2.json registram todas as fases/expressões aprovadas para autoramento; EN/ES inventários e currículos atualizados. Duas bifurcações da Ilha implementadas como piloto cliente após pack e pai aprovado, marcador estrela, rota principal intacta, contexto PT/EN, três expressões por variante, áudio e reconhecimento, visita local separada na mochila; não conta domínio. 34 futuras aguardam mundo, revisão lexical/registro/corpus, autoramento de atividades e validação. Persistência sincronizada e retenção extras pendentes. Sem logo, migração ou custo. Auditoria do novato anterior e correção de locale: CI b3baaa45, run 47945002881, sucesso; teste humano autenticado e deploy pendentes. CI novo a conferir.

07/12/2026 — Acabamento do primeiro uso: pista curta visível no mapa mobile, botão direto para explorar na mochila vazia; seção de descobertas visitadas permanece na mochila carregada, sessões opcionais excluídas do gesto de troca de abas. Autoáudio somente na etapa de descoberta conforme preferência existente; não na home nem na pergunta de compreensão. CI piloto b323a478 run 47946869794 aprovado; verificação autenticada/aparelho ainda pendente. Sem alteração de logo ou progressão.
