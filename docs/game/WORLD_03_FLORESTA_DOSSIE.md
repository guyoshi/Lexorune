# Dossiê do Mundo 3 — Floresta da Rotina (WQC-01 a WQC-08)

> **Status (16/12/2026): dossiê aprovado por Gui; mundo autorado, ativado e com rota de servidor escrita** ([marcos](../management/MILESTONES.md), [rota de servidor](../technical/FOREST_SERVER_ROUTE.md)). O texto abaixo fica como registro do dossiê: itens criativos que diziam `proposto` foram decididos na autoria, e o estado real está no código e nos marcos, não aqui. Segue o [checklist](../standards/WORLD_CREATION_CHECKLIST.md). Base: `curriculum/worlds/03-forest/{en,es}.json`, [acervo e jogos por mundo](ACERVO_E_JOGOS_POR_MUNDO.md) (aprovado 16/12), catálogos reais na main.

## WQC-01 — Continuidade, nível e escopo
Floresta da Rotina, A1, depois da Vila. Tema: rotinas, tempo, preferências, clima. Escopo ativo: EN-GB/EN-US e ES-ES (ES-MX congelado, I-084). **EN 9 fases, ES 9 fases**, não traduzidas uma da outra: EN tem `forest.pronunciation` (terminações -s, formas fracas), ES tem `forest.reflexive` (reflexivos na rotina).
Macro-habilidades: `forest.s1` (descrever e comparar rotinas), `forest.s2` (ouvir e ler tempo/previsão), `forest.s3` (interagir sobre gostos e frequência). Pré-requisito: Vila concluída; revisão em espiral de Vila e Ilha. Vocabulário novo planejado: EN 158 formas, ES equivalente por variante.
Repercussão em outros mundos: acervo (seção WQC-05–07), Lexovila (retomadas de Oliver e Charlie, Hazel candidata), Studio, marcos.
O banco tem 10 fases por língua porque a fase de avaliação `forest.boss` (Guardião) entra além das 9 de aula. Hoje as pendências de pesquisa estão em WQC-02; 9 fases autoradas não equivalem a mundo completo.
Pendência registrada: auditoria de interrogativos abertos da Vila (why/when, 3ª pessoa) em G03-2/G03-4 deve ser considerada ao ensinar `forest.thirdperson` e `forest.schedule`.

## WQC-02 — Pesquisa curricular e linguística (estado)
Registro original de 16/12: `validate:expressions -- --world forest` dava 0 erros estruturais e 6 pendências (pesquisa ausente e 3 descobertas fora do catálogo). **Estado atual (16/12, após a autoria):** `curriculum/worlds/03-forest/expression-research.json` existe e as 5 descobertas estão no catálogo jogável; a verificação dá **0 erros estruturais e 25 pendências** (`frequency pending` em `forest.extra.01/02` e formas como `f-core-weather`, `f-core-waiting`, `f-core-finish`, `f-core-once`, `f-core-metoo`, `f-core-reflexive`, `f-core-bus-es`; `not researched` em `forest.thirdperson`, `forest.frequency`, `forest.likes`, `forest.now`, `forest.schedule`). São lacunas de pesquisa/frequência por língua-variante, não de estrutura: mundo com pendência não conta como completo (regra 3e). Números de 09/12 para `validate:lessons` não valem mais; rodar de novo antes de usar.

## WQC-03 — Plano de fases (EN) e diferenças ES
| # | ID | Situação / tarefa final | Gramática | Novas formas |
|---|---|---|---|---:|
| 1 | forest.routine | Descrever um dia próprio ou fictício em sequência | present simple I/you/we/they; do/don't | 30 |
| 2 | forest.thirdperson | Comparar a rotina de duas personagens, perguntar horários | 3ª pessoa -s; does/doesn't | 12 |
| 3 | forest.time | Ouvir horários e marcar três compromissos | cardinais 21–1000; ordinais; at/on/in | 38 |
| 4 | forest.frequency | Entrevistar colega e relatar hábitos | always/often/usually/sometimes/never; how often; before/after | 13 |
| 5 | forest.likes | Achar interesse comum e sugerir atividade | like/love/hate + noun/-ing; prefer; pronomes objeto | 21 |
| 6 | forest.now | Comparar imagem de agora com a rotina | present continuous; simple vs continuous | 14 |
| 7 | forest.weather | Interpretar previsão e escolher roupa e atividade | it's raining; adjetivos; wear | 19 |
| 8 | forest.pronunciation | Distinguir por áudio pessoa e ação; repetir de modo inteligível | -s /s z ɪz/; contrações; formas fracas | 11 |
| 9 | forest.schedule | Ler agenda, ouvir mudança de horário e transmiti-la (mediação) | first/then; perguntas; conectivos | 0 (integra) |
ES: mesmas funções com gramática própria (presente -ar/-er/-ir e irregulares, es la/son las, gustar/encantar, estar + gerundio, hacer frío/llover) e fase 8 `forest.reflexive` (levantarse, ducharse; 9 formas). Contagem ES: 28/11/37/14/21/11/18/9/0.
Cada fase deve cumprir o quadro de qualidade da seção 3 do checklist (comparação com `island.greet`) na autoria; nada disso foi autorado.

