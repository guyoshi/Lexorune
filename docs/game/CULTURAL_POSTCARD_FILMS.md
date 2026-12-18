# Postais culturais audiovisuais — I-101
Status: aprovada por Gui em 16/12/2026 (I-101) — primeiro lote de 15 postais × 3 variantes, com 45 versões audiovisuais no player do Cinema; validação e publicação dependem dos gates (WQC-10b).
Aprovado por Gui em 16/12/2026. Primeiro lote: 15 slots na ordem do catálogo (dois da Ilha, dois da Vila, dois da Floresta, dois da Cidade, dois do Deserto, dois das Montanhas, dois do Futuro e o primeiro do Oceano), 45 versões EN-GB/EN-US/ES-ES. ES-MX permanece congelado. Temas e narração localizados, não tradução literal do inglês para espanhol. Fotos reais, seis trechos, vídeo/áudio de cerca de 28–31 s, fonte cultural, créditos individuais, trilhas VTT sincronizadas, pergunta cultural. Vozes locais Piper Alba, LJ Speech e Sharvard (créditos no player). São prévias autorais, sem afirmar revisão humana da narração ou teste de eficácia. Sem custos de serviço pago.

## Motor e pedagogia
- Catálogo: src/lib/collections/postcard-films.ts. A mídia pertence aos postais, não libera o mundo nem duplica a coleção do Cinema. FilmPlayer partilhado com Cinema; um renderer fotográfico, áudio Opus e WebVTT por variante. Os exportados MP4 servem para inspeção fora do app.
- A legenda única traduzida reduz competição visual no começo; oferecer alvo, tradução, ambas ou nenhuma, com velocidade/repetição e transcrição. O espanhol traz português e inglês de suporte. O inglês britânico e americano usam seu próprio áudio e legenda. Terceiros mantêm limites das trilhas oferecidas pelo provedor.
- Perguntas culturais em idioma da interface nos primeiros níveis; a partir de A2, preferir alvo quando o repertório permite. O quiz deste lote começa no idioma de suporte e permite alternar para o alvo em todos os 15; revisão pedagógica humana de dificuldade pendente. A compreensão cultural é opcional, sem crédito de idioma. Só as respostas corretas de reconhecimento de itens ensinados integram revisão e mochila.
- Cada postal futuro precisa seguir WQC-10b, incluindo correção de fontes e validação visual/licenças/variante, não apenas a existência de vídeo. Créditos e ajustes de enquadramento constam do catálogo. Evitar transformar as imagens ilustrativas em identificação factual de local quando não comprovado.

## Continuidade por repertório
| Origem | Reutilização posterior | Condição |
|---|---|---|
| Ilha 01 (tea, cup, Welcome!) | Vila: convite, Fancy a cuppa? (EN-GB); acolhimento NPC | IDs de reconhecimento observados; alternativa Justificada pelo núcleo |
| Ilha extra 01 (See you!, Take care!, Cheers!) | NPC despedida ou agradecimento informal | usar só expressão observada e registro apropriado |
| Ilha extra 02 (No worries!) | animal atrasado na Ilha; retomada em Floresta (I'm running late) | resposta em contexto, sem exigir segredo |
| Vila postal 01 (street, address, neighbourhood) | Cidade: endereço e direções | currículo principal ensina essenciais mesmo sem postal |
| Vila postal 02 (door, home, neighbour) | convite/visita e diálogo NPC | usar conteúdo observado quando elegível |
| ES Ilha (casa, bienvenido, visita) → Vila (patio, vecino, maceta) | receber alguém, visitar um pátio | diálogo em espanhol apropriado à região, não traduzir as escolhas inglesas |
| Sons Ilha (TH, ship/sheep) → Vila (live/leave, full/fool, hat/at; espanhol r/rr, ñ, b/v) | revisão com pares novos, histórico individual | treino de percepção real; sem nota do Guardião |
O motor de NPC já recebe knownItems da aventura/variante, incluindo recibos extras. As primeiras adaptações usam Welcome! e Cheers! quando conhecidos. Ainda falta autorar todos os diálogos reais da Lexovila e ampliar as conexões concretas. Próximos mundos devem atualizar esta matriz com IDs, consumidor e alternativa.

18/12/2026 — Correção de tela vazia relatada por Gui: o postal carrega explicitamente os estilos do Cinema, mantém navegação de retorno fora do componente lazy, captura erros de importação/renderização e mostra estado de carregamento/erro do renderer ao vivo. O player continua partilhado; perguntas culturais conduzidas por Lexo, passo a passo lexical pelo modelo Saudação Escondida. Nenhum crédito por assistir. As 45 variantes têm caminhos de mídia presentes na árvore; as seis variantes da Ilha têm seis quadros cada, sem arquivo de imagem ausente. Teste de reprodução no aparelho e publicação permanecem necessários.
