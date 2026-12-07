# Changelog
## Mascote oficial Lexo (06/12/2026)
- Raposa de olhos azul e verde definida como mascote oficial (versão com menos traços, melhor em tamanho pequeno). Arte em public/mascot (corpo e cabeça WebP) e originais em docs/brand/mascot. A cabeça aparece ao lado de todas as falas (componente RuneCompanion), com nome Lexo, contorno de adesivo e balão no estilo ADR-0015. Falas não mudam conteúdo nem avaliação.
## Correções de arte — mapa-múndi e tela inicial (06/12/2026)
- Atlas: Portal do Amanhã agora sobre o portal da imagem (nordeste) e Observatório das Ideias sobre o observatório (noroeste); rotas redesenhadas. Tela inicial e login usam a arte nova do Mundo 1 no lugar da ilha isométrica antiga. Mapa do Mundo 1 sem rolagem e sem botões +/−.
## Mundo 1 com mapa ilustrado — Arquipélago das Primeiras Palavras (06/12/2026, em verificação)
- Imagem WebP (177 KB) como cenário; fases, rótulos, caminhos, destaque de seleção, seta e névoa de progresso são camadas de interface (sem texto na arte, serve a EN/ES). Câmera com zoom na fase atual e vizinhas, botões +/−, Fase atual e Ver tudo; animações leves (nuvens, brilho do farol, ondas do barco) paradas com movimento reduzido. Teste em tests/world-map.test.mjs.
## Lexoland — atlas geral (06/12/2026, em verificação)
- Arte WebP original em estilo adesivo pastel, continente e arquipélago inicial; 15 pontos semânticos, trilhas terrestres e rotas marítimas, medalhões com estado de seleção persistente.
- Câmera no mundo atual, exploração por rolagem/toque, zoom, visão geral e retorno; estados futuros continuam em preparação. Nenhuma liberação ou mudança no banco.
- Teste estrutural e de câmera adicionado. Build/CI, navegador autenticado e publicação ainda por confirmar.

## Feedback sonoro — ADR-0015
- Efeitos sonoros sintetizados (Web Audio, sem arquivos): toque, seleção, navegação, acerto, acerto com nota, erro suave e conclusão. Ligados à preferência Sons e efeitos já existente. Teste novo: tests/sfx.test.mjs.
## Identidade visual — ADR-0015
- Direção Adesivo pastel aplicada: tokens claro/escuro, Fredoka/Nunito, botões e painéis com contorno e sombra dura, novo ícone e manifest. Arte das ilhas ainda no estilo anterior.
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

### Piloto: áudio bloqueava a primeira atividade
Captura do criador: tela de cumprimentos ES-ES, «¡Hola!», estado Reproduzindo e Continuar bloqueado. Causa comprovada no código: IslandStudy dependia de onend/onerror sem prazo de recuperação e desabilitava avanço não graduado enquanto playing; causa específica da falha do navegador não comprovada. Commit d7df47872ffb243d8832d5f92fe4d90c73502f8c introduz controlador compartilhado createSpeechPlayer: mantém utterance ativa, cancela/limpa eventos e timer, ignora callbacks tardios, retoma motor pausado, fallback em exceção/erro/ausência de voz regional exata/timeout de 12s. Prática e laboratório permitem continuar durante áudio e parar manualmente; escuta oferece leitura sem alegar evidência oral. Legado usa o mesmo controlador e voz regional exata. Sem migração, serviços pagos ou reset de progresso. Testes simulados de motor e UI estrutural; CI 47583287501 em execução na revisão inicial. Referências MDN https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis e https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/end_event . Teste físico do áudio e deploy Cloudflare pendentes; verificar retomada e tentativa de escuta no dispositivo do criador. 10.5 continua parcial.

