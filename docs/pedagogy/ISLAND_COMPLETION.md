# Arquipélago: fechamento funcional do núcleo inicial — 07/12/2026

> **Status e autoridade (09/12/2026):** Relatório histórico de fechamento funcional do núcleo inicial em 07/12; não significa fechamento pedagógico, oralidade validada ou mundo completo. Estado posterior em [validação](ISLAND_VALIDATION_2026-12-08.md) e [contrato](LESSON_AUTHORING_CONTRACT.md). [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/2dcf301f079c81b26e675582af92bad8ef31292f/docs/pedagogy/ISLAND_COMPLETION.md).


O criador pediu disponibilizar o primeiro mundo inteiro em EN/ES e corrigir as fontes de fala do Lexo. Todo trabalho em main, sem PR. A versão atual já tinha 12 fases, 39 chunks nas dez fases regulares, 195 atividades ordinárias de prática, 10 especiais de prática, 49 de transferência e 49 de retenção por variante (303 atividades-base por variante). IDs, conteúdo-base, evidência anterior, grafo e critérios de desbloqueio preservados. Acrescentadas 28 combinações autorais por variante (112 novas, 43 por variante / 172 ao todo). Todos os 12 destinos agora oferecem prática suplementar após a prática principal.

## Conteúdo suplementar por fase

| ID | Combinações por variante |
|---|---:|
| island.name | 4 |
| island.state | 3 |
| island.have | 4 |
| island.need | 8 |
| island.location | 4 |
| island.help | 5 |
| island.greet | 2 |
| island.courtesy | 2 |
| island.repair | 3 |
| island.identify | 3 |
| island.book | 2 |
| island.boss | 3 |

Banco: ../../curriculum/v1/island-block-exercises.json. Exemplos: chegada/saída, agradecimento e desculpa, apresentação e devolução de pergunta, esclarecimento, estado, identificação e agradecimento, posse, pedidos, localização, ajuda, bilhetes e situações do Guardião. Modelos EN-GB/US e ES-ES/MX com variantes regionais; nomes fictícios, tokens provenientes de chunks ensinados, nenhuma aprovação por prática suplementar. Modelo e escuta antes de produção; feedback registrado, retomada adaptativa limitada, opções sem vocabulário novo. Combinações de mais de uma frase não usam rearranjo automático ambíguo. A atividade é complementar e opcional, não substitui transferência/retensão.

## Acesso sem IA externa

Preparação padrão seleciona contextos autorizados conforme objetivo e primeira frase aprovada por fase, sem enviar dados externos. O usuário revisa e confirma o pack completo pelo mesmo caminho de validação do servidor. Personalização com IA/JSON permanece disponível. Não libera todas fases de uma vez, nem altera gates. GitHub aguarda configuração/autorização, Drive OAuth e MCP adiados.

## Lexo

Somente duas fontes: banco oficial autoral e sugestões contextualizadas da IA. Removido editor de escrita pelo jogador; importação JSON, prévia, consentimento e remoção continuam. Categorias internas (general, interest, practice, ocasiões) representam tema, não uma terceira fonte. Importações anteriores são indistinguíveis pela origem (mesmo ID/esquema) e foram preservadas; podem ser removidas pelo usuário. Não prometer detectar se JSON foi de fato produzido por uma IA.

## Verificação

Migração 20261207221519 aplicada. Regressão SQL sintética em transação rollback: quatro rotas completas, 12 aprovações cada, 172 modelos e produções corretas, sem alterar contagem de aprovações, sem registros reais. Testes também garantem a exigência de todos os chunks de cada modelo e ausência de tokens novos fora de exceções explícitas. CI run 47932084739 no commit ac16275: 154/154 testes, build e npm audit produção 0. Não confundir CI com publicação Cloudflare ou teste de navegador autenticado.

## Limites de fechamento

Núcleo completo para piloto jogável; não equivale a curso Pre-A1 certificado. 39 chunks e combinações não demonstram o orçamento de 100 unidades receptivas de LEVEL_READINESS.md. Ainda precisa ampliar e validar inventário lexical, testar falantes humanos, áudio e dispositivos reais, avaliação fonética, tarefas orais independentes e cultura. Novas combinações usam o player com fallback TTS; não gerar novos arquivos de áudio pagos sem autorização. Não criar mundo 2 nesta entrega. Manter auditoria curricular e testes reais antes de afirmar proficiência.

Referências metodológicas existentes: CEFR Companion Volume (Council of Europe), LESSON_QUALITY.md, LEVEL_READINESS.md e PHASE_CONTENT_LEDGER.md.


08/12/2026 — Auditoria alpha da Ilha a pedido do criador. Revisão estática do banco e percurso nas quatro variantes, 303 atividades-base por variante (205 práticas, 49 transferências, 49 retenções), 43 combinações por variante (172), duas descobertas (24 IDs de expressão nas quatro variantes). Corrigidos: exemplos de substituição no runtime limitados aos chunks apresentados ou fases aprovadas; padrão have you got UK e boleto MX; balões em inglês-alvo/interface EN usam pistas semânticas em vez de resposta literal; alternativas de revisão deduplicadas por forma/família semântica, pula sem avaliar se insuficientes; leitura Livro remove estados físicos não exigidos pelo grafo e mantém perguntas/respostas, variante MX; atividade opcional usa alternativas contextualizadas, nova tentativa com explicação, ordem embaralhada, fala facultativa com montagem apenas ao abrir; blocos disponíveis na fase retomada, IA explicitamente opcional, ordem do modelo distinguida de julgamento gramatical. Nenhum ID, gate, recibo, número de versão oficial ou esquema de dados modificado. Regressão real Supabase `adaptive_all_routes_regression.sql` executada em transação rollback: quatro rotas completas, 172 combinações, retornou verificação de sucesso. CI da primeira correção 54d841e (48037342646) testes/build/audit com sucesso; testes abrangentes novos a conferir. A leitura de `supabase.com/changelog.md` não estava acessível, sem migração nesta entrega. Fontes: Nation (2007), https://doi.org/10.2167/illt039.0; CEFR Companion Volume https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search; recuperação espaçada https://doi.org/10.1177/13621688211053525. Não confundir teste de código/SQL com uso humano. Ainda pendente: E2E autenticado real em desktop/mobile, microfone e voz regional, fluxo 24h real/multiaparelho, inventário de 100 unidades receptivas/60 produtivas de LEVEL_READINESS, publicação. 0.2.0 proposta como alpha após validação, não promoção automática nem Pre-A1 certificado. 0.1.1 permanece até aprovação explícita.
