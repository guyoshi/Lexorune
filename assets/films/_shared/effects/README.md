# Efeitos visuais em frames SVG

Cada efeito de `effects.json` é uma sequência de quadros transparentes 256×256, com duração em milissegundos, pivô e quadro estático para movimento reduzido. `frame-at.mjs` escolhe o quadro pelo relógio do filme: usar `frameAt(effect, elapsedMs)` e desenhar o SVG retornado, ancorado no pivô. Ao terminar, remover o efeito; não deixar o último quadro preso. Pode deslocar, escalar e girar o conjunto no palco.

Efeitos: `puff` (sopro), `smoke` (fumaça), `impact` (impacto silencioso), `dust` (poeira), `splash` (respingos), `sparkle` (brilho), `swoosh` (movimento), `confetti` e `steam` (vapor). Quadros são visuais, sem letras nem onomatopeias. O Claude pode criar texto animado específico da cena e localizado por idioma, separado desta biblioteca; sincronizar com roteiro e áudio aprovado.

Cenas com movimento reduzido usam `reducedMotionFrame` uma vez durante a duração prevista. Estes quadros não incluem áudio, fumaça real nem mecânica de jogo. Conferir legibilidade e ritmo em dispositivo antes de um filme final.

## Balões e conteúdo da cena

`balloon-speech`, `balloon-thought` e `balloon-dream` têm sete frames SVG cada: surgem, permanecem um instante e somem. O conteúdo é outra camada, desenhada em tempo de execução no `contentBox` do manifesto: texto curto localizado, emoji ou ilustração. `balloonAt(effect, elapsedMs, headPivot)` em `balloon-at.mjs` devolve arquivo, origem, caixa e transformação do conteúdo; o SVG do balão já traz a pose do frame, e a camada de conteúdo deve usar `contentTransform` e `contentOpacity` retornados. `headPivot` usa coordenadas do palco, depois de aplicar a posição e a escala do ator; converter a âncora do rig `views[view].headPivot` para o palco. Ajustar lado/altura para evitar cortes e cobrir olhos ou legendas. Um balão por personagem de cada vez em cenas simples.

Para surpresa, susto ou dúvida, inserir emoji curto ou expressão pictórica dentro do balão; não repetir a mesma fala do áudio se a cena não pedir. Para sonhos, usar uma pequena ilustração na `contentBox` do `balloon-dream`, sem transformar o sonho em fato da história. Texto de fala precisa do locale da cena, caber sem sair da caixa e ter alternativa acessível; para a fala principal, manter legendas VTT normais. Emojis devem ter descrição acessível. Não colocar dados pessoais ou texto fixo num SVG partilhado.

O `impact` aceita uma palavra como “BANG”, “PUM” ou outra escolha autoral no `contentBox` declarado em `effects.json`. Claude escreve e anima essa camada por cena, sincronizada ao impacto e localizada por idioma; pode também usar um emoji. O efeito de impacto continua sem letras. Esta biblioteca não publica automaticamente nenhuma fala, sonho ou onomatopeia.

Abrir `effects/preview.html` por servidor HTTP para testar o ritmo dos quadros, conteúdo opcional e molduras. A prévia usa um ator genérico; no filme, usar a cabeça do personagem real e respeitar a área segura.
