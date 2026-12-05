# Changelog
## Planejamento — ADR-0008
- Auditoria curricular e dimensionamento flexível, nivelamento automático, pack obrigatório antes de cada mundo e perfil próprio sem importação de memória GPT.
- Nova etapa 16: laboratório de aprendizagem, correção e regressão integral. Documentação apenas; runtime/DB inalterados.
## 0.0.7-dev — incremento 10.1
- Mapa de fases interativo, ícones vetoriais e rótulos curtos; registro com IDs e pré-requisitos do blueprint.
- Validador de checkpoints parametrizado e registro de conteúdo inicial; somente fase 1 jogável. CI: 34/34 testes e build aprovados; servidor multi-fase, deploy e E2E pendentes.
## 0.0.7-dev — incremento 9.1
- Cartões English/Español com bandeiras e regiões; tela inicial e resumo consistentes.
- Fluxo de confirmação, recuperação e redefinição de senha PT/EN; testes unitários acrescentados. CI/deploy/E2E pendentes.
## 0.0.7-dev — 2026-12-05
- Identidade Terras de Rune híbrida: mapa, arte original SVG, navegação, guia, tema e telas responsivas.
- Corrige prioridade de idioma explícito no acesso; edição durante criação de aventura; testes de locale/mapa.

## 0.0.6-dev — simplificação do perfil
- Língua materna sugerida pelo país de origem, sem pergunta obrigatória; correção opcional nas configurações, rascunhos preservados.

## 0.0.6-dev — seleção inicial de idioma
- Idioma da interface/explicações explicitamente selecionado após nome; atualização imediata, preservação de rascunhos e resumo claro do idioma-alvo.

## 0.0.6-dev — ajuste onboarding
- Seletores de países/territórios com 249 códigos ISO, rótulos traduzidos, busca opcional, compatibilidade com valores antigos. CI/deploy pendentes.
- Direção artística híbrida Terras de Rune aprovada; implementação definitiva pendente.

## 0.0.6-dev — 2026-12-05
- FSRS-6 inicial, mochila, revisão por modalidade, fila limitada, retorno e emergência, RLS/CAS SQL testados.
- CI anterior aprovado; novo CI/E2E pendentes; etapa 9 exige aprovação de 3 propostas.

## 0.0.5-dev — 2026-12-05
- Idioma da interface unificado às explicações, etapa extra removida.
- FLP v1: conversa e pack restrito, RPCs privadas, schemas e importação; testes SQL aprovados. CI e navegador pendentes.

## 0.0.4-dev — 2026-12-05
- Motor inicial de cumprimentos EN/ES, feedback, TTS, checkpoint RLS, UI PT/EN.
- Pesquisa por etapa e escopo de expansão registrados; CI etapa 5 aprovado. Novo CI/browser pendentes.

## 0.0.2-dev — 2026-12-05
- Supabase exclusivo com duas migrações reais e RLS SQL testado (rollback).
- Cloudflare e autenticação básica confirmados pelo criador; CI da fundação aprovado.
- Perfil guiado, aventuras independentes EN/ES, preferências, troca de senha e rascunhos por conta.
- CI e deploy desta versão ainda pendentes; etapa 4 em validação.
## 0.0.1-dev — 2026-12-05
- Scaffold React/TS/Vite, auth opcional, manifest e SW, CI/testes, SQL draft; regras de simplicidade.
## 0.0.0 — fundação
- Identidade, arquivo do legado, documentação, limpeza da árvore ativa.

## 0.0.3-dev — 2026-12-05
- Mapa curricular A0/Pre-A1–C2, 21 mundos, blueprint de 12 fases EN/ES, microleitura original, perfis de variantes e testes de grafo.
- Gate visual de três propostas aprovado pelo criador; CI da etapa 4 confirmado. Novo CI pendente; sem fases jogáveis.

## Planejamento ADR-0009
- Mapa de mundos e caminho local progressivo; memória pedagógica por perguntas opcionais. Documentação apenas.

## 0.0.7-dev — incremento servidor 10.1
- Catálogo de mundos/fases/missão e grafo AND, RPC de acesso e recibos graduados no servidor; migração aditiva testada com rollback, sem aprovação automática de domínio.
- Cliente utiliza recibo de prática. CI/E2E pendentes. ADR-0010: sessão + subperguntas e caminhos alternativos.

