# Web, PWA e Android — decisão de arquitetura 2026-12-07

O React/TypeScript/Vite atual é base compartilhável. O Supabase, regras curriculares e dados continuam os mesmos. Já existe manifest PWA, ícones e service worker para fallback offline; não confundir tela offline com curso totalmente offline. Preservar web responsiva para desktop e celular. Futuramente usar Capacitor com uma camada de adaptação para serviços do dispositivo, sem reescrever o curso. Não instalar dependências nativas, emitir APK ou cobrar serviços nesta etapa.

## Preparação agora

- Separar a lógica do curso, sincronização, avaliações e integração de APIs de navegador. Definir fallback para capacidades indisponíveis. O estado do aluno continua no banco, com isolamento por usuário; cache local é auxiliar.
- Manter PWA com origin HTTPS estável e não armazenar credenciais em cache público. Não ampliar CORS para origins arbitrárias. No APK, definir origin específica, persistência de autenticação segura, fluxo no navegador de sistema e retorno por app/universal link verificado. Device flow GitHub não depende de callback web, mas instalação/retorno e abertura externa precisam teste.
- Microfone, gravação, reprodução, reconhecimento de fala e síntese são capacidades distintas. WebView pode não oferecer SpeechRecognition ou MediaRecorder igual ao navegador. Testar disponibilidade e permissões; usar adaptador nativo quando necessário. Não interpretar reconhecimento como qualidade fonética.
- Ajustar safe areas, teclado virtual, orientação e botão voltar, navegação externa, foco/retorno e armazenamento; usar testes de largura e aparelhos reais.
- Manter offline explícito, fila idempotente para sincronização e política de conflitos. Não prometer prática offline completa sem testar conteúdo, áudio, expiração de sessão e reenvio.
- Notificações opcionais, no horário escolhido, supressão se atividade já concluída, sem culpa ou perda de acesso. Widgets e ícones alternativos podem ser extensão nativa posterior, não requisito para lançar a web.

## Checklist de aceite futuro

Desktop Chrome/Edge/Firefox; Android Chrome e PWA instalada; APK debug em aparelho Android real; teste de login, logout e isolamento de contas, rota de retorno, sessão expirada, microfone permitido/negado, áudio interrompido, rede offline/online, sincronização de dois dispositivos, revisão de fuso e virada de dia, abertura de GitHub/Drive, interface com teclado e acessibilidade, instalação/atualização. Criar APK para teste direto; preparar AAB assinado para Google Play quando aprovado. Não comprometer data/custo de publicação: verificar exigências atuais da loja antes de lançar.

Referências: https://capacitorjs.com/docs/getting-started ; https://capacitorjs.com/docs/android ; https://capacitorjs.com/docs/guides/deep-links ; https://developer.android.com/guide/app-bundle .


09/12/2026 — Entrada aprovada: boas-vindas mobile/desktop com arte oficial, Começar agora / Já tenho uma conta, escolha de idioma antes do cadastro (seed validada para perfil; não libera variantes nem altera conta existente), versão em Configurações > Conta, seletor PT/EN compacto. Sessão: preservado storage SDK e renovação; INITIAL_SESSION nula faz getSession fora do callback, erros temporários ou sessão anterior ausente oferecem retry e retorno ao login explícito, online permite retry, marcador não secreto sem tokens, recuperação de senha e gate Studio mantidos. Google OAuth preparado e botão somente se settings públicos do projeto confirmarem provider ativo; credenciais Google/redirect allowlist e retorno real PWA não comprovados. Não alterado Supabase Auth config. Causa exata da perda no desktop não reproduzida; CI e navegador ainda a conferir. Versão 0.2.0 mantida. Sem alegar deploy.

Validação adicional: teste de versão atualizado para SettingsView, e teste de navegador dedicado com sessão sintética persistida em perfil Chromium, reabertura e recuperação de sessão. Não corresponde a instalação PWA real ou OAuth Google real.

09/12/2026 — Feedback de primeira tester: botão Voltar do Android saía da SPA. Navegação interna por History API no LearnerApp, sem URL sensível nem respostas em history.state; profundidade opaca, tela anterior e camadas locais; voltar em exercício ativo abre confirmação já existente e bloqueia durante gravação de recibo; fecha menu, ajuda, configurações, mapa, mochila e salas. Cadastro após login: etapas anteriores preservadas. WhatsLexo retorna à aventura. Na raiz não há captura permanente. Fechar por botão interno remove as entradas correspondentes. Não reabrir consentimento/intro concluídos ou avaliações pelo avançar; não alterar autenticação, gates, áudio ou dados. Referências: https://developer.mozilla.org/en-US/docs/Web/API/History_API ; https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event . Escopo: experiência após login, wizard e páginas principais; gestos/teclado no Android/PWA instalada ainda precisam teste físico. CI separado de deploy.
