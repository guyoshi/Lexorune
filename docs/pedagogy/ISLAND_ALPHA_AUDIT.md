# Auditoria do mundo 1 — 08/12/2026

> **Status e autoridade (09/12/2026):** Auditoria histórica de 08/12; descreve objetivos e verificações daquela base. Não substituir a pendência de auditoria das 203 unidades base do [contrato atual](LESSON_AUTHORING_CONTRACT.md), nem comprovar proficiência ou publicação. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/2dcf301f079c81b26e675582af92bad8ef31292f/docs/pedagogy/ISLAND_ALPHA_AUDIT.md).


| Fase | Objetivo | Revisão |
|---|---|---|
| Cumprimentos | cumprimentar e despedir | reconhecer sentido, falar, recordar em situação distinta |
| Cortesia | agradecer, pedir licença, desculpar | distinguir intenção e aceitar formas previstas |
| Apresentações | nome e pergunta | substituir nomes fictícios, devolver pergunta |
| Esclarecimento | entender e reparar | contraste entender/repetir/devagar/significado |
| Estado | como está | distinguir afirmativo/negativo e estado |
| Identificar | objeto e pergunta | artigos e água sem artigo, billete/boleto |
| Posse | ter e perguntar | have you got / do you have; afirmação e negação |
| Necessidades | necessidade/vontade/pedido | exemplos cumulativos sem antecipar palavras |
| Localização | onde, aqui e ali | combinar lugar e pedido de cortesia |
| Ajuda | pedir ajuda e declarar problema | aplicação cumulativa |
| Livro | ler bilhetes | só repertório permitido pelo grafo, perguntas de nome/posse/necessidade |
| Guardião | aplicação escrita | sete situações e texto, sem inferir fluência oral |
| Duas descobertas | fórmulas informais | seis por variante, contexto, áudio, fala opcional e revisão após 24h |

A auditoria verifica estrutura, conteúdo, coerência das pistas, gradação, alternativas, elegibilidade e limites da evidência; não é avaliação humana de aquisição. Cada combinação é opcional, sem substituir desafio. O próximo marco requer testar uma conta nova no navegador e dispositivo, fechar lacunas de inventário e verificar entrega. 

08/12/2026 — Auditoria alpha da Ilha a pedido do criador. Revisão estática do banco e percurso nas quatro variantes, 303 atividades-base por variante (205 práticas, 49 transferências, 49 retenções), 43 combinações por variante (172), duas descobertas (24 IDs de expressão nas quatro variantes). Corrigidos: exemplos de substituição no runtime limitados aos chunks apresentados ou fases aprovadas; padrão have you got UK e boleto MX; balões em inglês-alvo/interface EN usam pistas semânticas em vez de resposta literal; alternativas de revisão deduplicadas por forma/família semântica, pula sem avaliar se insuficientes; leitura Livro remove estados físicos não exigidos pelo grafo e mantém perguntas/respostas, variante MX; atividade opcional usa alternativas contextualizadas, nova tentativa com explicação, ordem embaralhada, fala facultativa com montagem apenas ao abrir; blocos disponíveis na fase retomada, IA explicitamente opcional, ordem do modelo distinguida de julgamento gramatical. Nenhum ID, gate, recibo, número de versão oficial ou esquema de dados modificado. Regressão real Supabase `adaptive_all_routes_regression.sql` executada em transação rollback: quatro rotas completas, 172 combinações, retornou verificação de sucesso. CI da primeira correção 54d841e (48037342646) testes/build/audit com sucesso; testes abrangentes novos a conferir. A leitura de `supabase.com/changelog.md` não estava acessível, sem migração nesta entrega. Fontes: Nation (2007), https://doi.org/10.2167/illt039.0; CEFR Companion Volume https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search; recuperação espaçada https://doi.org/10.1177/13621688211053525. Não confundir teste de código/SQL com uso humano. Ainda pendente: E2E autenticado real em desktop/mobile, microfone e voz regional, fluxo 24h real/multiaparelho, inventário de 100 unidades receptivas/60 produtivas de LEVEL_READINESS, publicação. 0.2.0 proposta como alpha após validação, não promoção automática nem Pre-A1 certificado. 0.1.1 permanece até aprovação explícita.


08/12/2026 — Complemento executado: 64 unidades lexicais por variante, dois postais opcionais e classificação persistente de grafia. SQL das quatro rotas, sincronização e revisão passou em rollback. Produção HTTP e imagem externa confirmadas. Cobertura de frequência ainda incompleta: 32/100 EN e 29/100 ES; testes humanos e de aparelhos reais pendentes. [Relatório de validação](ISLAND_VALIDATION_2026-12-08.md).