Verificação do commit cbf0e362df1a71d470e374d4b4f5b061940020f1: CI concluído com sucesso (run 47570870234), 34/34 testes, build aprovado, npm audit --omit=dev sem vulnerabilidades reportadas. Supabase: 21 mundos, 12 fases, uma missão habilitada, zero aprovações, zero respostas brutas retidas. Advisor mantém aviso de senha vazada desativada e INFO de tabela privada FLP sem política; nenhuma alteração nesses itens. Deploy/E2E, concorrência real, gate pack, evidência independente/retida, rotas OR e mapa progressivo pendentes.

## 0.0.7-dev — mapa progressivo e fluência primeiro
- Atlas A0–B2 e mapa local sem grade, consulta de acesso servidor, prévia de ramos imediatos; somente primeira fase roteável. CI/browser pendentes.
- ADR-0011, núcleo comunicativo obrigatório e laboratório antes de maestria.

Verificação do mapa progressivo: commit 75b55ba28d85c5722b032be3ded838b0481b1999, CI 47571284790 concluído com sucesso, 38/38 testes, build aprovado, npm audit --omit=dev sem vulnerabilidades reportadas. Testes verificam catálogo completo e 15 mundos da primeira jornada, janela local, ramos existentes, acesso fechado e validação da resposta RPC. Não verificado no navegador/Cloudflare; gate pack, evidências de transferência/retensão, OR e aprovação real continuam pendentes. Sem alterações no banco neste incremento.

## 0.0.7-dev — gates de progressão
- Pré-requisitos de mundo, grupos alternativos e autorização de pack por variante/versão; testes SQL com rollback aprovados. Não abre novo conteúdo; importação e aprovação reais pendentes.

## 10.1 — rascunho de contexto da Ilha
Migração 20261205213221 aplicada (commit ce62c863454611e1a369724b0077ff8606f4d06f). Pedidos e rascunhos próprios, 12 slots de contexto fechados, versão/variante vinculadas. Testes SQL sintéticos com rollback: aceitação completa, rejeição de falta/valor arbitrário/duplicata/conta alheia/variante desatualizada, isolamento e ausência de aprovação automática, todos passaram. UI preparar Ilha com prévia e confirmação, preservar FLP antigo. NÃO é pack de ensino completo: nenhum slot de frases/exercícios autorado, nenhum escritor de aprovação, não libera novas fases. Próximo: completar contrato de conteúdo e importação autorizada, avaliação independente e retenção, retirar exceção greet para novos usuários sem perda de progresso; E2E e concorrência pendentes. Não avançar para 10.2 sem gate real; apenas uma fase jogável. Supabase docs RLS e securing API consultadas; changelog não verificado. Nome/arte do companheiro e narrativa ainda proposta. CI desta alteração pendente.

Verificação do incremento ff2499a401ce099bb9982d1feec6c8bac4aa7f74: run 47572028585 concluído com sucesso. Ver logs do run. Advisor Supabase mantém INFO tabela privada FLP sem política e WARN senha vazada desativada, sem novos apontamentos. Deploy e E2E não verificados; rascunho não é pack de ensino e não desbloqueia aulas. Nome/arte do companheiro apenas proposta.

## Rune e laboratório inicial de conteúdo (incremento paralelo, não encerramento de 10.1)
Criador aprovou nome Rune, arte posterior; componente compartilhado de fala/feedback com monograma temporário em Practice e home. As fases 2–4 estavam apenas no blueprint; agora material original das quatro primeiras fases em src/lib/early-island.ts, 15 chunks, 75 atividades (exposição, repetição, escuta, escolha contextual, recuperação escrita) por variante EN-GB/EN-US/ES-ES/ES-MX, apoio PT/EN. Laboratório executável em Vite dev com ?lab=early-island, sem persistência, sem conta, sem autorização de progressão; produção ainda só greet v1, não alterar gate, nenhuma mudança DB. Testes automatizados de conteúdo/graduação e isolamento do lab adicionados; CI e E2E a verificar. Fala auto-relatada, TTS depende de dispositivo, fallback leitura não conta escuta. Ainda faltam contrato de pack de ensino completo, importação/aprovação, critérios de transferência/retensão, integração persistente fases 2–4 e E2E. Não confundir prévia com curso liberado. Fontes pedagógicas: British Council https://learnenglish.britishcouncil.org/free-resources/speaking/a1 e Instituto Cervantes https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/indice.htm e Conselho da Europa https://www.coe.int/en/web/common-european-framework-reference-languages/table-3-cefr-3.3-common-reference-levels-qualitative-aspects-of-spoken-language-use ; objetivos orientados a uso cotidiano, exemplos originais, sem alegar validação CEFR. Foco aprendizagem, narrativa breve e opcional, sem sacrificar idioma-alvo.

