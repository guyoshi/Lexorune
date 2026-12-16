# Roteiro — curta "O relógio atrasado" (Floresta)

Status: roteiro para aprovação (16/12/2026). **Nada foi produzido nem gerado**: sem áudio Fish, sem imagem. Segue o [padrão de filme](../standards/FILM_PRODUCTION_STANDARD.md): original, SVG ao vivo, 16:9, ~1 min 45 s, sem texto gravado na imagem, legenda WebVTT por idioma. Títulos: *O relógio atrasado* (PT) · *The Late Clock* (EN) · *El reloj atrasado* (ES).

Abre depois de `forest.time` (fases exigidas: Ilha inteira, Vila inteira e `forest.routine`, `forest.thirdperson`, `forest.time`). Personagens: **Hazel / Avellana** (esquilo, a desenhar na Lexoland) e **Oliver / Saltín**. Pedido do Gui: só roteiro, para criarmos o vídeo juntos.

## Intenção
Mostrar, em situação real, horas (`It's half past seven`, `a quarter to nine`), `What time does … open?` e as duas expressões extras aprovadas: **Hang on a sec.** / *Un momentito.* e **I'm in a hurry.** / *Tengo prisa.* Fecha com a lição: conferir a hora antes de correr.

## Cenas e falas
| # | Cena | EN (en-GB/en-US) | ES (es-ES) | PT (legenda) |
|---|---|---|---|---|
| 1 | Casa da Manhã. O relógio de madeira marca 7:30. Hazel toma o café. | Hazel: It's half past seven. | Avellana: Son las siete y media. | Hazel: São sete e meia. |
| 2 | Oliver entra com um mapa. | Oliver: What time does the park open? | Saltín: ¿A qué hora abre el parque? | Oliver: A que horas o parque abre? |
| 3 | Hazel olha o relógio sem pressa. | Hazel: It opens at nine. We have time. | Avellana: Abre a las nueve. Tenemos tiempo. | Hazel: Abre às nove. Temos tempo. |
| 4 | Passa uma coruja com o relógio solar ao fundo. Sombra comprida. | Oliver: Look! The sun clock says a quarter to nine. | Saltín: ¡Mira! El reloj de sol marca las nueve menos cuarto. | Oliver: Olha! O relógio de sol marca quinze para as nove. |
| 5 | Hazel congela, olha de novo o relógio de madeira: parado (ponteiros de galho presos). | Hazel: Hang on a sec! The clock is late. | Avellana: ¡Un momentito! El reloj está atrasado. | Hazel: Espere um instante! O relógio está atrasado. |
| 6 | Corrida pela trilha, folhas voando, sino ao longe. | Hazel: I'm in a hurry! | Avellana: ¡Tengo prisa! | Hazel: Estou com pressa! |
| 7 | Portão do parque, ainda fechado. Placa de madeira: 9:00. | Oliver: It's nine. The park opens now. | Saltín: Son las nueve. El parque abre ahora. | Oliver: São nove. O parque abre agora. |
| 8 | O portão abre. Hazel, sem fôlego, sorri. | Hazel: We're on time! | Avellana: ¡Llegamos a tiempo! | Hazel: Chegamos a tempo! |
| 9 | Oliver ajusta o relógio de madeira no mapa mental; piscadela final. | Oliver: Tomorrow, I check the clock first. | Saltín: Mañana, miro el reloj primero. | Oliver: Amanhã, eu olho o relógio primeiro. |

Repertório novo além do banco da Floresta: `We have time`, `on time`, `The clock is late` (ES: `Tenemos tiempo`, `a tiempo`, `está atrasado`) entram no glossário clicável, sem phaseId. Rever com o Gui antes da produção.

## Produção (quando aprovado)
1. Copiar `assets/films/a-glass-of-water/` para `assets/films/the-late-clock/`; escrever `film-data.js` com estas falas (EN/ES/PT).
2. Elenco: Hazel e Oliver em papéis distintos de `assets/voices/voice-cast.json`, tom ±1 semitom se o papel coincidir. Sotaque por variante (en-GB, en-US, es-ES). es-MX fora (congelado).
3. Sons: reutilizar `_shared` (passos, folhas, sino); sintetizar só o tique-taque do relógio.
4. Custo de áudio: 320–560 créditos (estimativa do dossiê), 9 falas × 3 variantes. **Só gerar com OK do Gui**, lançando em `FISH_AUDIO_COSTS.md`.
5. Exportar, legendas, capa, catálogo, testes: passos 7 a 11 do padrão.
