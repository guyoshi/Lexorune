# Lexovila - interiores modulares, pr�via art�stica

**Estado (15/12/2026):** 26 interiores autorais em pr�via isolada: nove estabelecimentos, um quarto reutiliz�vel do hotel, 15 resid�ncias e a constru��o de Lexo. N�o h� transi��o de porta no runtime do aluno, miss�es, di�logo comercial, economia, resgate ou mudan�a de gate.
As coordenadas externas foram atualizadas na main durante esta produ��o; as nove fachadas agora seguem os lotes efetivos do mapa 4096�2736. O redesenho futuro ainda poder� alterar esses lotes, preservando IDs.

## Fonte e inspe��o

- `scripts/generate-lexovila-interiors.mjs` � a fonte de autoria determin�stica. Executar `node scripts/generate-lexovila-interiors.mjs` gera `public/worlds/02-village/lexovila/interiors/rooms.json` e `furniture.svg`.
- `public/worlds/02-village/lexovila/interiors/preview.html` � a pr�via naveg�vel (localhost/servidor est�tico). Sele��o dos 26 ambientes, movimento por setas/WASD e controles de toque, identifica��o dos objetos ao tocar e sobreposi��o opcional de colis�es/�ncoras. N�o salva estado. O link na pr�via art�stica da ilha permite alternar a inspe��o.
- `scripts/generate-lexovila-facades.mjs` l� os lotes atuais e gera `public/worlds/02-village/lexovila/buildings/{restaurant,market,cafe,post,travel,library,hotel,workshop,observatory}.svg`, `facades.json` e `rock.svg`. S�o silhuetas espec�ficas sem texto: prato e talheres, toldo de frutas, ch�vena, envelope, globo, livro, leitos, engrenagem e c�pula/telesc�pio. O mapa e o runtime de pr�via usam as mesmas coordenadas e portas do lote.
- `ground.svg` j� n�o cont�m as 15 pedras nem as 19 marcas circulares do muro do observat�rio na main consultada. Cada bloqueador `rock-*`/`wall-*` mant�m ID e raio e recebe uma inst�ncia do sprite transparente `rock.svg` na camada ordenada pelos p�s. A fonte do gerador do mapa tamb�m foi ajustada para n�o repint�-las.
- Arte: ch�o e paredes compostos por sala, mobili�rio num atlas SVG transparente de s�mbolos individuais; objetos, NPCs, colis�es e oclus�o s�o camadas distintas. Nenhuma palavra ou nome est� pintado no atlas. A pr�via usa marcadores provis�rios para os NPCs; os sprites e retratos oficiais existentes permanecem no mapa e no runtime. Painel e nomes EN/ES s�o de inspe��o, n�o cat�logo final de localiza��o.

## Contrato `lexorune.interiors.v1`

`rooms.json` � independente do parser `layout.json` v1. Cada sala associa `id` can�nico (`interior.rabbit` etc.), `lot` existente, `owners` por ID de esp�cie, paleta, tamanho 640�440 em p�xeis de origem, entrada (320,398), sa�da com `toLot`, ret�ngulo caminh�vel, colis�es expl�citas, tr�s `npcSlots`, objetos e �ncoras de intera��o. IDs dos objetos usam `<sala>.<asset>.<sequ�ncia>` e �ncoras usam `anchor.<id>`; n�o reordenar sem migra��o se futuras miss�es referirem IDs. `hotel-room` � uma sala adicional ligada � recep��o sem exigir novo lote.

`lexorune.facades.v1` � um manifesto separado, derivado dos lotes existentes. `layout.json` continua v1, sem migra��o de dados. O parser do runtime l� apenas os nove IDs de estabelecimento permitidos e bloqueia a pegada inferior da fachada; outras �reas de um lote n�o viram colis�o gen�rica. A porta continua uma �ncora visual at� a implementa��o da transi��o de cena. O gerador do mapa mant�m os lotes e deixa as pedras para o renderer.

O avatar de teste tem raio 11. Colis�es usam os ret�ngulos de m�veis s�lidos, nunca a transpar�ncia. Os ornamentos de parede e tapetes s�o atravess�veis; objetos altos s�o ordenados em torno da linha dos p�s do visitante na pr�via. Cada sala reserva tr�s posi��es para cena conjunta e espa�o livre diante das �ncoras. Uma porta no rodap� � a sa�da l�gica; liga��o entre exterior e sala ainda ser� implementada no runtime ap�s fechar as fachadas e acessos do mapa novo.

## Dire��o visual

Os estabelecimentos usam composi��o e fun��es pr�prias: cozinha e mesas no restaurante; caf�, sof�s e instrumentos no caf�; fileiras e cestos no mercado; acervo e leitura na biblioteca; recep��o e quarto no hotel; bancadas e m�quinas na oficina; cartas e encomendas nos correios; mapas e malas na ag�ncia; telesc�pio, livros e c�u no observat�rio. As casas reutilizam bases, com paletas e arranjos distintos ligados �s fichas oficiais: mapas de Oliver, bola e acolhimento de Charlie, m�sica de Hazel, cozinha de Milo, viagens de Sahara, hist�rias de Alina, planos de Nova, filmes e livros de Fiona, reparos de Baxter, escolhas de Ash, hist�ria de Atlas, jornalismo de Piper, experi�ncias de Octavia, debates de Corbin, astronomia de Orion e espa�o de recep��o de Lexo. Os objetos s�o pistas visuais, n�o novas afirma��es can�nicas.

## Verifica��o e limites

`node --test tests/lexovila-interiors.test.mjs` valida associa��o com cada lote da main, IDs �nicos, entrada/sa�da, �reas livres, slots para tr�s personagens, �ncoras, colis�o expl�cita e alcance por busca em grelha. A pr�via ainda requer revis�o visual de Gui em telem�vel e desktop, verifica��o de contraste/teclado em navegador real e integra��o das portas no runtime depois do mapa final. O quarto do hotel reutiliza o lote do hotel. A pra�a continua exterior. N�o h� sprites novos, transi��es jog�veis no produto ou di�logos publicados nesta entrega.
O mesmo teste confere as nove fachadas, arte sem texto, correspond�ncia exata de rect/porta/frente/interior com os lotes e sprite de pedra; tr�s testes passaram localmente em 15/12/2026. N�o houve build completo do aplicativo nesta esta��o porque o checkout de trabalho cont�m apenas um subconjunto dos ficheiros; o CI da main precisa confirmar TypeScript, bundle e pr�via em browser.



## Arte final (15/12/2026)

Fachadas, casas e interiores agora são WebP recortados das folhas de Gui com `scripts/cut-lexovila-alpha.py` (corte por canal alfa das folhas originais em `assets/worlds/02-village/lexovila/sprites/`). Salas com `assets.background` usam área caminhável reduzida. Itens soltos (`public/worlds/02-village/lexovila/items/`) ficam como biblioteca de props para filmes e missões; não compõem as casas.