### Piloto: continuidade de fase e biblioteca Fish Audio (2026-12-05)
Relato: após a primeira aula, aparentemente a mesma aula reabria. Causa de UX encontrada: prática completa não equivale a aprovação; o CTA Continuar voltava ao menu e Praticar permanecia destaque. Agora conclusão da prática abre desafio de aplicação escrito diretamente, aprovação retorna ao mapa atualizado, falha oferece reforço e tentativa explícita, repetição da prática é opcional. Plano diário identifica prática já concluída por runs da aventura/locale/versão e mostra desafio. Sem alterar critérios de aprovação ou progresso. CI 47584915593: 72/72. Reteste autenticado e deploy do frontend pendentes.
Áudio: migração 20261205234716 aplicada: bucket privado lexorune-course-audio, leitura autenticada apenas namespace fixo, ledger sem acesso learner, reserva serializada de bytes e deduplicação. Função course-audio versão 1 ACTIVE verify_jwt=true no Supabase, autentica usuário e ID de administrador configurado no servidor; código e dependências em ebc9dc5b4335c85103f63a8f6de0e54143e6b263. Geração desligada por padrão, exige chave, modelo, 4 IDs de voz, limite de bytes, aprovação hash do catálogo e confirmação explícita. Catálogo derivado do código: 288 arquivos únicos nas 4 variantes, 4664 bytes de texto total (inclui frases, instruções e leituras, não todo currículo futuro). Player busca MP3 salvo antes de TTS local, fallback, sem chamada paga pelo estudante. Admin pode selecionar variante ou uma frase, conferir MP3 salvo via URL assinada curta, gerar apenas faltantes, ver modelo/previsão conservadora de custo e parar após arquivo atual. Mudança de modelo/voz não refaz arquivos anteriores; UI sinaliza diferença, substituição versionada manual ainda pendente. Não gerar lotes enquanto currículo não aprovado.
Revisão do Editor de Livros (guyoshi/dimensoesinfinitas, Editor de Livros/ESCOLHER_GERADOR_DE_AUDIO.md e Narrador/fishaudio_bridge.py): chave somente no serviço local, seleção IDs de voz, cache SHA-256 por modelo/idioma/voz/texto/velocidade/sample rate, orçamento e log por bytes UTF-8, teste individual, correção de pronúncias sem modificar manuscrito, normalização de volume. Reaproveitados conceitos de controle de custo, cache, seleção e prévia; Lexorune preserva asset estável por texto+locale e modelo/voz no ledger para não gerar de novo automaticamente. Não importar chaves, vozes ou dados do Editor; nenhum arquivo do Editor alterado. Dicionário de pronúncia revisado por idioma, voz/modelo/revisão para substituição explícita, comparação de vozes, normalização e áudio dinâmico de material personalizado ficam pendentes. Não copiar tags dramáticas ou retries automáticos que podem consumir créditos novamente. Setup em docs/technical/FISH_AUDIO.md.
CI final 47585012730: 73/73, build e npm audit --omit=dev zero vulnerabilidades reportadas. SQL rollback verificou reserva, replay, orçamento e privilégio negado ao estudante; bucket privado. Readback: 0 reservas, 0 arquivos. Nenhuma geração API acionada, nenhuma chave configurada por esta operação, nenhum crédito consumido. Advisor INFO ledger sem policy intencional (service-only), demais INFO anteriores, WARN senha vazada permanece. Deploy da função confirmado, execução autenticada com chave Fish, áudio real, painel administrativo no browser e Cloudflare não confirmados. 10.5 continua parcial; conclusão de integrações externas e personalização ampla pendente.

## Planejamento integral A0–B2 (06/12/2026)
Plano mestre docs/pedagogy/MASTER_CURRICULUM.md; currículos EN/ES e auditoria transversal vinculados. 15 mundos/46 macrocompetências preservados, 134 fases EN (12/35/34/27/26) e 136 ES (12/36/34/28/26). Núcleos separados, overlays regionais, fases provisórias, gramática/léxico/fonologia/cultura/tarefas/modalidades/pré-requisitos/revisão/transferência/retenção; 33 famílias de cobertura, âncoras iniciais EN 97 verbos/formas modais +129 palavras/chunks e ES 91+123 (não ranking de corpus, nem inventário exaustivo). CEFR/BC-EAQUALS/PCIC orientam, não garantem nível. Auditoria granular, autoramento de exercícios, áudio real, materiais extensivos, validação especialista/humana e dimensionamento por sessão pendentes. Não alterar rotas ativas, nenhuma geração Fish Audio, nenhum custo, nenhuma implementação de novas fases. Próximo: terminar 10.5 e validar Ilha; etapa 15 construir por mundo A1→B2; etapa 16 validar jornada; C1/C2 depois. Teste estrutural em tests/curriculum-planning.test.mjs; CI 47592489710 aprovado (75/75).

Verificação do plano: CI 47592489710 / job 145901841269, commit 5b1a78cbbbcc627c50af9bb171b5605abc888f63, 75/75 testes, incluindo integridade dos dois planos, referências, grafo acíclico, 46 macrocompetências, modalidades, âncoras e preservação das quatro rotas da Ilha; build aprovado, audit produção zero vulnerabilidades reportadas. Isso verifica estrutura, não cobertura exaustiva ou aprendizagem.

