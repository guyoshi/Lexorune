# Padrão de minigames (som, contagem e encerramento)
Status: vigente — obrigatório para todo minigame novo ou revisado.

Todo minigame novo ou revisado segue este padrão. A ideia é que o jogador reconheça cada momento pelo som, em qualquer jogo.

## Sequência obrigatória

| Momento | Som | Como |
|---|---|---|
| Contagem 3, 2, 1 | `cd-tick` a cada número | Caça ao Som: `playSfx("cdTick")`. Jogos em iframe (Mercado Encantado): tocar `/audio/sfx/cd-tick.mp3` com volume do parâmetro `fx` |
| Começar (GO) | `games-start` | Chamar `onStart()` no instante do GO. Quem toca o som é `RoomCollection` (`createGameSoundLifecycle`). O jogo não toca som próprio de início |
| Fim da partida ("Fim!") | `games-end` | Chamar `onEnd()` ao mostrar "Fim!" |
| Tela de encerramento | `games-results` | Chamar `onResults()` ao abrir os resultados, seguido de `onFinish()` |
| Voltar ao salão | `back` (`ui-back`) | Botão do salão e saída de dentro do jogo tocam `playSfx("back")` (já feito em `RoomCollection`) |

Jogos em iframe avisam o app por `postMessage({type:"lexorune-market-v1",event})` com `abort`, `start`, `end`, `results` e `exit`.

## Sons dentro da partida
- Acerto e erro: `playFeedback("correct"|"incorrect")`.
- Efeitos próprios do jogo ficam suaves e curtos; volume sempre multiplicado pelo volume de efeitos do app (`gameMix().effectsVolume`, repassado ao iframe como `fx`).
- Todo mp3 novo vai em `public/audio/sfx`, entra no `SFX` de `src/lib/sfx.ts` e em `docs/game/SOUND_ASSETS.json`.

## Tela de encerramento
Cartão claro com confete, estrelas ou medalha, pontuação, estatísticas de aprendizado (acertos de primeira, com apoio de texto), "Jogar novamente" e "Voltar ao salão".

## Checklist para um minigame novo
1. Tela única, sem rolagem no celular, mãos e botões grandes.
2. Introdução curta, contagem 3-2-1 com `cd-tick`, GO com `onStart`.
3. Foco no ensino: ouvir/ler a palavra e agir; no erro, mostrar e falar a palavra certa.
4. Fim com "Fim!", resultados padronizados, `onAbort` ao pausar/ocultar.
5. Registrar o jogo em `MINIGAMES_CATALOG.md` e atualizar `CHANGELOG.md`.
