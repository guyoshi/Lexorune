# Lexovila — música no Google Flow Music (guia e prompts)
Status: proposta/guia de 16/12/2026 — nada gerado ainda; licença de uso comercial das faixas não confirmada.

Pesquisado em 16/12/2026. Plano para gerar a trilha em camadas descrita em [LEXOVILA_RUNTIME](LEXOVILA_RUNTIME.md#música-e-vinheta). Nada gerado ainda; licença de uso comercial das faixas do Flow Music **ainda precisa ser conferida** nos termos do produto antes de entrar no app (registrar em `docs/management/`).

## O que a documentação diz (e o que não diz)
- Produto: **Google Flow Music** (ex-Producer.ai). Modelo: Lyria 3.5 (29/07/2026); a Lyria 4 foi noticiada em 15/12/2026 por blog de terceiro, não confirmei em fonte do Google. Ajuda oficial: [Create & manage songs](https://support.google.com/flow/answer/17084348).
- Criar: New session, descrever a música no prompt; também aceita áudio, gravação ou imagem como referência (Add > Audio/Recording).
- Editar um resultado que você gostou: (a) pedir em linguagem natural na própria sessão ("Shorten the intro to 4 bars"); (b) **Compose** (Lyrics / Sound / Details > Generate); (c) **Remix > Extend, Cover ou Replace** numa seção selecionada.
- Ordem de prompt recomendada pelo Google (guia Lyria 3 Pro): gênero e estilo, clima, instrumentos, tempo e ritmo, voz, letra. Estrutura com `[Intro] -> [Verse]...`; instrumental: "Instrumental only, no vocals"; BPM e tom por escrito ("96 BPM", "in G major"); duração dentro do prompt. Prompt em inglês dos EUA rende melhor.
- Para este uso, o guia de terceiros recomenda o padrão: **Keep** (o que já funciona) + **Change** (um problema específico) + **Do not change** (o resto).
- **Não documentado** na página oficial: controle de BPM/tom, stems, loop. Reportagens dizem que o Flow Music tem controle de BPM e separação de stems; tratar como "a confirmar na tela". Loop perfeito não é garantido: pedir "starts and ends on the same chord, no fade-out, no final ritard" e conferir/ajustar na edição.

## Resposta à pergunta: dá para pedir versões mais animadas e rápidas depois que eu gostar de uma?
Sim, em três níveis (do mais seguro ao mais ousado):
1. **Conversa + Replace**: manter a faixa e pedir mais energia por seção ("Keep melody, chords and tempo. Replace the second half with brighter percussion and a livelier bass").
2. **Cover** (restila a música inteira mantendo a identidade): "Same melody and chords, 108 BPM instead of 92, add shaker and hand claps". O tempo pode mexer na melodia; ouvir antes de aceitar.
3. **Compose** (Sound/Details) para ajustar tempo e instrumentos com a mesma ideia.
Para as camadas do jogo, **todas precisam do mesmo BPM, tom, compasso e duração** (para tocar sincronizadas). Por isso: acelerar só quando for uma faixa independente (ex.: evento/minigame); para camadas, gerar tudo com o mesmo BPM e variar só os instrumentos.

## Contexto para colar no Flow Music (primeira mensagem da sessão)
```
I'm building background music for "Lexoville", the village hub of a language-learning adventure game (mobile app, pixel-art look). Please act as my music producer and help me create a layered, loopable soundtrack. Ask me at most two questions if you need them, then generate.

The place: a sunny seaside island village with a central plaza and fountain, dirt paths, small houses, cafes, a market, a library, a workshop, a post office, a hotel, an observatory on a hill, a pier, flowers, cherry and oak trees. Fifteen friendly animal residents live there (rabbit, dog, squirrel, cat, camel, goat, butterfly, otter, beaver, wolf, elephant, parrot, octopus, raven, owl). The player wanders slowly, taps residents to talk and practise a foreign language. The music plays for long sessions under speech and short voice clips, so it must be warm, calm, curious and never distracting: no lead melody that competes with voices in the base layer, no sudden loud hits, no vocals, no lyrics.

The music grows as the player rescues more residents, so I need FOUR layers that play together, in sync:
1. BASE (1 resident): very sparse, soft acoustic guitar or kalimba arpeggio with a gentle warm pad, quiet seaside feeling.
2. HARMONY (4 residents): base + soft strings or ukulele chords and a light marimba/vibraphone counter-line.
3. RHYTHM (8 residents): harmony + brushed drums or shaker, round bass, light hand percussion; gentle groove.
4. FULL (12 residents): everything + a charming but light lead (flute, glockenspiel or accordion) with a simple memorable melody, a little more joy.
All layers must share exactly the same tempo (about 92 BPM), key (G major), 4/4 time, and length (8 or 16 bars, around 20 to 40 seconds each), and each must loop seamlessly: start and end on the same chord, no fade-out, no ritardando, no reverb tail that cuts at the loop point.

Style references: cozy village games and lo-fi folk, acoustic and light, Mediterranean seaside, whimsical, a hint of Celtic/folk charm. Avoid: EDM, heavy bass, trap, epic orchestral, sad or tense moods.

Start with the FULL version (layer 4) so I can judge the melody, instrumental only, no vocals. Then, once I approve it, we will derive BASE, HARMONY and RHYTHM from it (keep the same melody, chords and tempo, and only remove instruments), and finally day, evening and night variants.
```

## Prompt da faixa FULL (se preferir uma única mensagem direta, sem conversa)
```
Cozy whimsical acoustic folk-pop village theme, warm and sunny seaside mood, instrumental only, no vocals. Nylon-string guitar and kalimba arpeggios, soft ukulele, marimba and vibraphone, round upright bass, brushed drums with shaker, a light flute lead with a simple memorable melody, warm pad underneath. 92 BPM, in G major, 4/4. 16 bars, about 40 seconds. Structure: [Intro 4 bars] -> [Theme 8 bars] -> [Outro 4 bars returning to the opening chord]. Starts and ends on the same chord, no fade-out, no ritardando, seamless loop. Gentle and non-distracting, suitable as game background under speech. Avoid EDM, heavy bass, epic orchestral, tense or sad mood.
```

## Prompts de iteração (colar na sessão depois de escolher uma faixa)
- **Camada BASE** (derivar do FULL): `Keep exactly the same melody contour, chords, tempo (92 BPM), key and length. Remove drums, bass, marimba and the flute lead. Leave only soft nylon guitar arpeggio and a quiet warm pad. Do not change the loop point.`
- **Camada HARMONY**: `Same as before, but keep the guitar, pad, ukulele chords and the marimba counter-line. No drums, no bass, no lead.`
- **Camada RHYTHM**: `Keep harmony layer, add brushed drums or shaker, round upright bass and light hand percussion. No lead melody.`
- **Mais animada** (versão independente): `Keep the same melody and chords. Cover it at 108 BPM with livelier percussion, hand claps, a bouncier bass and a brighter flute. Keep it friendly and not aggressive.`
- **Mais rápida ainda / evento**: `Keep the theme. 120 BPM, playful and energetic, add tambourine and pizzicato strings, still instrumental, still loopable.`
- **Corrigir só um trecho**: use Remix > Replace, selecione a seção e escreva: `Keep what works. Change only this part: [problema]. Do not change the rest.`
- **Variantes de horário** (o app já tem manhã, dia, entardecer e noite): `Keep the theme. Make it evening: warmer, slower feel, softer drums, mellow flute. / night: very soft, celesta and pad, no drums, same tempo and key.`

## Fluxo recomendado
1. Gerar FULL em 3 a 5 resultados e escolher uma. Ouvir com fala por cima (voz do Lexo) antes de aprovar.
2. Derivar BASE, HARMONY e RHYTHM da mesma faixa. Se o Flow Music oferecer stems, usar stems da FULL em vez de gerar de novo (garante sincronia exata).
3. Baixar (MP3/WAV), alinhar o ponto de loop e converter para Opus/WebM (`base.webm`, `harmony.webm`, `rhythm.webm`, `full.webm`) em `/audio/music/lexovila/`, mesmo BPM e duração.
4. Registrar licença/termos do Flow Music, prompts usados e custo (créditos) antes de ativar `sanctuaryLayers` com `reviewed:true`.