## Revisão pedagógica antes da expansão (06/12/2026.3)
Criador relatou primeira aula muito fácil/repetitiva; solicitou verificar quantidade de vocabulário e regras esperadas por nível, diversão, processo individual da aula, feedback visual e tolerância a erros leves (holá/Hola), somente planejamento, sem criar fases. Auditoria do código: greet 3 chunks, 15 práticas (5 por chunk), 3 desafios + 3 retenções; padrão fixo de fases ordinárias, alternativas de ordem fixa, correção binária. [LESSON_QUALITY.md](docs/pedagogy/LESSON_QUALITY.md) define avaliação de dificuldade por item/modalidade, diagnóstico e adaptação, 6 passos de aula, transferência/revisão, proposta da mesma fase greet, feedback ✓/!/✗ com forma correta e política contextual de tolerância (não aceitar alteração de sentido/regra-alvo; ortografia separada), acessibilidade e métricas de diversão/eficácia. [LEVEL_READINESS.md](docs/pedagogy/LEVEL_READINESS.md) define metas experimentais cumulativas EN receptivas 100/750/1500/2500/4000 famílias e produtivas 60/400/850/1500/2400; ES receptivas 100/800/1600/2600/4000 lemas+classe e produtivas 60/450/900/1600/2500, não equivalentes entre línguas nem cortes CEFR. Orçamento de capacidade por todas 270 fases existentes, mapa de 40 famílias de critérios gramaticais por língua, critérios de construção e avaliação por modalidade; inventários reais e corpus/licença/revisão granular, tarefas e dados humanos ainda faltam. A1 tinha 129 EN/123 ES âncoras de palavras/chunks e nenhum novo depois, verbos à parte; não equivalem a famílias/lemmas. 39 chunks da Ilha não demonstram Pre-A1. Preservar todas fases/IDs, código ativo, dados e áudio; sem gerar Fish, sem custos. Antes de escrever novos mundos: revisar a Ilha e piloto adaptativo, inventariar léxico/gramática dentro das fases existentes, testar ganho real e segurança/compatibilidade; nenhuma fase criada/ativada nesta revisão.

## Piloto adaptativo da Ilha (06/12/2026)
Autorização do criador: implementar os ajustes discutidos, manter fases fixas por idioma-alvo, adaptar percurso dentro da fase por evidência do aluno. Sem fases/mundos/minigames novos, sem alteração de objetivos, sem geração de áudio ou custo. Migrado somente o Supabase Lexorune: 20261206101421, 20261206101633, 20261206101924. Sessões existentes ficam fixed-v1; novas sessões do cliente optam por adaptive-v1, plano de ordinais persistido e validado pelo servidor, sem grant de alteração ao aluno. Dez fases ordinárias: diagnóstico escrito de todos os chunks antes de ensinar; acerto remove apresentação/repetição/escolha/recuperação redundante, preserva a oportunidade de escuta, desafio independente e revisão posterior; erros recebem modelo no feedback, prática focada de repetição/seleção/recuperação em outro contexto, sem descoberta duplicada. Leitura e Guardião mantêm sequência integrada e recebem novo feedback, não são adaptativos por item. A Ilha continua 12 fases, 39 chunks, não demonstra Pre-A1. Exemplo greet: 6 práticas +3 desafios se conhece todos, 9 práticas +3 desafios se erra um, 15 práticas +3 desafios se não conhece nenhum; retenção separada após 24h. Quantidade real depende do desempenho; não contabilizar escuta em fallback como oralidade demonstrada. Aluno pode dizer “Ainda não sei” sem precisar adivinhar; alternativas em ordem variável determinística por sessão/ordinal. Não reduzir requisito por nacionalidade ou mera escolha acertada.
Feedback do servidor: resultado legado correct/incorrect/ungraded preservado; nota ortográfica e forma corrigida separadas em recibos, com 35 pares ES e 16 EN explicitamente autorizados, sempre condicionados à chave daquele exercício. Holá → hola, buenos dias → buenos días, helo → hello aceitos comunicativamente em novas sessões; sí/si, negação e sentido oposto não aceitos indiscriminadamente. Não marcar ortografia como dominada, não guardar resposta bruta. UI ✓ verde / ! âmbar / ✗ vermelho e rótulo, resposta válida e explicação; respostas do desafio são reveladas somente na conclusão para reduzir vazamento. Sessão em andamento preserva ordenação original; novo frontend necessário para retomar uma sessão adaptativa, frontend antigo falha fechado em discrepância de total. Não alterar histórico de aprovação nem tabela de chaves curriculares.
Evidência: SQL rollback adaptive_island_regression.sql nas quatro variantes (conhecido e erro de um alvo, nota, avanço independente, isolamento e ordem); adaptive_all_routes_regression.sql testou 40 rotas ordinárias, preservou regressão fixa 48 rotas, sessão IA e comandos, rejeitou negação e si sem acento quando alvo sí. Readback: 0 sessões adaptativas reais/0 fixtures/0 reservas de áudio no momento de conferência. CI anterior 47637672997 78/78 build e audit produção zero; CI 47637891936 job 146045219552 aprovado, 78/78 e build. Advisor INFO tabela privada de pares sem policy intencional; WARN proteção de senha vazada permanece, nenhum novo WARN. Referências https://doi.org/10.1177/13621688211053525 e https://onlinelibrary.wiley.com/doi/epdf/10.1111/lang.12479 (recuperação espaçada), https://pmc.ncbi.nlm.nih.gov/articles/PMC9995700/ (feedback), https://supabase.com/docs/guides/database/postgres/column-level-security e /triggers; changelog.md inacessível.
Limites: primeira versão adaptativa por diagnóstico, não motor completo de dificuldade individual com múltiplos sinais, não avaliação de fala/escuta, não reforço FSRS específico de nota ortográfica, nem diálogos abertos inéditos/variação ampla de tarefas. Avaliações escritas permanecem fixas, critérios de aprovação comunicativa aceitam apenas pares autorizados. Dificuldade editorial detalhada de cada item, banco mais diverso, registro de modalidades e programação de revisão específica são pendentes. Não afirmar teste humano de diversão/eficácia. Cloudflare frontend e reteste autenticado no navegador não confirmados. Próximo: validar publicação e testar na Ilha com criador, especialmente aluno que sabe tudo/aluno que não sabe, feedback e retomada; continuar refinamento e 10.5, sem autorar outros mundos até validar padrão.