## WQC-04 — Mapa, história e personagens
- Personagem do mundo: esquilo **Hazel / Avellana** (rotina, horários, lazer, música), já no elenco v1 do [NPC_CATALOG](NPC_CATALOG.md). Resgate e Guardião das Runas da Floresta (figura de pedra/madeira/luz do bioma) pelo mesmo motor comum de Guardiões; detalhes visuais e falas ainda por propor.
- Descobertas já aprovadas para o mundo: expressões `forest.extra.01` (O relógio atrasado) e `forest.extra.02` (O dia corrido), 2 postais, 1 descoberta fonética `forest.secret.phonetics.01` (relógio de madeira, pai `forest.time`). Âncoras de conhecimento do mundo: parques de Londres (bench) e Lake District (EN), Chapultepec e Patagônia (ES).
- Lexovila: retomadas de Oliver (mapas/gostos) e Charlie (bola/gostos); Hazel e a árvore dela continuam candidatas.
- **Proposto:** mapa de trilhas do parque ligando as 9 fases em ordem; arte nova só do mapa e do Guardião (custo de imagem exige aprovação).

## WQC-05 — Jogos (nominal)
| Jogo | Edição na Floresta | Libera por | Decisão |
|---|---|---|---|
| Caça ao Som | nível 3 (roupas, clima) | `forest.weather` | proposto |
| Portas Encantadas | nível 2 (rotina e tempo nas pistas) | `forest.frequency` | proposto |
| Mercado Encantado | sem nível novo (cardápio fica na Cidade) | — | proposto: não ampliar |
| Runas da Memória | estreia nível 1 | `forest.routine` | proposto (ficha e aprovação própria) |
| Corrente de Frases | estreia nível 1 | `forest.likes` | proposto (ficha e aprovação própria) |
Mecânica nova: nenhuma além das já aprovadas em conceito; Runas e Corrente exigem ficha e aprovação específica antes de código.

## WQC-06 — Biblioteca (2 livros novos, acumulado 4)
Rever primeiro: O viajante perdido e De quem é a bolsa? (Vila) continuam. Títulos **provisórios** a discutir:
1. **A manhã de Hazel / Hazel's Morning** (EN) · **La mañana de Avellana** (ES): história curta original sobre o dia do esquilo (rotina, horas), abre depois de `forest.time`; ~90% repertório conhecido.
2. **O dia do parque / The Park Day** (EN) · **Un día en el parque** (ES): original de clima e roupas com mudança de plano, abre depois de `forest.weather`.
Ambos originais da casa, sem direitos externos; áudio por frase/personagem só com orçamento aprovado. Alternativa: um clássico legal curto no lugar de um (a pesquisar item a item).

## WQC-07 — Cinema (1 curta própria + 1 externo)
- **Curta própria (proposto):** **O relógio atrasado / The Late Clock** (EN) · **El reloj atrasado** (ES): Hazel perde o horário, mostra `Hang on a sec`, `I'm running late` (liga aos extras). ~2 min, abre depois de `forest.time`; produção segue o [padrão de filme](../standards/FILM_PRODUCTION_STANDARD.md); custo a estimar.
- **Externo:** candidato a pesquisar (sotaque variado, rotina/gostos), por título e URL oficial; não fixo ainda. Nada será baixado nem copiado; só link/incorporação permitida.