Verificação do incremento Rune/lab: commit 46338f96250ad16c63863df14c78b62fa09352c1, run 47573079180 concluído com sucesso. # tests 49; # pass 49; # fail 0; found 0 vulnerabilities. Correção de opções com posição variável, proteção de callback TTS obsoleto e um balão Rune por instrução. Consulta somente leitura ao Supabase confirmou greet habilitada (exceção legado), courtesy/name/repair desabilitadas, sem missões habilitadas; nenhum dado alterado. Lab local ?lab=early-island somente DEV, não publicado. Navegador, áudio real, revisão linguística humana, pack completo e integração servidor pendentes; não aprovar domínio. Nome Rune aprovado, arte ainda por criar.

## 10.1/10.2 — integração do currículo por idioma e quatro fases
ADR-0012: mundos comuns, fases/ordem/quantidade/grupo de pré-requisitos/chaves específicos por locale/versão. Migrations 20261205215742 e 20261205220417 aplicadas; quatro fases integradas à aventura autenticada (não só lab) em EN-GB/EN-US/ES-ES/ES-MX. Pack mínimo para a rota completa (contexto + expressão autorizada por fase), prévia/aprovação e gate transacional; não pack generativo completo nem conteúdo integral 5–12. 75 atividades de prática + 15 de aplicação + 15 de retenção por variante; Rune, dicas específicas e prompts de conversação sem identificação. Aplicação escrita com todas certas como hipótese provisória de desbloqueio, retenção separada após 24h sem impedir continuação. Fala/escuta não certificadas. Legacy preservado. SQL supabase/tests/locale_study_regression.sql passou em rollback: 16 combinações, proteção, invalidez/stale/replay, falha não aprova, retenção com tempo simulado, rota de quantidade diferente ES-MX. CI 47574846816 sucesso, 56/56 testes, build e audit aprovados. Supabase advisor INFO tabelas privadas sem política intencional e WARN proteção de senhas vazadas pendente. Navegador/autenticação/áudio físico, deploy Cloudflare (URL inacessível via web), teste de concorrência em conexões independentes e revisão pedagógica/linguística humana não confirmados. Núcleo de implementação 10.1/10.2 integrado; gates de lançamento e evidência multimodal continuam abertos. Próxima unidade de conteúdo 10.3, fases de estado/identificação/posse/necessidade, revisar por língua e não impor mesma contagem. 10.4 demais fases; 10.5 personalização ampla, árvore, session_exchange, revisão/adaptação e relatórios. Não declarar lançamento/fluência validada. Ver decisions/0012-locale-routes-and-study-gate.md.

## ADR-0013 — direção aprovada, ainda não implementada
Imersão adaptativa baseada em comandos/vocabulário/estruturas/evidência, apoio sempre disponível; núcleo autoral EN/ES com overlays regionais, manter locale/versão e progresso; cultura real integrada aos mundos existentes, verificação de fontes e núcleo útil prioritário. MCP na 10.5 como transporte principal para pack pré-mundo + troca por sessão, UX de conexão/retorno/status/retry, OAuth/escopos e validação; JSON manual fallback. Restrições atuais de plano, distribuição, voz e mobile devem ser revalidadas antes de implementação; nenhum custo autorizado. Documentação apenas, sem alterações de código/DB/deploy. Próxima unidade 10.3, depois 10.4 e 10.5a/b. Consultar docs/decisions/0013-immersion-culture-variants-mcp.md e docs/technical/MCP_LEXORUNE.md. As pendências 10.1/10.2 de navegador, áudio, concorrência e revisão humana permanecem.

