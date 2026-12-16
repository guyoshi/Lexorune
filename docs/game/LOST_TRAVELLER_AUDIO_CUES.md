# O viajante perdido — roteiro de áudio v1
Status: preparação editorial (10/12/2026) — nenhum áudio Fish gerado nem custo autorizado.
10/12/2026. Apenas preparação editorial; nenhum áudio Fish gerado ou custo autorizado. Livro disponível na prévia do Studio e, para alunos, somente quando gates atuais da Vila e fases exigidas forem satisfeitos.

## Elenco e continuidade
| Personagem | Papel | Voz aprovada |
|---|---|---|
| Ana | jovem mulher, curiosa; mesmo timbre em todas as oito cenas | woman-1 (ver README do v1) |
| guide | habitante do porto, homem adulto, acolhedor | man-1 (ver README do v1) |
| clerk | atendente da estação, mulher adulta | woman-2 (ver README do v1) |

O leitor agora usa arquivos MP3 locais por fala, na variante exata; sem arquivo, mantém leitura silenciosa. O glossário continua com reprodução opcional própria. Não usa voz do aparelho para substituir o audiolivro. Uma produção Fish futura precisa de referência, licença comercial, modelo, parâmetros, digest, orçamento e chave de cache por `voiceId + locale + texto + modelo + parâmetros + versão`; o catálogo atual deduplica por texto/locale e deve ser estendido antes de gerar falas de personagens distintos. Não associar voz de aula ou Lexo a estes papéis. Não sintetizar a partir desta ficha sem aprovação específica.

## Cues por página
IDs de fala estáveis para futura produção; arquivos definidos `public/audio/books/lost-traveller/v1/<locale>/<cue-id>.mp3`. Segmentos reais são definidos no catálogo `src/lib/collections/lost-traveller.ts`; o modo é `recorded-book`. Gere o manifesto exato com `node --experimental-strip-types scripts/book-audio-manifest.mjs` (56 falas, quatro variantes); mantenha os nomes/case, speaker e texto.

| Página | Cue | Falante | en-GB / en-US | es-ES / es-MX |
|---|---|---|---|---|
| 1 | p01-a | Ana | Good morning! My name is Ana. | ¡Buenos días! Me llamo Ana. |
| 2 | p02-a | Ana | I'm lost. | Estoy perdida. |
| 2 | p02-b | Ana | I have a map. | Tengo un mapa. |
| 2 | p02-c | Ana | I need help. | Necesito ayuda. |
| 3 | p03-a | Ana | Excuse me. Can you help me? | Disculpe. ¿Puede ayudarme? |
| 4 | p04-a | guide | Do you need help? | ¿Necesita ayuda? |
| 4 | p04-b | Ana | I need water. | Necesito agua. |
| 5 | p05-a | Ana | I'd like water, please. | Quisiera agua, por favor. |
| 5 | p05-b | Ana | Thank you! | ¡Gracias! |
| 6 | p06-a | Ana | Where is the station? | ¿Dónde está la estación? |
| 6 | p06-b | guide | There! | ¡Allí! |
| 7 | p07-a | Ana | What's this? | ¿Qué es esto? |
| 7 | p07-b | clerk | It's a ticket. | Es un billete. (ES); Es un boleto. (MX) |
| 8 | p08-a | Ana | Thank you very much! Goodbye! | ¡Muchas gracias! ¡Adiós! |

As frases múltiplas no mesmo cue devem manter pausa natural curta, sem narração de rótulos ou instruções. Revisar pronúncia, ritmo e inteligibilidade com humanos nas quatro variantes antes de colocar os MP3 no diretório público. Não gerar áudio no cliente nem usar outra variante. A ausência de MP3 não bloqueia a leitura.

## Auditoria do repertório ativo da Ilha
Fonte: `src/lib/worlds/island/content.ts` na main de 10/12/2026, não os 203 candidatos em auditoria. As fórmulas abaixo são chunks ou aliases autorais; isto atesta cobertura do texto, não domínio do aluno. Exigir também conclusão `island.boss` e `village.profile`, sem ativar a Vila.

| Cena | Fórmulas EN/ES | Chunk / fase |
|---|---|---|
| 1 | Good morning / Buenos días; My name is Ana / Me llamo Ana | morning / island.greet; my-name / island.name |
| 2 | I'm lost / Estoy perdida; I have a map / Tengo un mapa; I need help / Necesito ayuda | lost, need-help / island.help; have-map / island.have |
| 3 | Excuse me / Disculpe; Can you help me / Puede ayudarme | excuse / island.courtesy; can-help / island.help (aliases formais ES) |
| 4 | Do you need help / Necesita ayuda; I need water / Necesito agua | need-help-question, need-water / island.need |
| 5 | I'd like water, please / Quisiera agua, por favor; Thank you / Gracias | like-water / island.need; thanks / island.courtesy |
| 6 | Where is the station / Dónde está la estación; There / Allí | where-station, there / island.location |
| 7 | What's this / Qué es esto; It's a ticket / Es un billete / Es un boleto | what-this, ticket / island.identify (boleto alias) |
| 8 | Thank you very much / Muchas gracias; Goodbye / Adiós | help-thanks / island.help; bye / island.greet |

Novidade simples principal: traveller/traveler/viajero no título, com glossário tocável; demais palavras e fórmulas vêm de chunks/aliases ativos. O título espanhol segue a escolha editorial `El viajero perdido`; Ana usa corretamente o feminino `perdida` no diálogo. Não cobrar o substantivo novo nem concluir domínio por leitura, escuta, quiz ou rating. Glossário PT/EN disponível por toque e teclado; prática voluntária abre a fase existente e registra somente a evidência que ela realmente gerar.
