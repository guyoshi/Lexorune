# Lexoland — mapa geral (incremento visual de 06/12/2026)

> **Status e autoridade (09/12/2026):** Direção cartográfica aprovada, com relatório histórico de implementação. A navegação nunca substitui gates de servidor. Regras atuais de chegada em [entrada](WORLD_ARRIVAL_AND_MEMORY_CONSENT.md) e visuais em [design](DESIGN_SYSTEM.md); validar imagens/câmera no runtime. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/f2bd178555ff1830591d7f344fa527b24b4c4b7c/docs/game/LEXOLAND_ATLAS.md).


Direção aprovada pelo criador: Lexoland é um continente com regiões distintas. A jornada Pre-A1 começa em um arquipélago separado da costa; sua ilha de chegada é a maior do arquipélago. Os outros 14 mundos A1–B2 são regiões do continente e duas ilhas costeiras no mundo `debate`. Os seis mundos C1/C2 continuam apenas no catálogo futuro. O mapa não concede acesso: a autorização das fases permanece no servidor.

## Arte e navegação

- Arte original aprovada em `public/worlds/atlas/map.webp`, 1672×941, convertida da imagem criada para o projeto. WebP de 368 KB; contorno escuro, pastel e formas de adesivo conforme ADR-0015. Não contém texto, marcadores ou controle de acesso; nomes e estados são DOM sobreposto para PT/EN.
- Âncoras de 15 mundos e 14 conexões em `src/lib/lexoland-map.ts`. A rota marítima parte do cais da ilha inicial; caminhos terrestres acompanham trilhas e pontes da ilustração. Uma ligação desenhada não afirma que um mundo esteja liberado. No cliente atual só o arquipélago inicial é jogável; os demais mostram preparação.
- Medalhão circular com pequena ponta, símbolo de região e área interativa de ao menos 48 px. O mundo selecionado mantém aro amarelo, rótulo visível e `aria-pressed`. O mundo atual tem estado separado da seleção; os mundos futuros têm indicação de preparação. Textos e controles não são pintados no bitmap.
- Visão abre enquadrada no mundo atual, com vizinhos. Arrastar/rolar permite explorar; controles de zoom, visão geral e retorno ao mundo atual. A câmera centra a seleção, respeita os limites da arte e desliga deslocamento suave em `prefers-reduced-motion`.
- A cena conserva o dia no tema escuro: os controles usam os tokens do tema, a paisagem mantém as cores próprias. O mapa local das fases e suas regras de revelação não mudaram neste incremento.

## Limites e verificação

O roteiro visual A0–B2 é uma cartografia de planejamento. Não implica conteúdo jogável, conclusão CEFR ou liberação de novas regiões. Âncoras e curvas foram conferidas sobre a arte, mas a navegação autenticada em browser/mobile e o alinhamento em dispositivos físicos dependem de validação. O arquivo WebP preserva a arte sem custo ou chamada em runtime a serviço externo.

Testes `tests/lexoland-map.test.mjs`: 15 âncoras únicas dentro da imagem, cadeia de 14 conexões, travessias marítimas, enquadramento/clamp nos quatro níveis de zoom, estado de seleção distinto do acesso, limite de tamanho do recurso. `npm test` e `npm run build` no ambiente isolado precisam dependências locais; CI do commit deve ser conferido antes de declarar build aprovado.

Referências técnicas consultadas nesta unidade: [MDN Element.scrollTo](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTo), [W3C WCAG 2.2 Target Size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion). 48 px é escolha deste produto acima do mínimo WCAG de 24 px, não alegação de conformidade integral.
