# Piloto de avaliação fonética local — 08/12/2026
Status: piloto vigente (08/12/2026) — avaliação local experimental, sem nota nem gate, microfone opcional.

Direção aprovada: avaliação local automática na repetição elegível, feedback experimental sem nota/gate, microfone opcional, sem upload. Evidências, calibração e alterações abaixo preservadas por rastreabilidade; não repetir valores históricos como configuração atual, consultar código.
## Motor e empacotamento
- Pronunciada C++/WASM single-thread do arquivo original browser/pronunciada-browser.zip, HF revisão imutável 568fda17cd0064dc49fd4ded480e5dd7c002e3a0, SHA256 b096f9a2c54b58a880e90b74bf75db7d4f27e513a7391f87c6e2eff82cd6bfa8. Inspeção real [48135224674](https://github.com/guyoshi/Lexorune/actions/runs/48135224674).
- Código Apache-2.0, ZIPA compactado CC BY 4.0, notices/lexicon licenses em /pronunciada/v2/licenses/. Somente bundles en/es, sem demais idiomas, ORT threaded ou gravações de exemplo em produção. Ver auditoria upstream https://github.com/moglearn/pronunciada/blob/d2bbedcf558accab8f27c32e0585a1cff43315d1/docs/LICENSING.md e https://huggingface.co/kimitonatsu/pronunciada. Licenciamento tem questões abertas upstream; revisar antes de release comercial.
- Modelo 52.323.977 bytes, WASM 13.183.058 bytes, inglês 9.588.664 e espanhol 8.215.600; cerca de 75 MB na primeira avaliação de um idioma (cache HTTP do navegador, não garantia de persistência offline). Modelo partido em três arquivos de no máximo 20 MiB por limite de 25 MiB de Cloudflare Pages: https://developers.cloudflare.com/pages/platform/limits/. Hash validado por parte no worker; arquivo upstream verificado antes de extrair. Nenhum R2/servidor/API paga.
- npm run build invoca postbuild em CF_PAGES; prepara pacote em dist, Python venv build-only com pronunciada==1.3.0. npm run prepare:pronunciation reproduz manualmente após build. Se indisponível, falha suave e aplicação base continua. Pinned upstream; não baixar pacote no login nem SW precache.

## Fluxo e limites
- src/PronunciationPractice.tsx reutiliza gravador, reprodução e exclusão. Após gravar modelo, ação opcional Avaliar pronúncia com aviso de tamanho; cancelar, sair, ocultar ou gravar novamente encerra worker e descarta resultado. Áudio PCM mono 16 kHz, até 13s; blobs em memória e URLs revogadas; sem envio, DB, transcrição ou persistência de resultado. Worker CSP connect-src self, usa apenas GET de assets estáticos; não acessa perfil.
- src/lib/local-pronunciation.ts valida estrutura real e sugere uma palavra não omitida com prob < .35, strictness .3. Sem percentuais, "natividade", nota, aprovação, FSRS, retenção ou recompensa. Avisos e áudio baixo/distorcido não geram julgamento; destaque com sublinhado. Limiares são piloto, não calibrados. Não identificar fonema específico no UI ainda.
- Resposta oral independente mantém tentativa sem modelo e não é avaliada; só após revelação e escolha explícita de praticar o modelo, nova gravação pode ser analisada. Nunca comparar resposta livre semanticamente correta a uma referência única.
- 59 referências fixas EN e 57 ES, reunidas das quatro variantes, blocos centrais, missões orais e extras; chaves por texto, sem texto de IA, nomes ou perfis. Modelos alternativos com barra/reticências são excluídos; referência não encontrada tem fallback. Variantes usam o mesmo bundle linguístico en/es; não afirmar calibração por região.
- Comparação com modelo permanece para aparelho incompatível, rede lenta, falta de memória ou referências ausentes. Não mudar gates.

## Evidências
- [Real WASM 48136125580](https://github.com/guyoshi/Lexorune/actions/runs/48136125580) aprovado: empacotamento 59 EN + 57 ES; Chrome desktop e Pixel 7 emulado, dois áudios upstream com referência original e referência autoral diferente por idioma, retorno real de probabilidades e palavras; silêncio recusado, GET mesmo origin, nenhuma gravação enviada. EN exemplo original 0.994 vs modelo distinto 0.481, ES 0.992 vs 0.342 (original ES com aviso oov:bután). Números técnicos, não resultado do aluno nem prova de precisão geral. Build e testes Foundation separados.
- [Smoke publicação](https://github.com/guyoshi/Lexorune/actions/runs/48136475667) verifica manifesto, checksums dos três pedaços, bundles, targets, WASM, licença e CSP. Conferir conclusão antes de afirmar deploy.
- Pendências: teste autenticado de botão/gravação no celular físico, Safari/iOS, duração/memória, sotaques EN-GB/EN-US/ES-ES/ES-MX com aprendizes e anotadores, falso positivo, cache/disco, acessibilidade, UI de fonemas e memória de dificuldades somente após evidência. Não certificar domínio nem tornar obrigatório.


A primeira publicação v1 retornou HTML na rota de um pedaço `.part` (run 48136475667), não aprovada. Alterado caminho interno para v2, nomes `.bin` e MIME explícito; não altera versão oficial. Novos testes: [WASM v2](https://github.com/guyoshi/Lexorune/actions/runs/48136969858) e [produção v2](https://github.com/guyoshi/Lexorune/actions/runs/48136981044). Verificar resultados antes de afirmar publicação.


08/12/2026 — Decisão do criador (08/12/2026): avaliação de pronúncia disponível gratuitamente e ativada por padrão para todos. Após finalizar gravação de repetição elegível, inicia automaticamente (sem segunda confirmação); fala livre permanece sem avaliação fonética por referência única. Cache Storage da PWA guarda exclusivamente allowlist pública versionada /pronunciada/v2/ (WASM, JS, manifesto, 3 partes compartilhadas, bundles e targets EN/ES), cache-first, fallback rede se quota/armazenamento falhar; nunca gravações, resultados ou perfil. Download inicial aproximadamente 75 MB por aparelho, segundo idioma acrescenta seu bundle (~8–10 MB) e referências. Pode ser necessário baixar novamente após limpeza/evicção ou atualização de versão; sem pré-carga no login, sem impedir prática ou progresso. Publicação anterior do pacote v2 confirmada no run 48136981044. Nova validação de cache e fluxo automático separada. [Relatório](PRONUNCIADA_PILOT.md).


08/12/2026 — Teste físico do criador no Studio: terceira gravação falhou e novas avaliações não recuperaram; captura não contém código interno, causa exata ainda não comprovada. Código anterior reconstruía ~52 MB de modelo e runtime WASM a cada avaliação; pressão de memória é hipótese. Novo engine por componente mantém um scorer aquecido para tentativas consecutivas, mesma língua; encerra por erro, cancelamento, troca de frase/variante, ocultação, desmontagem ou 60 s ocioso. Limpeza do PCM antes de responder, gravação continua local. Retry reinicia o worker sem apagar blob; códigos limitados (recording/assets/runtime/scoring/result/timeout) visíveis no Studio, mensagens úteis para gravação inválida. Clamp de overshoot finito pós-resampling. Sem alterações nos parâmetros, nota, currículo, banco, custo ou versão 0.2.0. Testes estruturais e workflow WASM ampliado para seis avaliações no mesmo worker com silêncio intercalado em desktop/Pixel emulado EN/ES; CI e novo teste no aparelho ainda pendentes, não declarar correção comprovada.


08/12/2026 — Teste físico do criador: referência Good morning!, pronúncia deliberadamente alterada descrita como 'Guuda mornan', resultado bruto geral .731, Good .981, morning .481, 8.65 s; sem sugestão a .35 (parâmetros efetivos do teste não exibidos). Relato de falso negativo pedagógico, áudio não disponível para auditoria; não afirmar erro fonético específico. Identificado bug do Studio: slider de limiar só afetava rótulo diagnóstico, foco mantinha .35 fixo. Corrigido foco compartilhado parametrizado, slider não desmonta gravação nem recalcula probabilidade; mensagem sem sinalização esclarece que não confirma correção. Rigor continua exigindo nova gravação, padrão .30/.35 inalterado. Teste reproduz números relatados, .65 sinaliza morning mas não Good, sem alegar solução de precisão. Próxima calibração: mesma frase corretamente, vogais/sílabas alteradas, omissões, silêncio e sotaques legítimos, comparar vários rigores/limiares e falsos positivos/negativos por idioma; não aumentar globalmente por uma amostra. CI novo pendente; CI anterior do motor 48179283326 e 48179283441 concluído com sucesso, não valida precisão humana. Sem versão nova.


08/12/2026 — Teste comparativo físico Studio 22:56–22:57 (quatro capturas, ordem e pronúncia informadas pelo criador; áudio e parâmetros de rigor/limiar não constam nas capturas; não presumir .70/.65). Referência Good morning!, versão 0.2.0. Todos sem indicação abaixo do limiar.

| Tentativa relatada | Geral | Good | morning | Tempo s |
|---|---:|---:|---:|---:|
| Good morning (correta) | .958 | .977 | .940 | 8.75 |
| Goodie morninghi (sotaque brasileiro imitado) | .881 | .956 | .850 | 3.12 |
| Gooda mornan (alterada) | .899 | .970 | .861 | 3.34 |
| Gu morna (truncada) | .804 | .946 | .934 | 3.67 |

Quatro avaliações consecutivas retornaram resultado; 2–4 média 3.38 s vs primeira 8.75 s (~61% menos tempo), compatível com reutilização, não certifica estabilidade prolongada. Ordem geral não separa sotaque imitado de alteração (caso 3 acima de 2); limiar único por palavra tampouco separa estes exemplos, caso 4 morning quase igual à tentativa 1. Não há classificação fonética humana/áudio e não há prova de mecanismo exato. Não aumentar rigor/limiar global, nem atribuir nota/aprovação. Próxima investigação: inspecionar API real para evidência de fonemas, alinhamento, duração e omissões; distinguir reconhecimento de conteúdo e qualidade fonética; comparar repetição correta, variação legítima, vogais/consoantes alteradas, truncamento, palavra ausente, frase não relacionada e silêncio; registrar configurações reais por amostra e tempos. Usar corpus diversificado e controles, não criar limiares com quatro amostras. Considerar indicador de incerteza por frase apenas após calibração; preservar feedback conservador e prática local gratuita. CI da correção de limiar confirmado 48180711973, 48180712042, 48180711982. Apenas documentação nesta entrega, nenhuma mudança de runtime ou versão.


Confirmação do criador: nos quatro testes físicos de 22:56–22:57, abriu o laboratório e gravou sem alterar rigor ou limiar. Portanto, considerando a inicialização do Studio em .30/.35, tratar estes quatro resultados como baseline padrão. Não confundir com configuração .70/.65 sugerida para comparação futura. Áudio não disponibilizado; nenhuma alteração de parâmetros de produção autorizada ou realizada.


08/12/2026 — Segunda série física, 23:03–23:04, na mesma ordem de quatro pronúncias relatadas. Contexto: solicitada configuração rigor .70 / limiar .65; valores dos sliders não visíveis nas capturas, tratar como configuração presumida pelo contexto, não leitura direta. Áudio não disponibilizado; novas gravações, não reavaliação do mesmo PCM.

| Tentativa relatada | Geral | Good | morning | Tempo s | Sugestão |
|---|---:|---:|---:|---:|---|
| Good morning (correta) | .954 | .978 | .930 | 7.66 | nenhuma |
| Goodie morninghi (sotaque imitado) | .728 | .873 | .584 | 3.37 | morning |
| Gooda mornan | .829 | .927 | .731 | 3.24 | nenhuma |
| Gu morna | .403 | .671 | .135 | 3.20 | morning |

Comparação baseline .30/.35: diferenças gerais -.004, -.153, -.070, -.401; contraste correta/truncada de .154 para .551. Três tentativas após inicialização média 3.27 s. O rigor maior é candidato promissor, mas caso 3 continua acima de 2 e passa limiar .65; elevar limiar para capturar caso 3 também captura caso 2. Não classificar sotaque imitado como variação legítima validada, nem afirmar que parâmetro causou diferenças isoladamente: gravações distintas, um falante e uma frase. Próximo experimento recomendado: repetir a mesma amostra PCM local sob diferentes rigores (laboratório), incluir frases não relacionadas, palavras omitidas e múltiplas vozes/sotaques reais; analisar evidências por fonema/alinhamento se API oferecer. Não promover .70/.65 a produção sem calibração mais ampla. Nenhuma alteração de código ou versão neste registro.


08/12/2026 — Terceira série física, referência Thank you!, 5 capturas e rótulos informados pelo criador; configuração .70/.65 presumida pela sequência do experimento, não exibida nas capturas; sem áudio para verificação fonética independente.

| Tentativa relatada | Geral | Thank | you | Tempo s |
|---|---:|---:|---:|---:|
| Thank you correta | .972 | .969 | .977 | 7.44 |
| Thank you com T em vez de TH | .964 | .959 | .977 | 3.24 |
| Tonk you | .445 | .019 | .871 | 3.45 |
| Apenas Thank | .369 | .674 | .063 (omitida) | 3.15 |
| Good morning | .000 | .000 (omitida) | .000 (omitida) | 2.84 |

Nesta série, motor separou palavra bastante alterada (Thank .019), omissão de you e frase não relacionada; não distinguiu substituição TH/T (.969 vs .959). Não generalizar desempenho para outras frases, falantes ou fonemas. Tempos aquecidos média 3.17 s, cinco resultados consecutivos; acumula evidência de funcionamento físico mas não valida estabilidade prolongada. Próximos testes: How are you? (omissão, ordem, redução natural) e contraste mínimo de fonemas em referências disponíveis; avaliar diagnóstico fonêmico da API antes de mudar feedback. Não tratar diferença de sotaque como erro automático, nem usar probabilidades como nota. Manter produção .30/.35 até calibração mais ampla. Apenas documentação; sem alteração de runtime, versão ou parâmetros.


08/12/2026 — Quarta série física, How are you?, seis capturas 1000263760–3765 na ordem confirmada pelo criador, rigor .70/limiar .65 presumidos pelo contexto, sliders não visíveis; sem áudio para auditoria independente. 

| Tentativa relatada | Geral | How | are | you | Tempo s |
|---|---:|---:|---:|---:|---:|
| Natural, reduzida/ligada | .649 | .793 | .726 | .430 (abaixo) | 8.60 |
| Bem articulada | .896 | .944 | .959 | .974 | 3.18 |
| Sotaque brasileiro carregado imitado | .971 | .993 | .961 | .985 | 3.31 |
| How you (are omitida) | .854 | .971 | .644 (abaixo, não marcada omitida) | .948 | 7.25 |
| You are how (ordem invertida) | .306 | .072 (abaixo) | .829 | .016 (abaixo) | 3.49 |
| Hello | .372 | .527 (abaixo) | .528 (abaixo) | .062 (omitida) | 7.66 |

Evidências deste falante: naturalidade/redução pode receber sugestão indevida (you .430), sotaque imitado recebeu maior valor; não concluir que sotaque é erro ou que fala natural foi validada sem áudio humano. Omissão de are não recebeu flag explícita apesar de .644 abaixo do limiar; ordem invertida produziu valores baixos nas extremidades, não prova detector de ordem independente; Hello recebeu .372, diferente do controle Thank you/Good morning zero. Limiares únicos não resolvem. 19 gravações nas quatro séries principais (4+4+5+6), mais tentativa exploratória anterior. Sem erro de disponibilidade relatado nestas séries, mas não ensaio contínuo; tempos 3.18–8.60s nesta série. Não promover .70/.65 a produção. Prioridade: laboratório de reavaliação da mesma gravação com rigor variável, evidência de fonemas e alinhamento se upstream permitir, investigar variantes reduzidas de fala natural e separar conteúdo de qualidade fonética; calibrar com diversos falantes EN/ES, não acumular apenas testes manuais de um falante. Nenhuma alteração de código, parâmetros, versão ou dados de aluno nesta entrega.


08/12/2026 — Criador aprovou evolução em camadas após 19 testes físicos. API upstream fixada d2bbedcf558accab8f27c32e0585a1cff43315d1, cpp/wasm/pronunciada.js, app.js, selftest.js e docs/CONTRAST.md confirmam campos opcionais words[].phones (ipa/prob/start/end), present_prob, sounds_prob e tempos; wrapper WASM expõe score contra referência, não transcrição independente nem método Python contrast. Parser preserva campos válidos sem inventar, Studio mostra evidência por som/presença/alinhamento e rigor efetivo. Comparação local serial do mesmo Blob em .30/.50/.70/.90 ou duas referências curriculares selecionadas, com cancelamento e resultados temporários; alterar rigor não desmonta gravação. Comparação de referências NÃO equivale a ASR. Feedback aluno prioriza palavra não confirmada em vez de sugerir correção fonética quando há omissão; piloto de tratamento conservador da expressão How are you? quando há sinal baixo, explica reduções naturais sem alegar que ocorreram; demais sugestões permanecem cautelosas. Não se atribui erro fonêmico automático nem nota. ASR independente local e contrastes nomeados ainda em investigação; não introduzir reconhecimento em nuvem, custo ou download adicional sem decisão. Padrão .30/.35 inalterado, sem alteração de DB/gates/versão/áudio persistido. Testes estruturais, casos relatados e verificação de campos reais no workflow WASM adicionados; CI/publicação e novo ensaio físico ainda pendentes. Não afirmar validação de precisão.


08/12/2026 — Criador solicitou registro automático de testes do Studio, análise futura via IA e botão de limpeza. Tabela privada studio_voice_tests, RLS sem acesso anon/authenticated, CRUD service_role exclusivamente após autorização UUID e email confirmado do Studio. Migração aplicada 20261208232953; somente metadados e resultados validados (sem áudio, tokens ou dados de alunos); UUID por sessão/registro/gravação permite comparar rigores e referências do mesmo áudio. Captura/retry/comparações e falhas técnicas registradas automaticamente por sink opcional apenas VoiceLab; histórico paginado, anotação manual, apagar individual/sessão/tudo com confirmação; erro de envio visível e reenvio idempotente em memória, sem garantia offline ou após sair. Não há transcrição automática do que foi dito; anotação manual recomendada. Teste adicional relatado 'Gudi mornanga' (sem valores verificáveis nesta conversa; não inventar). Versão .2.0 e parâmetros produção mantidos. CI, publicação frontend e teste real de envio autenticado pendentes; não prometer salvamento de testes anteriores.

09/12/2026 — Otimização solicitada pelo criador: após permissão e início de gravação elegível, engine 3 inicializa worker/modelo local sem amostras de áudio, sobrepondo preparação à gravação. Avaliação aguarda aquecimento e reutiliza modelo; fallback frio se inicialização falhar; cancelamento, ocultação, descarte de captura incompleta, desmontagem, áudio silencioso/distorcido e idle mantêm liberação de recursos. Sem alterar parâmetros/critério, privacidade, custo ou gates; primeiro uso ainda pode baixar ~75 MB. Não prometer redução de tempo ou estabilidade física antes de medir. Créditos agora em Configurações > Conta; contraste adaptado aos temas. Testes estruturais atualizados, CI real/browser a conferir.

19/12/2026 — Gui pediu priorizar avaliação no dispositivo e só usar ASR externo quando necessário. Repetição de referência aguarda Pronunciada; retorno local útil basta para orientação fonética sem nota, recibo ou transcrição fabricada. Falha, referência ausente, cobertura incompleta ou incerteza acionam o reconhecedor partilhado com consentimento; fala sem referência usa ASR externo e áudio baixo/distorcido pede nova captura por padrão. Na seta, o aluno pode pedir explicitamente transcrição da gravação original (não enviar novamente se já houver resultado), sujeita a consentimento. Cancelar análise local não obriga upload. Primeiro download continua ~75 MB; motor não é transcritor livre. Teste físico do fallback/cache/gasto ainda pendente.