## 10.3 — oito fases integradas e piloto IA independente
Fases 5–8 autoradas: estado, identificar, posse, necessidade/pedido. Núcleo EN/ES com overlays en-GB have got/short answers e es-MX boleto, alternativas legítimas aceitas; 16 novos chunks, total 31, 155 atividades de prática e 62 questões aplicação/retensão por variante (217 total). Dicas específicas ser/estar, artigos, concordância, auxiliares, need/want/quisiera; comandos-alvo em tela com apoio visível (exposição, não adaptação por evidência), voz regional exata ou leitura sem alegar escuta. Pré-requisitos mantidos (rotas podem divergir futuramente, não força diferença arbitrária). Opções dos packs existentes preservadas, conteúdo novo em chave locale/version; migração 20261205222819 aplicada. Regressão SQL antes e depois em rollback: 32 percursos, packs, replay, falha não aprova, retenção simulada e exemplos regionais; CI 47576994353 sucesso, verificar logs; primeiro CI falhou por teste que esperava frase ES base em vez do overlay, corrigido e respostas curtas britânicas alinhadas. Browser, áudio físico, revisão humana, imersão adaptativa completa, cultura factual graduada, sincronização MCP/IA futura, concorrência real e deploy ainda não verificados. ADR-0014: MCP piloto interno 10.5 se elegível, sem novo custo, conector independente de fornecedor, voz texto→voz→texto hipótese a testar, manual fallback. Não declarar domínio ou publicação. Próxima unidade 10.4; concluir localização/ajuda/leitura/Guardião, depois 10.5. Nenhum serviço pago criado.

## Escolha de armazenamento pelo aluno — complemento aprovado à ADR-0014
O aluno pode escolher onde manter os arquivos de intercâmbio IA: repositório GitHub privado dedicado de sua propriedade, pasta/arquivos Google Drive privados de sua propriedade, MCP direto sem intermediário ou modo manual. Não exigir conta externa nem tornar preferência imutável. Na 10.5 implementar primeiro contrato comum e provar leitura/escrita ida e volta no piloto interno com dados sintéticos; disponibilizar cada opção ao público somente se compatível com conta/plano, privacidade, simplicidade e nenhum custo obrigatório. A escolha de armazenamento é distinta da escolha de IA. Supabase segue autoridade para currículo, evidências, validação e progresso. Não usar repo do código nem repo compartilhado entre alunos.

## 10.4 — Ilha completa no núcleo de aplicação escrita; 10.5 próxima
Autoradas e integradas fases 9 localização (where/where is, aquí/allí/estar), 10 ajuda (can/poder + infinitivo, problema e agradecimento), 11 leitura de bilhetes originais em alvo com perguntas de compreensão e respostas curtas, 12 Guardião cumulativo com sete tarefas de produção contextualizada e leitura, sem frases-modelo durante prova. Para leitura/Guardião, prática, aplicação e retenção possuem textos distintos e alguns fatos/respostas diferentes; não contar como cinco repetições por chunk, nem ensinar palavras culturais inúteis. Rune apresenta objetivos e feedback; falhas indicam habilidades a reforçar, retorno à prática e reavaliação. Aprovação escrita inicial, não domínio CEFR nem evidência acústica/oral. A retenção a partir de 24h é registrada separadamente. Ao aprovar todas as 12 fases, mapa informa conclusão escrita inicial e revisão; não libera mundo novo nem emite world_approvals, que ainda requer regra versionada/locale e avaliação multimodal/pack do próximo mundo. Não criar mundo além da Ilha agora.
Total 39 chunks das 10 fases regulares, 195 atividades de prática + 10 tarefas especiais, 49 de aplicação + 49 retenção = 303 atividades por variante, 1212 chaves no total. Quatro variantes, núcleo EN/ES e overlays regionais preservados. Opções de pack antigas não alteradas. Migration 20261205223928_island_core_final_stages_reading_guardian aplicada. Regressão SQL antes/depois em rollback aprovada: 48 percursos, gate pack, isolamento, replay, falha não aprova, Guardião reprovado não aprova, retenção de leitura e Guardião após tempo simulado; primeira tentativa do teste adicional falhou por escape de delimitador SQL, corrigida antes de migração. CI de código 47578004236 (03af91d5e878d431649b8c92514a8a6ec6231fb9): 58/58, build e audit --omit=dev zero vulnerabilidades reportadas. Supabase advisor mantém INFO tabelas privadas com RLS sem políticas intencional e WARN proteção de senha vazada desativada. Browser autenticado, áudio real, teste concorrente em conexões independentes, deploy, eficácia humana, avaliação oral independente e cultura factual graduada não confirmados. 10.4 núcleo implementado, gates externos e de domínio ainda abertos.

