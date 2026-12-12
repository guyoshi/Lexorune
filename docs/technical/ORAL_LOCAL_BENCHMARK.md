# Laboratório oral local-first — 12/12/2026
Objetivo: reconhecer áudio no idioma real e avaliar intenção, sem corrigir tradução como se fosse fala. Não confundir reconhecimento com pronúncia (Pronunciada permanece local). Beta não concede evidência oficial.
## Decisão
- Fish ASR pausado. Preservar implementação e logs; zero gastos novos. Fish TTS separado, não alterar aulas.
- Groq Turbo/V3 como comparação atual e eventual fallback com cota; automático sem idioma forçado. Guided só diagnóstico, não aprova. Nenhuma decisão sobre motor definitivo sem dados.
- VAD v5 local usa ONNX Runtime existente. Frames de 32 ms, 64 amostras de contexto, estado reiniciado. Medir falso negativo e falso positivo; limiares experimentais. Fontes https://docs.vad.ricky0123.com/user-guide/models/ e https://github.com/snakers4/silero-vad/blob/master/src/silero_vad/utils_vad.py.
## Candidatos locais
| Motor | Papel | Limitação |
|---|---|---|
| Whisper tiny multilingual ONNX (MIT, verificar exportação) | ASR e idioma auto, comparação browser | mesmo tipo de alucinação, tamanho/latência, sem LID independente |
| Moonshine Tiny English ONNX (MIT) | ASR inglês local, bom candidato curto | modelo inglês pode forçar palavras inglesas; não é detector de idioma |
| Moonshine streaming espanhol (MIT conforme versão) | ASR espanhol local | integração web/artefato a verificar; legacy não-inglês pode ser não comercial |
| Silero lang95 (legado, 4.7M params) | LID independente | descontinuado em 2023; ~17 MB ONNX, confiança em frases curtas não comprovada. Não adotar como definitivo |
| SpeechBrain VoxLingua107 ECAPA | LID acústico independente | verificar ONNX, peso, licença dos pesos e áudio de 1–3s |
| Parakeet TDT 0.6B v3 | ASR multilíngue | pesado para PWA móvel; avaliar desktop/servidor só com orçamento |
Fontes https://huggingface.co/onnx-community/whisper-tiny ; https://huggingface.co/onnx-community/moonshine-tiny-ONNX ; https://github.com/moonshine-ai/moonshine/blob/main/docs/license.md ; https://github.com/snakers4/silero-vad/wiki/Version-history-and-Available-Models ; https://huggingface.co/speechbrain/lang-id-voxlingua107-ecapa ; https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3 . Nenhum novo ASR/LID local instalado nesta entrega; selecionar após teste/licenciamento. Não fazer download pesado automático ao entrar no app.
## Conjunto fixo reutilizável (gravações voluntárias adultas, fictícias, local)
Salvar WAV apenas por ação explícita; reimportar a mesma gravação por arquivo, escolher situação/variante, enviar mediante consentimento. Não commitar áudio de usuários. Guardar metadados anotados e hash local, não nome real. Para dataset editorial, licença/consentimento e locutor revisados. Nenhuma gravação real nova criada nesta operação.
- Ask for water (en-GB): Water, please. / I'd like some water. / Could I have a cup of water? / I don't want water. / I like bananas. / I'm thirsty. / Água, por favor. / Quiero agua.
- Morning greeting: Good morning! / Good night. / Bom dia. / Buenos días.
- Ask for repetition: Can you repeat that, please? / Please speak more slowly. / Pode repetir?
- Controles: silêncio digital, ambiente silencioso real, vento/respiração, tosse, toque isolado, música sem voz. Voz de fundo e ruído misturado a fala; não confundir voz com identidade do aluno.
- Repetir em en-US, es-ES, es-MX e com sotaques não nativos; versões curtas, longas, ruído, diferentes aparelhos. Usar mesmos WAVs por motor. Referências sintéticas separadas das humanas.
## Medição e gate
Anotar texto literal, idioma esperado, adequação ao contexto e presença de fala antes de executar. VAD: rejeição de controles, retenção de fala, ms positivos/pico/latência. ASR: WER/CER, erro em negação/números/objetivo, idioma, taxa de respostas corretas/inconclusivas/incorretas. Comparar sem idioma forçado. LID independente: falso aceite de idioma errado e falso bloqueio de idioma alvo por duração; não usar apenas texto traduzido. Dispositivo: download em MB, tempo primeira/segunda execução, memória, falhas Android/iOS e desktop. Medir custo por tentativa e número de chamadas (Groq mínimo 10s no pago). Critérios propostos para piloto: zero falso aceite nos controles fixos de língua errada e silêncio, >=95% retenção de fala válida no conjunto representativo; publicar matrizes e IC/amostras, não prometer universalidade. Sem mudança oficial até revisão pedagógica/privacidade/comercial e evidências humanas.

Teste automatizado real de WASM: workflow Oral local WASM checks com Chrome desktop e Pixel emulado, silêncio e ruídos sintéticos, fala sintética e retorno ao silêncio na mesma sessão; bloqueia rede fora do localhost. É smoke de integração, não validação pedagógica humana. Ver CI antes de concluir.

Evidência real (12/12/2026, [CI 49013015026](https://github.com/guyoshi/Lexorune/actions/runs/49013015026)): Chrome desktop e Pixel 7 emulado, 3/3 falas eSpeak-ng (en/pt/es) detectadas, 6/6 controles sem fala rejeitados por contexto (silêncio, tom, impulso, três silêncios após voz). Pico silêncio .012, tom .505, impulso .047; fala positiva 1472/2336/1952 ms. Não é teste de sotaque humano, tosse/respiração ou celular físico. Zero requests fora de localhost na inferência. WAV já canônico reimportado sem recodificar, preserva bytes para comparações.