### 06/12/2026 — Revisão inicial integrada (issue #2)
Incremento em branch: revisão FSRS por expressão descoberta, modalidade escrita/reconhecimento/escuta, histórico de recibos + tentativas append-only com RLS, fila por orçamento 5/15/30 min, entrada antes de novo run no mapa e diário, retomada de run existente sem novo aquecimento, resumo de respostas no fim. Retenção alvo 90% inicial conforme FSRS/Anki (https://faqs.ankiweb.net/frequently-asked-questions-about-fsrs.html), não garantia; limites de tempo a calibrar. Histórico antigo de escuta pode incluir fallback texto, por isso não inicializa memória auditiva. Tentativas de revisão são graduadas no cliente e nunca autorizam desbloqueio. Produção oral validada, otimização individual, migração de cartões legados, integração da Mochila, retomada persistente do aquecimento e E2E/SQL/deploy continuam pendentes. Não afirmar conclusão/produção antes de verificar.

Verificação deste incremento: GitHub Actions 47641720533, npm test/build/audit concluídos com sucesso. Migração aplicada no projeto Lexorune como 20261206110427; SQL sintético com rollback confirmou leitura própria de recibos/tentativas, rejeição de escrita/leitura de terceiros, locale incorreto, tentativa imutável e nenhuma aprovação criada pela revisão. Navegador autenticado, publicação e integração da Mochila permanecem pendentes. Não fechar issue #2.


06/12/2026 — Correção solicitada pelo criador: separar Integração com IA de Memória de aprendizagem; perguntar opcionalmente ao fim de uma prática (transição antes de avançar), sem interromper exercício ou bloquear progresso. Primeira pergunta após 2 fases praticadas, subpergunta depois de 3 e em outro run, como hipótese inicial calibrável; não repetir pergunta pulada, consentimento explícito, editar/apagar/desativar em Configurações > Memória. GitHub: indicar/remover referência de repo dedicado, link para criar privado; endereço salvo não prova propriedade, privacidade ou autorização. GitHub App dedicado, autorização real e read/write continuam pendentes; não usar token do aluno nem repo do código. Sem custos. Branch em teste; não alegar publicação antes de verificar.


06/12/2026 — Revisão unificada: Mochila e aquecimento consultam o mesmo histórico, catálogo, FSRS e fila; revisão manual por expressão. Cartões legados hello/morning/goodbye são sementes não destrutivas (goodbye→bye, reading→recognition), com estado FSRS original e eventos posteriores; áudio antigo não é transferido para variante desconhecida, dados originais preservados. Recuperação oral opcional com reconhecimento de fala do navegador, mediante ação explícita; correspondência lexical positiva ou 'não lembro', transcrição divergente/ausente não pontua; nunca nota fonética ou prova de fluência; áudio/transcrição não armazenados pelo Lexorune, navegador pode processar externamente. Calibração individual usa percentil 75 das últimas 30 tentativas válidas por modalidade, mínimo 5 amostras, exclui intervalos fora de 1–120s e aba oculta; tetos de tempo e itens mantidos. Sem ensaio humano real nesta etapa; medir abandono, tempo total, retenção e testar diferentes dispositivos/variantes com consentimento antes de alegar eficácia. Drive app ainda não autorizado; conector externo não equivale a conexão do Lexorune. CI, migração, navegador/deploy a verificar.


06/12/2026 — Piloto Drive: conexão OAuth web server com escopo drive.file, state/PKCE, refresh criptografado e revogação, status/teste sintético, documentos privados nativos por missão/revisão, busca no retorno e prévia/validação existente. Configuração Google Cloud e segredos exclusivos do Lexorune ainda exigidos; não declarar conectado até teste real. Sem custos autorizados. World pack e cliente IA/voz ainda não validados. Ver technical/DRIVE_SETUP.md (ou DRIVE_SETUP.md no diretório technical). Branch em validação.


06/12/2026 — Correção solicitada: feedback adaptativo de acerto/erro/nota com superfícies e texto próprios para light/dark/auto, texto interno herda cor legível; teste de razão 4,5:1 (https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum). Mapa local contínuo horizontal em arquipélago original SVG: coordenadas semânticas fixas por fase, seleção independente de acesso, seta que se desloca e flutua, câmera acompanha, entrada animada, avanço recomendado após nova aprovação e retorno à fase ao repetir. Rota revelada reúne aprovadas/disponíveis e próximos nós plausíveis pelo grafo AND/OR; sem mostrar todo futuro, sem novas fases, sem liberar por animação. Arte provisória com ilhas de diferentes tamanhos, barcos, vilarejo, lagoa, montanhas, farol, ruínas e portal; escolha geográfica inicial do agente, sem alterar currículo. Reduced motion e lista alternativa. Sem migração, sem custo, OAuth Cloud adiado a pedido do criador. Testes estruturais de 4 variantes e contraste adicionados; browser e publicação a verificar.

## Cenário da fase 1 (06/12/2026)
Fundo ilustrado "Praça das Boas-Vindas" atrás da tela de estudo de island.greet, uma imagem por tema: `public/worlds/fase-1-praca-das-boas-vindas-claro.webp` e `-escuro.webp` (1672×941). `src/lib/phase-scenes.ts` mapeia fase → imagens; `LearnerApp` envolve `IslandStudy` em `.phase-scene` + cartão `.phase-scene-card` (cor de superfície do tema). Seleção por `[data-theme=dark]` e `auto` com prefers-color-scheme. Apenas arte: textos e controles seguem no DOM. Fases sem cenário seguem como antes. Testes/build não executados nesta sessão.

## Início mobile (07/12/2026)
Tela inicial reorganizada para caber sem rolagem: navegação (Aventura, Mapa, Mochila, Configurações) fixa na base em todas as telas com barra (início, mapa, mochila, configurações); cabeçalho fixo com botão de conta à direita (`src/AccountMenu.tsx`, portal em `#header-actions`: trocar/nova aventura e Sair). Início: saudação + idioma, imagem do mundo, título, botões Continuar e Mapa lado a lado, fala do Lexo com setinha apontando para a cabeça. Removidos: rótulo "Caminho principal", card "Estudo diário + Mochila" e card "Sua aventura atual" (redundantes com a barra e o menu). "Preparar personalização" saiu do início: segue no mapa quando falta o pacote, no fluxo do Continuar e em Configurações. Teste e tsc rodados numa cópia (pendente: `npm test` e `npm run build` completos no projeto e verificação visual no celular).

Início (07/12/2026): botão "Mapa" removido do cartão inicial (já existe na barra inferior); "Continuar" ocupa a largura toda.

## Mapa e Mochila (07/12/2026)
Mapa da ilha: idioma à direita do título; botões "Fase atual"/"Ver tudo" substituídos por um botão redondo que alterna zoom (abaixo do mapa), ao lado do botão redondo para Lexoland; altura do mapa calculada para caber na tela. Lexoland: removidos +/− e texto de ajuda; botão único "Ver tudo/Meu mundo" abaixo do mapa; visão geral centralizada (antes ficava no canto, sob os botões) com medalhões reduzidos; "Entrar no mapa" visível sem rolagem; removido o aviso da jornada avançada. Rodapé "Um novo idioma. Um novo mundo." só na tela de entrada. Mochila: Revisar agora (com contagem) e Missão de 5 min como botões redondos com ícone; biblioteca compacta (palavra + significado + alto-falante), busca, filtro por categoria (fase) e detalhes por modalidade dentro de cada item; removido "Voltar à aventura" (a barra inferior já leva à Aventura). tsc limpo; testes sem regressão numa cópia; falta verificação visual no celular.

## 2026-12-07 · Tema escuro renovado
- Paleta escura mais viva (índigo profundo, menta, dourado e rosa) com brilhos coloridos no fundo e contornos quentes; o cenário escuro da fase 1 deixa de usar a imagem escura e passa a usar o desenho claro com tom noturno (CSS), mantendo o estilo desenhado.
- Falta verificação visual no celular; se ainda não agradar, o próximo passo é gerar uma arte noturna dedicada, desenhada como a clara.

## 2026-12-07 · Tela de início de fase simplificada
- Início de fase: título do aprendizado (ex.: Cortesia), "Fase N" pequeno abaixo, Rune com a frase do objetivo e botão "Iniciar missão"; "Voltar ao mapa" no fim. Removido o rótulo de contexto (ex.: "Community"), a dica, o aviso de diagnóstico e o texto do desafio quando a fase ainda não foi praticada (continuam aparecendo depois da prática/aprovação).

## 2026-12-07 · Envio de dados à IA simplificado
- Novo `AiHandoff`: Lexo explica em uma frase; botões Copiar missão (o texto não é mais exibido; só aparece como alternativa se a cópia automática falhar), Abrir IA, Colar e a ação (Importar/Ver prévia); arquivo .json fica recolhido. Aplicado em Missão de conversação, Preparar personalização e Preparar a Ilha; removidos textos explicativos, instruções do projeto e dicas.
- Falta verificação no celular.

## 2026-12-07 · Fase limpa e Configurações reorganizadas
- Fase: fundo da própria fase em tela cheia (sem a borda/fundo do Lexorune) e cartão central quase transparente; Lexo com a cabeça dentro do balão (`RuneCompanion` aceita `face` e `side`; expressões em `public/mascot/lexo-head-<face>.webp`, com fallback); todas as dicas viram um botão "?" (`Tip`); "Repetir (opcional)" com Prática/Desafio lado a lado; "Revisão de 24h" no lugar de "Revisar retenção"; áudio com botão único Ouvir/Pausar; "Salvar e sair" virou ícone no canto; removido "Community" nas atividades; linha "● Mundo 1 · lugar" sob o título.
- Configurações: ícone em cada botão; interface com bandeiras; tema em ícones; sons em ícone; "Alterar senha" abre o formulário ao clicar; removidos Comandos de estudo, Língua materna, Voltar e Sair (o Sair fica no menu do topo).
- Perfil em uma única tela (`ProfileEditor`): bandeira nos países (busca removida), ao menos um país obrigatório, língua nativa assumida pelo país (perguntada só em CA, CH, BE, LU), outros idiomas só com a língua (sem sotaque) e nível (guardado como `codigo:nivel` em `known_languages`).
- Aventura: removida a frase "Mais idiomas chegarão depois…"; ao editar, o passo de nível não aparece; es-MX e en-US desabilitados ("Em breve"), sotaque pode ser trocado; bandeira na interface do resumo.
- Integração com IA: MCP e GitHub marcados "em breve". Memória: texto curto e "Apagar tudo" com ícone.
- Falta: `npm test`, `npm run build` e verificação no celular; confirmar no Supabase que `known_languages` aceita o formato `codigo:nivel`.

## 2026-12-07 · Dicas "!" e "?"
- `Tip` agora tem dois tipos: "?" (ajuda e orientação) e "!" (`kind="note"`: pronúncia, escrita ou algo importante). Com `important` + `seenKey`, o "!" pisca até o primeiro toque (guardado em localStorage; sem animação com "reduzir movimento"). Na tela de início da fase, a nota da língua é "!" piscante na primeira visita de cada fase; as explicações do desafio e da revisão de 24h ficam no "?".

## 2026-12-07 · Conferência do banco e guia do Drive
- Confirmado nas migrations: `profiles.known_languages` é `text[]` com limite só de 12 itens (sem restrição por elemento), então `en:advanced` é aceito; `native_language` aceita até 35 caracteres.
- Novo `docs/conectar-drive.md` com os passos para ativar o Google Drive (Google Cloud, segredos, deploy). O modo GitHub ainda não existe no código.

## 2026-12-07 — Significado = tradução direta nas aulas

- `meaning` agora é sempre a tradução direta na língua da interface ("Good morning", "Bom dia"), não uma descrição ("A morning greeting").
- A descrição de uso passou para o campo opcional `note` (para o botão "?"/"!").
- `practice.ts`: interface em inglês + alvo em inglês mostra "Hello / Good morning / Goodbye".
- Convenção documentada no tipo `CoreChunk` para as próximas aulas.

## 2026-12-07 — Expressões do Lexo otimizadas

- Geradas `public/mascot/lexo-head-{happy,excited,thinking,surprised,scared,angry,sarcastic}.webp` (192 px, ~9 KB cada) a partir de `assets/mascot/lexo/portrait-*.png` (~860 KB cada, fora do build).
- `RuneCompanion`: sem `face`, o humor escolhe a expressão (guide→happy, encourage→excited, correct→thinking). `face="surprised|scared|angry|sarcastic"` disponível para usos pontuais.

## 2026-12-07 — Lexo guia a configuração, abertura em Lexoland e texto escrito

- Novo `Typed` / `RuneCompanion say+type`: falas inéditas do Lexo surgem escritas (introdução ~35 ms/letra, aulas ~12 ms). Toque completa. Segunda vez (por fala, no aparelho, `lexorune:said:*`) aparece direto. Movimento reduzido e leitores de tela recebem o texto inteiro; o balão já nasce no tamanho final.
- Perfil e aventura (Wizard): Lexo no topo com uma frase por passo (cabeça: excited/thinking/happy).
- Início de fase: a fala do objetivo é escrita (rápido) só na primeira vez.
- Nova `Intro`: após criar a primeira aventura, fade do branco para o mapa inteiro, câmera até o Mundo 1 (7 s, Web Animations), ícones surgem em fade escalonado, Lexo escreve duas falas e botão "Começar". Ícone discreto para pular. `prefers-reduced-motion`: só fade, sem câmera, falas completas. Marcada como vista em `lexorune:intro:<userId>`.
- Configurações: botão temporário "Rever abertura (teste)" (remover depois).
- Sem som.

## 2026-12-07 — Logo e favicon provisórios

- Aprovado por Gui como solução provisória: "L" verde suave sobre fundo azul, mesma forma e borda do tema (quadrado arredondado com contorno escuro e sombra rígida).
- `public/icon.svg` (favicon e cabeçalho do app) substituído; sem metadados antigos.
- PWA: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` e `apple-touch-icon.png`; manifesto atualizado (`theme_color` azul).
- A identidade visual definitiva continua em aberto.

## 2026-12-07 — Cabeçalho fino

- Corrigido o cabeçalho logado no celular: o nome ficava espremido na coluna do ícone. Agora é uma barra fina de uma linha (ícone 30 px, nome, menu 36 px), sem a frase de apoio.

## 2026-12-07 — Confirmação ao sair da aula e tela de fase sem área vazia

- Novo `ConfirmExit` (`useConfirmExit`): sair no meio de uma aula (`IslandStudy`, `LessonReview`, `Practice`) pergunta "Sair da aula?" com "Continuar aula" (foco inicial) e "Sair". Esc ou toque fora continua na aula. O "Voltar ao mapa" da tela inicial da fase continua direto, pois ainda não há aula em andamento.
- Tela de fase: a moldura branca do app (`.panel`) cobria o fundo da fase e deixava um bloco vazio no topo (margem do cartão). Agora a moldura e o cabeçalho ficam transparentes nessa tela e a margem superior do cartão caiu de até 220 px para até 18 px.

## 2026-12-07 — Fase já feita e movimento do mapa

- Fase aprovada na tela da fase: removido o botão principal "Continuar no mapa"; "Voltar ao mapa" (`Back to the map`) agora é o último botão. Check verde ao lado do nome da fase.
- Mapa: com uma fase já aprovada selecionada, o botão passa de "Continuar aventura" para "Rever aventura" (ícone de repetir) e o nome da fase ganha o check.
- Mapa da ilha: o zoom de foco dependia da fase atual, então o mapa redimensionava de uma vez enquanto a câmera rolava (parecia pular). Zoom de foco agora é constante, e a câmera anima com easing próprio (750 ms; sem animação com movimento reduzido).

## 2026-12-07 — Texto removido da Mochila

- Removida a frase "Indicadores de prática, não certificação." (Practice indicators, not certification.) do fim da Mochila.

## 2026-12-07 — Voltar no Perfil

- Perfil (Configurações): botão "Voltar" no fim. Se houver alterações não salvas, pergunta "Gravar as alterações?" com Salvar e voltar, Descartar e Continuar editando.

## 2026-12-07 — Mapa em tela cheia e entrada pós-abertura

- Depois da abertura o jogador cai direto no mapa, em Lexoland, com o Mundo 1 selecionado (onde a câmera parou). A tela inicial "Continuar" só aparece pelo botão Aventura da barra inferior.
- Mapa (Lexoland e Arquipélago): ocupa quase toda a tela, sem borda lateral nem título; divisórias apenas em cima (barra superior) e embaixo (separando do painel "1/12 · …" e do nome da fase). "Ver tudo" e "Lexoland" ficam dentro do mapa; nome da fase e botão ficam fora, abaixo.
- `WorldAtlas`: "Ver tudo" saiu da faixa inferior para um overlay no mapa; a visão geral agora se ajusta à altura real do mapa.

## 2026-12-07 — Fundos das demais fases e abertura rápida de fase

- Fundos WebP (~35–60 KB) para as 11 fases restantes do Mundo 1 em `public/worlds/` (pomar, cais, mercado, bifurcação, farol, livro, Guardião; claro/escuro). `island.courtesy` reutiliza o par da praça. PNGs de origem continuam só em `assets/backgrounds/world1`.
- Nova abertura na primeira vez em cada fase: cenário + "Mundo 1 · nome" + tempo médio, ~1,5 s (toque pula; respeita redução de movimento); depois o cartão com Lexo e "Iniciar missão" aparece. Não repete nas visitas seguintes (`lexorune:scene:<fase>`).
- Início da fase: a arte ocupa o topo, o nome da fase aparece no alto da imagem e o cartão (Lexo + "Iniciar missão") fica embaixo. Na primeira visita: nome grande no centro, some, o nome sobe para o topo e o cartão sobe de baixo. O nome vem de `phasePlaces` (preparado: quando você preencher os nomes em `src/lib/phase-scenes.ts` eles aparecem; sem nome usa o título da fase).

## 2026-12-07 — Barra superior transparente

- O retângulo azul atrás do logo e do nome saiu em todas as telas; fica só o degradê do fundo. A barra continua fixa no topo.

## 2026-12-07 — Catálogo narrativo do arquipélago

- Catálogo narrativo PT-BR/EN-GB das 12 fases do arquipélago integrado diretamente em main, conforme decisão explícita do criador (sem branches de trabalho/PRs novos; ver AGENTS.md). Nomes conferidos na arte vigente: fases 1–8 na ilha principal; 9–12 em quatro ilhas distintas. Preservados IDs, objetivos, acesso, coordenadas e todas as artes de fundo adicionadas posteriormente na main. Catálogo em docs/game/ISLAND_STAGE_NAMES.md. CI da base apresentava quatro falhas anteriores à alteração de nomes; não alterar testes pedagógicos fora do escopo. Conferir CI deste commit e publicação separadamente.

## 2026-12-07 — Tempo estimado da fase, resumo de tempo e Settings

- Abertura da fase: "cerca de N min" agora vem do conteúdo da fase (prática + desafio, segundos típicos por tipo de atividade em `src/lib/phase-time.ts`), não mais da meta diária. É estimativa inicial para ajustar com dados reais.
- Fim da sessão: linha "Você estudou ~N min · meta M min", calculada pelos horários das respostas gravadas (pausas longas contam no máximo 90 s). Sem cronômetro na tela e sem bloquear nada; se o horário não estiver disponível, a linha não aparece.
- Settings: item "Personalização" removido (dado interno, nada editável). "Rever abertura (teste)" continua.


07/12/2026 — Criador aprovou jornada diária guiada, revisão unificada, retorno Lexo, metas flexíveis, pop-up de meta, celebração e previsão da próxima fase, animação de check/desbloqueio, interface mínima e objetivos comunicativos por nível (sem barra total). Ver `docs/game/GUIDED_DAILY_JOURNEY.md` para decisões, referências CEFR, critérios de % e sequência. Auditoria do PR histórico #1: não mesclar Python; aproveitar lacunas no motor atual. Primeiro incremento de código deriva episódios de erros e usa recorrência ativa como desempate de revisão FSRS, sem alterar datas/autorizações. Testes adicionados; CI a conferir. Separação de categorias, controlador diário, UI, animação e métricas verificadas ainda pendentes; não alegar conclusão nem publicação. Tudo diretamente em main.


07/12/2026 — Sons escolhidos pelo criador organizados diretamente em main (`public/audio/{sfx,music,ambience}`), não escolhidos em assets/sounds, packs recortados por FFmpeg com sobras preservadas; ver docs/game/SOUND_ASSETS.json e SOUND_SYSTEM.md. Reprodução por arquivos reais, alternância de acertos, sons de navegação/feedback/celebração/retorno, mapa e mar, crossfade 1,2s, mute do perfil e silêncio durante fala/escuta. Pop-up de meta e boas-vindas por ausência ainda dependem do controlador diário; efeitos correspondentes registrados, não inventar eventos. Vento/digitação sem áudio por decisão do criador. CI e navegador/publicação a confirmar; licenças de distribuição comercial ainda não verificadas. Sem custo novo contratado.


07/12/2026 — Jornada diária guiada, revisão compartilhada retomável (local), missão rápida, boas-vindas Lexo, objetivo comunicativo Pre-A1 sem falsa % de domínio, home/mapa com evidência real, selo 24h, pop-up meta, celebração/próxima fase e check/desbloqueio, controles independentes de áudio, memória ortográfica e retorno adaptativo implementados em main. Ver docs/game/GUIDED_DAILY_JOURNEY.md (incremento final e limites). CI 120/120 + build + audit 0 vulnerabilidades confirmado no commit 63032d7; revalidar último HEAD. Próxima unidade: sincronizar/validar controlador em múltiplos dispositivos e teste navegador/mobile, sem prometer nível. Em seguida, lembrar Gui e planejar auditoria de cobertura e complemento do currículo CEFR por nível e variante antes de declarar nível atingido. Não mesclar PR histórico #1; categorização gramatical confiável e fonética ainda pendentes. Sem PR, sem alteração de banco/Google Cloud, sem custo contratado. Deploy ainda não confirmado.
