# Fish Audio — registro de custos de produção
Status: vigente — registro acumulado de geração; atualizar a cada novo lote.

Registro acumulado de tudo que foi gerado no Fish Audio para o Lexorune, para estimar pedidos futuros. Atualizar a cada nova geração (uma linha por lote).

## Como a cobrança funciona
- Gerado pelo conector oficial Fish Audio (MCP `https://api.fish.audio/mcp`, login OAuth, equipe "My Team"), sem chave de API no chat.
- Custo: **1 crédito por byte UTF-8 do texto** (acentos e `¿¡` contam 2 bytes; tags de áudio contam). Falha é reembolsada; chamada idêntica em até 5 min é grátis.
- Ordem de consumo: créditos do pacote (plano gratuito: 9.000 + 1.000 extra por ciclo) → depois **crédito de API (USD)**, automaticamente, pelo mesmo conector. Para continuar quando o pacote acabar, basta ter saldo de API em https://fish.audio/go-premium/.
- Limite do plano gratuito: 500 bytes por chamada (fala individual cabe com folga).
- Saldo atual: pedir a Claude `get_credit_balance` (ou ver em fish.audio).

## Referências rápidas para estimar
| Tipo de peça | Unidade | Custo médio observado |
|---|---|---|
| Fala curta de diálogo (2–6 palavras) | 1 fala | 6–30 créditos (média ≈ 15) |
| Curta-metragem ~42 s, 11 falas | 1 idioma | ≈ 150–170 créditos |
| Livro ilustrado Pre-A1, 8 páginas / 14 falas | 1 idioma | ≈ 175–185 créditos (sem reaproveitar) |
| Narração corrida (audiolivro longo) | 1.000 caracteres | ≈ 1.000–1.100 créditos |

Só a mesma voz com o mesmo texto não custa de novo (o arquivo é copiado). Variantes de sotaque (en-GB/en-US, es-ES/es-MX) geram sempre com vozes próprias.

## Lançamentos
| Data | Lote | Itens | Créditos | Observação |
|---|---|---|---|---|
| 10/12/2026 | Curta "A Glass of Water" — EN | 11 falas (Ana, Barista) | 152 | en-GB = en-US (mesmas vozes) |
| 10/12/2026 | Curta "Un vaso de agua" — ES | 11 falas | 170 | es-ES = es-MX |
| 10/12/2026 | Livro "O viajante perdido" — EN | 10 falas novas (4 reaproveitadas do curta) | 175 | inclui atendente (woman-2) |
| 10/12/2026 | Livro "El viajero perdido" — ES | 10 falas novas (4 reaproveitadas; p07-b ES/MX separadas) | 185 | |
| 10/12/2026 | Refação: Barista/habitante ES com voz masculina | 5 falas | 61 | voz anterior (Ale Happy) soava feminina |
| 10/12/2026 | Testes de sotaque es-ES ("Casa. Caza.") | 6 vozes | 66 | escolhidas as 3 com distinción |
| 10/12/2026 | Livro — en-GB com vozes britânicas | 14 falas | 235 | substitui cópia das vozes US |
| 10/12/2026 | Livro — es-ES com vozes de Espanha | 14 falas | 257 | substitui cópia das vozes MX |
| 11/12/2026 | Filme I-060 Welcome to our village — en-US | 16 falas | 580 | Lexo=Rune, Charlie=man-1, Oliver=Verity (a validar) |
| 11/12/2026 | Filme I-060 Bienvenido a nuestro pueblo — es-MX | 16 falas + testes | 596 | Lexo=Rune, Chispín=man-1, Saltín=Gilberto Mora (a validar) |
| 11/12/2026 | Filme I-060 — Lexo (L01, L16) com a voz oficial do Lexo, en-US e57e63ff… e es-MX com a voz es-ES e1188eae… | 4 falas | 93 | substitui Rune nessas falas |
| | **Total acumulado** | **119 gerações** | **2.570** | ver saldo com `get_credit_balance` |

## Elenco usado (IDs Fish)
| Papel | EN (en-US) | ES (es-MX) |
|---|---|---|
| woman-1 — Ana | f6a19fe5ab494e1fa51bb1476d583a44 (Abby) | 2f9812acd7b345cd8f9f61cafe5a2806 (Ale Happy) |
| man-1 — Barista / habitante | 802e3bc2b27e49c2995d23ef70e6ac89 (Energetic Male) | 6503f7c20e954c4ba7712df717f3045a (Adam Velocidad) |
| woman-2 — atendente da estação | bddf65d5a84c4a9aa36b7136bdac57a9 (Women KatKat) | 5e816f5a0658460b960881a24733c418 (Mujer) |
| Rune — narrador PT-BR | 761fdd3faa1c4b639d2fab5994dc47f9 (Professor xico) | — (EN: beb44e5f… / 0327fdb5… a validar) |

en-GB: woman-1 b85455e9… (British woman accent), man-1 f46db4bd… (british), woman-2 91f2fede… (British Female). es-ES: woman-1 9eaaf7f8… (Castellano), man-1 5bb94403… (Castellano), woman-2 31ad80dd… (españa).

Configuração completa por locale: `assets/voices/voice-cast.json`. Processo de produção: [FILM_PRODUCTION_STANDARD](../standards/FILM_PRODUCTION_STANDARD.md).
