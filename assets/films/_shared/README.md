# Biblioteca partilhada de animação 2D

Fonte de arte reutilizável para os curtas desenhados ao vivo do Lexorune, em `assets/films/_shared`. Não publica um curta nem altera a jornada. Os rigs iniciais são Lexo, Oliver (rabbit), Charlie (dog) e Hazel (squirrel). São vetores originais de produção, com identidade coerente com o cânone; conferir visualmente com o criador contra as artes oficiais antes de usar em vídeo final.

## Estrutura

- `characters/<id>/parts/*.svg`: partes transparentes e independentes em tela comum 400×500; `rig.json`: ordem, pivôs, limites, âncoras, expressões e bocas. Lexo, rabbit, dog e squirrel têm vista frontal, dois perfis e costas; os outros 12 diretórios são reservas explícitas, sem arte fictícia.
- `backgrounds/`: dezoito cenários 16:9, cada um com quatro SVGs independentes e manifesto de profundidade para parallax. Consulte `backgrounds/README.md`.
- `objects/`: 36 objetos SVG 200×200, pivô e ponto de pegada em `objects.json`; inclui comida, água, leite, maleta, telefone, bilhete, bolsa, mochila e peças de cena. Os itens de mesa têm `grip: null` e âncora inferior. Girar o objeto no palco, não o fundo.
- Cozinha: `objects/cooking-pot.svg`, `cooking-pot-lid.svg` e `frying-pan.svg` são SVGs independentes 200×200; panela e tampa compartilham ponto de encaixe `[100,92]`, com pegada na alça e no pomo. A frigideira tem pegada na ponta do cabo. Para cozinhar, apoiar no fogão; não animar calor sem uma cena aprovada.
- `furniture/`: mesa de jantar e mesa simples de madeira, cada uma com pernas traseiras, tampo e pernas dianteiras em SVGs separados. O manifesto traz pivô, âncoras de superfície e piso para posicionar comida, copos, cadeiras e personagens em planos corretos. A tábua de cortar fica em `objects/` e pode ser segurada ou apoiada.
- `vehicles/`: carro, táxi, ônibus, moto, bicicleta, ambulância e carro de bombeiros. Cada veículo tem carroceria e duas rodas SVG independentes, pivôs, solo e ponto de condutor quando pertinente em `vehicles.json`. Usar a escala do cenário, não a escala 200×200 da mão.
- `wardrobe/`: guarda-roupa partilhado com 13 looks (trabalho, escola, festa, chuva e casual) e acessórios combináveis como óculos escuros e chapéus. `roles/` conserva os figurinos iniciais de policial e bombeiro, referenciados pelo guarda-roupa sem copiar as peças; vestir um papel não altera o cânone do personagem. `actions/`: cinco movimentos por curvas de junta e tempo (apontar, pegar, entregar, caminhar, sentar); `evaluate.mjs` calcula pose e estados de objeto. `scenes/`: exemplo de composição e tomadas. `effects/`: nove sequências curtas de frames SVG transparentes (puf, fumaça, impacto visual, poeira, respingo, brilho, movimento, confete e vapor), com relógio/pivô em `effects.json` e seletor `frame-at.mjs`; nenhum texto de onomatopeia embutido. `audio/`, `captions/`, `timing/`: contratos para filme individual.

## Uso no Claude

1. Abrir `preview.html` por um servidor local e testar a peça, giro e expressão. Cada SVG usa coordenadas globais de 400×500; o grupo externo gira em torno do pivô em `rig.json`. A cabeça e seus olhos/boca/orelhas giram juntos em torno do pescoço [200,229].
2. Importar os SVGs como camadas no `film.js` do curta; agrupar as peças na ordem de `rig.json`. Não girar um PNG de corpo inteiro nem rotacionar o braço em torno do centro da imagem. Espelhar o ator como grupo apenas quando a cena pedir; preservar a heterocromia do Lexo ao definir esquerda/direita em cena.
3. Escolher expressão por fala/tom; substituir `eyesOpen` por `eyesBlink` por 90–140 ms em piscadas naturais. Trocar a boca pelos visemas `rest/A/E/O/M` no timing real do áudio. A prévia testa estados manualmente, não é sincronizador de fala.
4. Alinhar a `grip` do objeto à âncora de uma mão, com rotação independente. Os perfis e as costas têm peças próprias em `views/`; o perfil direito preserva a cor do olho verde do Lexo, e o esquerdo a cor azul. A vista traseira não mostra rosto.
5. Seguir `docs/standards/FILM_PRODUCTION_STANDARD.md`: um render SVG ao vivo e áudio Opus/WebM por idioma, VTT separado, sem MP4 por idioma. Roteiro/curta novo exige aprovação editorial antes de produzir e voz paga exige orçamento.

Para vídeos de rotina e ensino, sugiro uma biblioteca de **ações reutilizáveis** (apontar, pegar, entregar, caminhar, sentar), **palcos por mundo** com camadas de profundidade, **objetos com pegada**, **câmera com enquadramentos** e **acessibilidade** (legendas, transcrição, movimento reduzido). Cada vídeo deve ter objetivo didático e fala autorada antes da animação; assistir não conta como domínio.

**Estado:** rigs vetoriais multivista de Lexo, Oliver, Charlie e Hazel são arte de produção em revisão; prévia manual incluída. Ainda faltam revisão visual humana dos cenários, roupas partilhadas, acessórios, expressões e ações, integração com um filme específico e teste de render com áudio real. Estes movimentos são bases editáveis e não um curta final.