## 10.5 — estado parcial e correção do piloto (2026-12-05)
A 10.5 tem preferências de transporte (manual/MCP/Drive/GitHub), interesse opcional e subpergunta com consentimento; sessão pós-prática com relatório v2, prévia, revisões parcial/final, isolamento, replay e reforço; plano diário 5/15/30 minutos e evidência inicial de compreensão de seis comandos com duas formas, tradução disponível. Migrações 20261205224247, 20261205224559 e 20261205224728 aplicadas, regressão ai_session_regression.sql em rollback aprovada. CI 47578805139: 63/63. Drive: criação, leitura, edição e releitura de documento privado sintético pelo conector do ChatGPT verificadas, não conexão do aplicativo. MCP/GitHub/Drive ainda não conectados ao Lexorune; quatro opções selecionáveis não equivalem a quatro integrações operacionais. Pendentes OAuth, servidor MCP, repositório dedicado, leitura/escrita reais no app e cliente, voz, packs ricos, personalização efetiva de futuras atividades e imersão por vocabulário/estrutura. Sem novas contratações.
Feedback do piloto: idioma de interface e tema não salvavam; perfil carregado via select('*') incluía created_at e o antigo spread remetia coluna não editável na atualização. Corrigido por whitelist explícita editableProfile, preferencePatch e UPDATE apenas do campo alterado; preserva grants/RLS e dados. Regressão profile_preferences_regression.sql reproduziu rejeição da coluna e confirmou idioma en-GB, tema dark, som e bloqueio de escrita de outra conta em transação revertida. Não houve migração nem alteração de permissões. Primeira missão agora autossuficiente: explica Lexorune/Rune, objetivo, variante, apoio, nível autodeclarado, competências de cada fase, escolhas e modelo JSON; instruções de projeto opcional, copiar/colar e importar arquivo opcional. Mesmo envelope v2, não gera currículo completo nem requer histórico/projeto. CI 47582113764 (ab5cd4d66655a7d355b09ffe87c9b791ef3a9bd5) 65/65 testes, build e audit de produção sem vulnerabilidades reportadas. Deploy Cloudflare e E2E autenticado ainda não confirmados, nem execução real da missão por nova conversa externa. Próximo: validar publicação e retestar configurações e primeira missão no navegador; concluir 10.5 antes da gamificação. Referência de segurança: https://supabase.com/docs/guides/database/postgres/column-level-security ; changelog/site não acessíveis pela consulta web desta sessão.

### Retorno de missão: correção de cópia Markdown (piloto)
O criador copiou corretamente o prompt completo, obteve as doze fases ES-ES, mas a prévia recusou a resposta colada. Na captura há `daily\\_life`, escape Markdown inválido em JSON; todas as frases visíveis nas capturas correspondem à lista ES-ES. Não é necessário enviar arquivo JSON inicial. Código 2407eea24cc6dd9dddd3e6bd799b9b9de78f0a8f pede bloco de código JSON copiável e tolera apenas escape inválido de underscore quando a análise JSON estrita falha, preservando escapes JSON válidos e validando novamente todo envelope, identidade e opções. Erros de prévia distinguem sintaxe, missão incompatível, fases ausentes/extras e frase/contexto inválido, sem invalidar missão atual. Aplica tratamento também a relatórios v2. Testes adicionados; CI 47582545867 em execução no momento do registro, deploy e reteste real ainda pendentes. Sem alterações de banco ou dados reais.
