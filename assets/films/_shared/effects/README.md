# Efeitos visuais em frames SVG

Cada efeito de `effects.json` é uma sequência de quadros transparentes 256×256, com duração em milissegundos, pivô e quadro estático para movimento reduzido. `frame-at.mjs` escolhe o quadro pelo relógio do filme: usar `frameAt(effect, elapsedMs)` e desenhar o SVG retornado, ancorado no pivô. Ao terminar, remover o efeito; não deixar o último quadro preso. Pode deslocar, escalar e girar o conjunto no palco.

Efeitos: `puff` (sopro), `smoke` (fumaça), `impact` (impacto silencioso), `dust` (poeira), `splash` (respingos), `sparkle` (brilho), `swoosh` (movimento), `confetti` e `steam` (vapor). Quadros são visuais, sem letras nem onomatopeias. O Claude pode criar texto animado específico da cena e localizado por idioma, separado desta biblioteca; sincronizar com roteiro e áudio aprovado.

Cenas com movimento reduzido usam `reducedMotionFrame` uma vez durante a duração prevista. Estes quadros não incluem áudio, fumaça real nem mecânica de jogo. Conferir legibilidade e ritmo em dispositivo antes de um filme final.
