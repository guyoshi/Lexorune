# Fish Audio: biblioteca de áudio da Ilha (piloto)
Não gerar antes de revisar/autorizar conteúdo. Nenhum gasto automático no estudo. A função course-audio está implantada no projeto Supabase Lexorune (não no editor de livros). Não reutilizar chave de outro aplicativo, preferir uma chave dedicada; a conta pode compartilhar créditos. Não enviar chaves por chat, Git, VITE_* ou dados do perfil.

## Configuração pelo proprietário
Em Supabase Dashboard do projeto Lexorune > Edge Functions > Secrets, defina:
- LEXORUNE_AUDIO_ADMIN_ID: UUID da própria conta de administrador em Authentication > Users, confirmado pelo proprietário. O endpoint verifica JWT com getUser e compara o ID no servidor. Nenhum usuário é administrador por metadado editável.
- FISH_AUDIO_API_KEY: chave Fish exclusiva (não incluir em código).
- FISH_AUDIO_MODEL: modelo confirmado no provedor, exemplo s3-pro.
- FISH_AUDIO_VOICES_JSON: objeto JSON de IDs licenciados/revisados, chaves en-GB, en-US, es-ES, es-MX. Verificar sotaque real.
- FISH_AUDIO_MAX_TOTAL_BYTES: limite cumulativo explícito entre 1 e 10.000.000; não resetar ledger por conveniência. Limite de bytes, não garantia absoluta de US$; conferir preço e limites da conta.
- FISH_AUDIO_GENERATION_ENABLED: false durante revisão.
Depois de publicar frontend, entrar na conta admin e abrir Configurações > Administração de áudio. Plano sem chamada Fish. Após escolher/revisar todas as vozes e conteúdo, copiar código de aprovação mostrado e definir FISH_AUDIO_APPROVED_CATALOG igual a ele. Hash vincula catálogo/modelo/vozes. Somente quando aceitar consumo, definir FISH_AUDIO_GENERATION_ENABLED=true. Escolher uma frase, confirmar checkbox, gerar e conferir áudio salvo. Só então decidir gerar demais faltantes. Se catálogo/voz/modelo muda, novo hash exigido. Desativar quando não estiver gerando.
Estado reservado/falha bloqueia tentativa automática para evitar cobrança repetida após timeout; revisão administrativa manual antes de recuperação. Arquivo preservado quando voz/modelo muda; versão explícita de substituição ainda não implementada. Sem garantia de quota ilimitada. Player atual busca somente áudio oficial fixo e fallback local; conteúdo novo personalizado precisa de futura validação, consentimento, cache separado e autorização de orçamento. Nunca gerar livremente via endpoint de aluno.

## Evidências
Migração 20261205234716, Edge course-audio v1 ACTIVE, CI 47585012730 (73/73). Catálogo atual 288 / 4664 bytes; estimativa conservadora a US$15/M ~US$0,06996 para uma rodada, sem impostos/regerações, sujeito a modelo e preço efetivo; Drama 3 usa estimativa conservadora US$50/M. Nenhuma geração de áudio real ou chave instalada por esta operação. Revisar direitos de voz e preços antes de ativar. Browser, playback físico e autenticação real pendentes.

## Referência do Editor
O bridge Python do Editor usa cache por modelo/idioma/velocidade/voz/texto/sample rate, orçamento estimado e logs, seleção de voz, teste, dicionário de pronúncias e nivelamento. Não copiar credenciais, arquivos de áudio ou vozes. Para curso, correções fonéticas devem ser revisadas sem alterar ortografia pedagógica; manter áudio antigo até substituição confirmada. Não usar retries automáticos em requisições com cobrança ambígua. Cache atual usa texto NFC e locale; registrar modelo/voz no ledger; próxima versão deve oferecer substituição com revisão/versionamento de asset e custo prévio.
