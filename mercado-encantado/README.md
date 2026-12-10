# Mercado Encantado — primeira versão experimental

Abrir `index.html` no navegador. Protótipo isolado, ainda não ligado ao mapa, à conta, ao progresso ou às revisões. O pedido do criador de 10/12/2026 aprova este jogo individualmente; não autoriza outros jogos do catálogo.

A abertura apresenta Lexo e uma ilustração da sala em uma janela: descrição breve, **INICIAR** destacado e **Como jogar** expansível. O clique inicia 3–2–1–GO (ou ¡YA! com `?target=es-MX`/`es-ES`); o cronómetro e `art/mercado-encantado-tema.mp3` começam somente depois de a chamada final sair da tela. A música anexada pelo criador foi copiada e renomeada no projeto; o botão permite desligá-la, e pausa/reinício interrompem a reprodução. O arquivo original foi mantido em Downloads. O comportamento de reprodução automática após a contagem depende das permissões do navegador e precisa ser conferido no dispositivo real.

## Situação no percurso

O primeiro pavilhão de jogos está proposto no mundo 3, depois de `forest.likes`. Até ali, o plano EN inclui rotinas, `eat`, `drink`, `make`, `take`, gostos, `food`, `like` e `prefer`. Não há evidência de que o aluno tenha aprendido `apple`, `carrot`, `egg`, `bread`, `milk`, `chop`, `fry` ou `fridge`: são alvos novos introduzidos na própria atividade. Compras e pedidos detalhados só estão planejados para `city.menu` e `city.quantity` no mundo 4. Acesso à versão integrada exige conteúdo ensinado e gate de evidência por idioma/variante; a posição pode ser revista após teste com alunos.

## Mecânica e ensino

- Três clientes por rodada, entrada aos 0, 15 e 30 segundos. Pedidos aleatórios sem repetição de receita na rodada, com dois ou três itens; quatro clientes com personalidades distintas no elenco.
- Três bancadas: frescos, despensa e frios. Só um item na mão. Arrastar ou selecionar e tocar na estação; cada carrinho tem um botão explícito para colocar o item, acessível por toque, Tab, Enter e Espaço.
- `chop the carrot`: colocar a cenoura na tábua, acionar Chop e retirar o produto. `fry the egg`: colocar no fogão, acionar Fry, retirar depois de 5 s e antes de 12 s. `put the milk in the fridge`: colocar, acionar e retirar depois de 4 s. A expressão natural é **put it in the fridge** / **take it out of the fridge**, não “take on the fridge”.
- A entrega é definitiva mesmo incompleta; erro mostra o item faltante. Produto incorreto/duplicado no carrinho é rejeitado com explicação, evitando perder a rodada por um toque acidental. Espera de 82 s por cliente, pausa e opção sem contagem do cliente; a frigideira continua queimando nesse modo.
- Identificação visual + termo inglês + apoio em português na introdução; retirada do apoio e recuperação posterior devem vir depois da validação pedagógica. O placar mede apenas esta rodada, não domínio linguístico ou progresso persistente.

## Integração pendente

O cenário e a folha de quatro personagens gerados nesta conversa são **conceitos visuais**. A versão local usa `art/floor.svg` como fundo ortográfico vazio e `art/stove.svg`, `art/board.svg`, `art/fridge.svg` e `art/table.svg` como peças SVG independentes e reutilizáveis. A configuração `layout` em `index.html` define âncora, largura e ângulo de cada peça separadamente para desktop e mobile; trocar o ambiente não muda as regras. A abertura usa `art/lexo-placeholder.svg`, retrato provisório de olhos azul e verde. Os quatro clientes ainda usam marcadores temporários; é necessário recortar e preparar os desenhos finais, com dimensões e desempenho verificados. O elenco é cavalo, ovelha, ganso e capivara, sem repetir a raposa Lexo. Não associar o jogo à fase `forest.likes` nem registrar aprendizagem no Supabase antes de autorar, revisar e testar os itens EN/ES e os pré-requisitos. O conteúdo ES e os overlays regionais não foram criados.

Teste humano necessário: medir reconhecimento dos comandos e transferência para uma instrução nova, compreensão dos pedidos, erros de arrastar/toque, carga visual, tempo, abandono e acessibilidade em mobile/desktop. O temporizador é hipótese de jogo, não limiar de aprendizagem.

Verificação sem controlar o navegador do usuário: `node --test tests/mercado-encantado-prototype.test.mjs` passou em quatro casos, incluindo o botão de adicionar ao carrinho, a sequência, a música após GO e o rótulo espanhol; o SHA-256 do MP3 local é igual ao original. Ainda faltam teste interativo real e revisão visual mobile depois da abertura.

Referências consultadas: [currículo EN](../../docs/pedagogy/CURRICULUM_EN_PREA1_B2.md), [catálogo de minijogos](../../docs/game/MINIGAMES_CATALOG.md), [espaços opcionais](../../docs/game/WORLD_OPTIONAL_SPACES.md) na linha de trabalho de assets, [CAST UDL 3.0](https://udlguidelines.cast.org/action-expression/expression-communication/) para múltiplas formas de interação, [EEF Feedback](https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/feedback) para retorno acionável. A aplicabilidade ao jogo ainda não foi testada com alunos.
