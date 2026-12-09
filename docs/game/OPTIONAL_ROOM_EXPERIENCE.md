# Experiência dos espaços opcionais — decisão 09/12/2026
Aprovado pelo criador: Biblioteca, Cinema e Salão de Jogos como ambientes próprios, coleções progressivas e transições de entrada/saída. Autoridade pedagógica: Constituição, WORLD_OPTIONAL_SPACES.md e LIBRARY_EDITORIAL_DESIGN.md. Sem novo minigame aprovado ou livro/filme autorado. G03-4/G04-2 continuam pendentes.

## Experiência
- Biblioteca: páginas de pergaminho fecham e abrem, ambiente suave, leitor com páginas, glossário autorado, áudio por página, stop, retomada, finalização voluntária. Fish: segmentos curtos gerados uma única vez com catálogo/admin existentes, voz do aparelho de variante exata como alternativa. Não há destaque palavra por palavra sem timestamps reais; destaque de segmento apenas.
- Cinema: duas cortinas vermelhas fecham sobre o mapa e reabrem no ambiente; sem trilha de fundo. Player HTML5 local MP4/WebM, legendas VTT, transcrição, pausa, replay, retomada, sem autoplay; vídeo assistido não prova domínio.
- Jogos: painéis coloridos e visual de playground/arcade de shopping, música lúdica; transição sem flashes. Catálogo vazio e filtro por motor registrado, nenhum jogo implementado. Aprovação individual e integração de motor necessárias. Não mostrar jogos falsos.
- Uma coleção por aventura/variante, IDs e versões estáveis. Cada item exige fases aprovadas e pré-requisito do primeiro espaço; fase adequada deve ser definida editorialmente por compreensão e estruturas, não por tempo. Entradas futuras usam a mesma coleção. Novo ponto verde até abrir; posição, conclusão e novidade persistem localmente (sem sincronização entre aparelhos nesta etapa). Sem spoiler de itens inelegíveis, visita não altera currículo ou FSRS. Prévia Studio não grava dados de aluno. Biblioteca continua atrás de vila liberada, pack e village.profile; cinema/jogos apenas Studio até seus mundos autorizados. Não ativar mundos.
- UI responsiva, superfícies do tema, botão Mapa e Escape, modal nativo com foco, movimento reduzido, transições de 720 ms no total. Cenários leves de reserva permanecem para erro de imagem; três fundos WebP autorais foram fornecidos na entrega visual seguinte. Sem dependências novas. Sem dependências novas.

## Autoria e arquivos
Catálogo aprovado em src/lib/collections/catalogue.ts, tipos/validação em model.ts. Não inserir rascunhos/obras sem licença. Para livros, páginas de segmentos de até 220 bytes UTF-8 (curtos para player e fallback), glossário PT/EN, locale alvo exato, IDs, versão, descrição, gênero, minutos, fases exigidas, direitos/fonte/crédito/data. A IA pode autorar o registro em GitHub mediante revisão; nenhum endpoint de geração livre. Para narração, escolher device ou approved-course-audio; catálogo de course-audio incorpora segmentos autorizados, dedup por texto/locale, bookIds permite filtro por livro no admin. Aprovação de digest/modelo/vozes, limite de bytes, reserva atômica e confirmação existentes continuam. Requer nova implantação da função e catálogo quando houver livro real, revisão de qualidade/direitos e orçamento; não gastar agora. Audio existente da aula e dispositivos sem voz regional não são confundidos com audiobook aprovado.
Filmes: vídeo e legendas locais sob /collections/films/ (MP4/WebM, VTT), transcrição obrigatória e capa WebP opcional; origem/direitos revisados. Nenhuma mídia de terceiros copiada. Livros/capas em /collections/books/; jogos em /collections/games/ quando aprovados. Materiais do acervo são estáticos públicos, filtrados na UI, não conteúdo secreto protegido por RLS; não colocar dados privados ou material que exige autenticação/licença restrita.

## Artes finais e som
Manifesto src/lib/collections/presentation.ts; null não faz pedido HTTP. Fundos integrados: `public/worlds/02-village/locations/library.webp` (estantes, janela e leitura); `public/worlds/03-forest/locations/game-hall.webp` (playground luminoso e piso livre); `public/worlds/04-city/locations/cinema.webp` (cortinas abertas e tela vazia). Todos WebP 1672×941, sem texto/UI embutido; o manifesto `presentation.ts` aponta para os três arquivos. Uma única arte por sala compartilhada, sem variantes claro/escuro até surgir necessidade. A imagem do cinema é estática: as cortinas móveis continuam camadas CSS independentes. O fallback vetorial/leve permanece em erro de carregamento.
Lista de áudio (MP3, efeitos curtos separados, sem música embutida; licença e fonte individuais):
- public/audio/sfx/library-page-close.mp3 (papel fechando, ~0,36s)
- public/audio/sfx/library-page-open.mp3 (folha abrindo, ~0,36s)
- public/audio/sfx/library-page-turn.mp3 (virar página, ~0,25–0,5s)
- public/audio/sfx/library-book-select.mp3 (livro retirado, opcional)
- public/audio/music/library.mp3 (instrumental suave, loop, sem voz)
- public/audio/sfx/cinema-curtain-close.mp3 (tecido deslizando, ~0,36s)
- public/audio/sfx/cinema-curtain-open.mp3 (tecido abrindo, ~0,36s)
- public/audio/sfx/cinema-clapper.mp3 (claquete curta, opcional para seleção da sessão; não tocar sobre diálogo)
- public/audio/sfx/games-entry-close.mp3 (swoosh eletrônico suave, ~0,36s)
- public/audio/sfx/games-entry-open.mp3 (chime arcade, ~0,36s)
- public/audio/sfx/games-select.mp3 (seleção discreta, opcional)
- public/audio/music/game-hall.mp3 (loop instrumental animado sem vocais)
Sem música no cinema; sons de projetor/plateia só opcionais se não interferirem no vídeo. Manifesto liga close/open/page/select aos recursos fornecidos; nenhum arquivo de som ainda presente. Motor de áudio mantém preferências, ducking e cena anterior. Não usar efeitos de flashes rápidos.

## Estado
Implementação cliente e preparação de catálogo/backend em código, nenhum conteúdo real, sons finais ou geração Fish realizada; fundos WebP integrados, CI/browser a conferir. Sala de jogos sem mecânicas. CI, teste visual e integração de mídia real pendentes; não declarar publicação ou gates cumpridos. Commits de base fb52cf8, integração mapas 2dd267f, Studio e catálogo 6bd2f0e.

09/12/2026 — Polimento ba8400a: ouvir página ou livro continuamente, avanço de página automático na escuta sem marcar domínio; timeout de narração maior sem mudar padrão de aula. Catálogo memoizado e mostra 12 por vez na coleção, registro de motores de jogos vazio e slot de execução reutilizável. Biblioteca gira páginas por perspectiva, salão usa painéis luminosos verticais, cinema mantém cortinas laterais; arte final vira fundo de sala completa. CI 48346291409: 356 testes, build configurado, isolamento de módulos e audit sem vulnerabilidades aprovados antes do polimento; teste sintético do Studio 48346291634 aprovado, smoke público falhou pois buscava marcadores de código lazy só no bundle inicial. Novo teste percorre chunks same-origin e cobre salas, leitor, glossário, narração simulada, vídeo/transcrição e reduced motion com fixtures exclusivamente dev. Não comprova reprodução física, licenças, publicação ou E2E real.