## WQC-08 — Decisões pendentes (estado `proposto` = aguarda Gui)
| Item | Estado |
|---|---|
| Plano de 9 fases EN / 9 ES (WQC-03) | aprovado (16/12) |
| Hazel + Guardião da Floresta | aprovado (16/12); desenho do Guardião fica a critério da IA, Gui gera a imagem |
| Mapa de trilhas | já existe (`public/worlds/03-forest/map/map.webp` e `upcoming-world-maps.ts`); só analisar e ligar às fases |
| Runas da Memória e Corrente de Frases estreiam na Floresta | aprovado (16/12, só a posição; desenvolvimento depois) |
| Portas Encantadas nível 2 (eixo dia/hora) | aprovado (16/12) |
| Caça ao Som nível 3 | aprovado (16/12) com palavras combinadas e pares parecidos (work/walk etc.), usando só itens já praticados |
| Mercado sem nível novo | aprovado (16/12, implícito) |
| Livros: A manhã de Hazel; O dia do parque | aprovado (16/12); clássicos de domínio público não entram na Floresta |
| Curta: O relógio atrasado | aprovado (16/12); versão ES em discussão |
| Vídeo externo | proposto: pesquisar candidatos e trazer lista |
| Custo de áudio (Fish), imagem e vídeo | **sem aprovação**; estimativas só depois |

## Estado dos WQC
WQC-01 a 04: preparado nesta rodada (documental), WQC-04 depende de arte. WQC-05 a 08: proposto, sem decisão. **WQC-09 a 12: pendente** (autoria, mídia, validação, eficácia); só começam após as aprovações acima.

## Estimativa de áudio (16/12/2026, não aprovada, nada gerado)
Regra de cobrança: 1 crédito por byte de texto ([custos](../management/FISH_AUDIO_COSTS.md)); plano grátis dá cerca de 10.000 créditos por ciclo. Base: textos do banco da Floresta (`src/lib/worlds/forest/content.ts`) multiplicados pela proporção real de áudio da Vila (modelo + exemplos + diálogos ≈ 1,6–1,7× o texto-modelo).
| Peça | Créditos (aprox.) |
|---|---:|
| Aulas EN-GB | 3.100 |
| Aulas EN-US | 3.100 |
| Aulas ES-ES | 3.400 |
| Extras (2 expressões, 2 postais, fonética) | 450 |
| Livros A manhã de Hazel e O dia do parque (3 variantes) | 1.200 |
| Curta O relógio atrasado (EN + ES) | 320–560 |
| Guardião e Hazel (falas) | 900 |
| Portas nível 2 (pistas de dia/hora) | 600 |
| **Total estimado** | **≈ 13.000 (faixa 11.000–15.000)** |
Sem custo estimado: ambiência sonora da Floresta (hoje só Ilha e Vila têm; ver abaixo) e arte do Guardião (Gui gera). A faixa pode cair se reaproveitarmos textos já gerados (mesma voz e texto não cobra de novo) ou subir com aulas mais longas. Gerar só após aprovação de Gui e por lotes, registrando em FISH_AUDIO_COSTS.md.

## Estado da autoria (WQC-09)
Banco de chunks da Floresta autorado: 76 linhas EN, 77 ES, 9 fases cada, com prompts de prática, transferência e revisão em PT/EN. Teste `tests/forest-bank.test.mjs` confere ordem de fases do currículo e completude. **Ainda não ligado à rota do aluno**: faltam pesquisa de expressões, diálogos, exercícios, manifestos de aula, Guardião, mapa conectado e revisão humana. Status WQC-09: em andamento.

### Atualização 16/12/2026 (Gui aprovou o plano; áudio será gerado por ele no Studio)
Feito: `src/lib/forest-study.ts` (fases, atividades e dicas EN-GB/EN-US/ES-ES, com variantes movie/favorite) e opção "3 · Floresta" no Laboratório de aulas do Studio (item `forest-lessons-lab`). Falta, nesta ordem: diálogos e composições por fase, atividades de referência e manifestos de aula (`validate:lessons`), inventário de áudio para o Studio, pesquisa de expressões (`expression-research.json`), 5 descobertas (extras, postais, fonética), Guardião e cena de resgate, Portas nível 2 e Caça ao Som nível 3, livros e curta, ambiência. Ativar a Floresta para alunos exige migração no servidor (pacote de ensino e rota do mundo), que Gui roda; não executei nada no servidor.
