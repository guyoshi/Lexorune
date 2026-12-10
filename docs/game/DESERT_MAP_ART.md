# Mundo 5 · Deserto dos Exploradores — arte do mapa (09/12/2026)

> **Status e autoridade (09/12/2026):** Relatório editorial do mundo 5, arte e prévia; coordenadas iniciais aproximadas são históricas, integração posterior define a prévia. Evento de mudança de plataforma continua ideia. Pergunta sobre meio de transporte aprovada, mas não ativada antes de aula autorizada, persistência/eligibilidade e consentimento. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/f2bd178555ff1830591d7f344fa527b24b4c4b7c/docs/game/DESERT_MAP_ART.md).


O fundo autoral está em `public/worlds/05-desert/map/map.webp` (1672 × 941, WebP), junto aos mapas dos mundos 1–4. É um panorama de terraços de arenito, pontes altas, oásis e dunas em ocre, terracota, coral, violeta e turquesa. Atravessar o portal solar encerra visualmente a jornada A1. A imagem não contém números, botões ou rótulos: rota e interações deverão ficar em camadas acessíveis separadas, conforme os mapas anteriores.

As posições abaixo são **referências editoriais aproximadas** para a futura configuração; nenhum ponto ou rota foi alterado no código. Inspecionar no Studio e ajustar sobre a imagem antes de publicar, sem reivindicar validação de clique nesta entrega.

| Ordem | ID EN/ES | Referência na imagem | x%, y% |
|---|---|---|---|
| 1 | desert.directions | Bússola e cruzamento inferior esquerdo | 13, 83 |
| 2 | desert.transport | Plataforma e bilheteria do deserto | 26, 54 |
| 3 | desert.reservation | Hospedaria à beira do oásis | 43, 74 |
| 4 | desert.rules | Arco de controle e sinais pictográficos | 52, 49 |
| 5 | desert.messages | Torre de recados | 66, 32 |
| 6 | desert.emergency | Posto de assistência e água | 87, 56 |
| 7 | desert.connected / desert.spelling | Círculo de pedras sonoras | 32, 28 |
| 8 | desert.a1check | Portal solar elevado | 88, 15 |

As fases de inglês e espanhol compartilham locais, embora a sétima tenha IDs e foco distintos. A rota pode explorar os caminhos em curvas, descer da torre ao posto de ajuda e retornar pelas passagens superiores rumo às pedras e ao portal. O traçado e os pré-requisitos permanecem trabalho posterior; não inferir desbloqueio da geografia decorativa.

Reservas visuais do plano existente: placa da estação para `desert.postcard.01`; mala junto à hospedaria para `desert.postcard.02`; pequeno abrigo lateral perto da plataforma como possível entrada da coleção global de jogos. O jogo de palavras cruzadas exige aprovação individual e ensino ortográfico anterior, sem implementação nesta entrega. As cavernas, pontes e ruínas menores deixam espaço para descobertas futuras sem anunciá-las.

A arte foi inspecionada em sua resolução final após conversão. Não foram criadas aulas, botões, coordenadas interativas, conteúdo opcional nem liberação de mundo. A versão do app permanece 0.2.0.

## Integração editorial — 09/12/2026
Mapa oficial inspecionado diretamente pelo arquivo WebP versionado. Studio > Aulas > Mundos 3 a 5 agora inclui Deserto, 8 fases por variante EN-GB/US e ES-ES/MX. Posições refinadas para os pontos de acesso aos cenários: bússola (15,84), estação (24,61), oásis (44,82), arco (52,57), torre (66,42), assistência (86,65), pedras (32,29), portal solar (87,19). Trilhas percentuais seguem a rede de caminhos pintados, separadas dos pré-requisitos lineares; a geometria decorativa não autoriza avanço. A oitava fase já é a travessia A1, sem inventar fase de boss. Foco persistido por mundo e locale, câmera, fade e movimento reduzido reaproveitados. Cinco reservas: placa misteriosa (directions, proposta), partida (transport, proposta), postais de estação e hospedaria (transport e reservation, âncoras do plano), abrigo de jogos (transport, plano). Não foi encontrado edifício obrigatório ausente; eventual placa de estação pode ser prop separado. Não ativar cruzadas antes de aprovação individual e repertório ortográfico ensinado. Sugestão de evento: mudança de plataforma ou aviso de partida, integrado ao checkpoint quando aulas forem autoradas. Pergunta opcional natural sobre meio de transporte favorito ou estilo de viagem, apenas se memória consentida ainda não contiver resposta e houver espaçamento; nenhuma nova pergunta implementada. Sem aulas, minigames, eventos ou desbloqueio real; produção inalterada. CI e inspeção autenticada da navegação pendentes nesta alteração; versão 0.2.0 mantida.


09/12/2026 — Aprovação permanente do criador: implementar perguntas pessoais naturais e opcionais quando uma resposta tiver uso real em diálogos ou contextos futuros; não solicitar dados sem consumidor identificado. Cada pergunta deve declarar campo global, consentimento, condição de oportunidade, regra anti-repetição e uso concreto por resposta. Opções de TODAS as perguntas pessoais devem apresentar texto de apoio e equivalente natural no idioma-alvo, inclusive variantes; evitar duplicar texto idêntico. Perguntas também bilíngues no início. Imersão progressiva conforme compreensão observada, não fase fixa/autodeclaração: em níveis avançados B1/B2+ preferir perguntas, opções e diálogos no alvo, tradução sob demanda pelo ?. Interface administrativa, segurança e consentimento permanecem no idioma da interface. Não transformar pergunta em teste, não penalizar resposta/recusa, não interromper aula. Autorização permanente não libera mundos/aulas, minigames, IA paga ou dados externos. Deserto: pergunta de meio de transporte aprovada, catálogo e falas por resposta preparados, ligar a campo global estruturado e ao encontro após desert.transport quando houver conteúdo autorizado; não ativar enquanto persistência/eligibilidade não estiverem integradas. Interesses e subinteresses existentes têm diálogo local; dados específicos livres continuam opcionais para contexto manual autorizado, não fingir que IA nativa já usa memória automática.

## Correção de trilhas (10/12/2026)
A rede da prévia do Deserto tinha dois ramais próximos à trilha de assistência sem junção exata (69,66 e 74,63). Removida a ligação redundante, unificado o ramal leste em (74,65) e preservada a bifurcação (63,53). Todas as oito âncoras permanecem nas posições anteriores e a rede é conexa. `upcomingTrailPaths` converte as polilinhas em segmentos quadráticos com curvas suaves, preservando marcadores e interseções compartilhadas, para Floresta/Cidade/Deserto; sem alterar a arte, portal da Floresta, fases, autorização ou extras. Testes estruturais adicionados; alinhamento visual no aparelho e deploy precisam ser confirmados. Referência: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-linejoin .
