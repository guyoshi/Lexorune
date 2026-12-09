# Mundo 2 — Vila das Conexões: prévia editorial (08/12/2026)

> **Status e autoridade (09/12/2026):** Evidência histórica da prévia Studio e da arte da Vila; estado de servidor mais recente em [progresso da Vila](VILLAGE_CURRICULUM_PROGRESS.md). Interior e política aprovados em [biblioteca](LIBRARY_EDITORIAL_DESIGN.md); sem livros, sem acesso público, sem aprovações de prévia. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/f2bd178555ff1830591d7f344fa527b24b4c4b7c/docs/game/VILLAGE_WORLD_PREVIEW.md).


**Estado:** prévia navegável no Studio > Aulas, sem autorização de progressão real e sem persistência de resultados da prévia; nenhuma migração nesta entrega inicial. Não confundir com mundo jogável na jornada pública. Versão oficial 0.2.0 preservada. Pedido do criador: construir o Mundo 2, preparar o espaço especial no mapa e discutir o interior; **não autorar os livros ainda**. Entrega parcial, não fechamento da etapa 15.1.

## Filosofia aplicada
Constituição, DESIGN_SYSTEM, MASTER_CURRICULUM, WORLD_OPTIONAL_SPACES e EXPRESSION_EXTRAS: aprender antes de gamificar; uma ação principal na jornada; rota própria EN/ES; segredos ambientais opt-in; biblioteca sem moedas, sem obrigatoriedade, sem nova aba na home. Não transformar visita ou cópia de exemplo em domínio. A aprovação simulada é somente um controle de revisão no Studio.

## Mapa e rota
Mapa vetorial original em VilaPreview (código: src/VillagePreview.tsx), com casas, jardins, praça, ponte, rio, salão e biblioteca de telhado azul; marcadores progressivos, rolagem horizontal e foco aproximado na próxima fase. Nomes narrativos provisórios, preservados os IDs planejados. 9 fases EN, 10 ES; três exemplos por fase (27 EN / 30 ES, 114 posições nas quatro variantes, não vocabulário integral nem provas independentes). A fase de perguntas EN e as duas de concordância/presente ES divergem. Reuso do som de descoberta existente; reduz movimento via CSS; mapa vetorial é arte preliminar, não o acabamento pictórico da Ilha.

## Segredos
- Encontro na praça (village.identity): três expressões por variante.
- Convite (village.home): três expressões por variante.
- Placa de rua (village.identity): Londres / Buenos Aires, três alvos lexicais.
- Vaso na janela (village.home): Dublin / Córdoba, três alvos lexicais.
- Biblioteca (village.profile): construção passiva no cenário antes de ficar interativa; estantes vazias; nenhuma história criada.
Primeiro toque revela marcador/caminho com som, segundo abre; no máximo uma nova descoberta por entrada, reexibir elegíveis nas entradas seguintes, biblioteca não depende de encontrar outros segredos. Estado somente em memória da prévia. Os postais contêm fatos de fontes consultadas em 08/12/2026, glossário e leitura em voz do aparelho quando disponível; mídia externa ainda não inserida, nenhuma foto copiada. Fontes: https://www.visitlondon.com/things-to-do/london-areas ; https://turismo.buenosaires.gob.ar/es/node/49775 ; https://www.visitdublin.com/guides/georgian-architecture-dublin ; https://patios.cordoba.es/ . Autoramento original de texto; revisar registro/frequência e mídia antes da ativação.

## Interior da biblioteca (proposta a discutir antes de criar livros)
Sala acolhedora, janela, mesa de leitura, estantes e detalhes de madeira; uma leitura recomendada, no máximo duas alternativas; coleção global por aventura, atalhos posteriores na mochila. Prateleiras não são níveis fechados por moeda: livros só aparecem quando repertório compatível. Lexo explica brevemente após a primeira descoberta, não inicia tutorial obrigatório. Leitura original curta (~30–90s no A1) com modo leitura/áudio, acompanhamento de frase sincronizado apenas com timestamps reais, tocar palavra para significado e tocar frase para ouvir, apoio recolhido. Leitura não interrompida por quizzes; após fim, uma tarefa contextual opcional e recuperação posterior dos itens efetivamente praticados. Leitura por prazer continua livre, sem fingir evidência. Futuros livros mais longos, variantes autênticas, nenhum conteúdo comprado indispensável. Não criar história, livro, áudio pago, imagem externa ou catálogo fictício nesta etapa. Não habilitar cinema/jogos antes dos mundos previstos; minigames exigem aprovação individual.

## Pendências para ativação real
1. Autoramento granular com inventário lexical/gramatical, frequência e múltiplas atividades por fase/variante; tarefas inéditas de transferência e retenção, fala/escuta, avaliação escrita e de interação, rubricas e revisão linguística. Os exemplos da prévia não constituem currículo completo.
2. Generalizar motor atualmente centrado na Ilha: pack da Vila (slots validados), autorização servidor por world/locale/versão, transição do Guardião, rota local e mapa da jornada, preservando aprovações legadas.
3. Integrar segredos ao motor existente de mochila/FSRS e à persistência por aventura, corrigir cadência de retorno, validar UI e som em dispositivos; postais com mídia licenciada e atividades de aplicação/retensão.
4. Produzir/validar mapa pictórico definitivo e fundos reutilizáveis de cada ambiente; animação integrada ao mapa real e testes mobile/desktop.
5. Testes SQL de RLS/isolamento e gates, teste de retenção e regressão das quatro variantes, CI/build, E2E autenticado, verificação do deploy. Não declarar concluído sem evidências. Nenhuma alteração de Supabase ou custo novo nesta prévia.

## Atlas continental e cenários de fase — 09/12/2026
Mapa vetorial autoral 1600×760 compartilhado entre prévia do Studio e mapa local real, com distritos, rio, ponte, praça, jardins, oficinas, torre, salão e biblioteca visível como construção. A rota desenhada acompanha apenas fases disponíveis/aprovadas, usando a ordem própria EN (9) ou ES (10); ramais secretos surgem só depois da descoberta. Coordenadas das fases e dos cinco pontos opcionais revistas, rolagem horizontal e foco da próxima fase preservados. Ícone de livro compartilhado no marcador da biblioteca após revelação; antes, apenas detalhe ambiental sem nome visível. Interior e gêneros continuam a coleção única Biblioteca de Lexoland, reusável em outros mundos; acervo vazio.
Abertura e prática das fases da Vila recebem cenários vetoriais próprios por destino, sem tocar o motor de respostas ou a Ilha. Os outros quatro pontos opcionais continuam apenas na prévia editorial, sujeitos a revisão e persistência antes de ativação real. Banco da Vila permanece desativado; nem imagens nem caminhos concedem aprovação. Teste local de dados: 9/10 IDs únicos e cinco espaços; build/CI, navegador móvel e gates reais pendentes. Sem custo, dependência, migração ou alteração da versão 0.2.0. Referências técnicas consultadas: MDN viewBox/preserveAspectRatio (https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/viewBox) e WCAG 2.2 alvo mínimo (https://www.w3.org/TR/WCAG22/#target-size-minimum); mantidos alvos de 44px e foco visível.

