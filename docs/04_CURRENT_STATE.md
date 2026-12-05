# Estado real — 2026-12-05
## Referência atual
Código 0.0.7-dev em 862a35eacfda0dd9b9bcedcb763cf9f614be8203; GitHub Actions 47558927850 concluído com sucesso, conferido nesta revisão. Atualização atual é documentação apenas. Deploy Cloudflare e E2E autenticado NÃO confirmados; última captura do criador exibia verde. Não afirmar que a versão visual foi publicada.
## Implementado (base)
Etapas 1–3: auditoria/limpeza árvore ativa, documentos, React/TS/Vite, Node22, Cloudflare Pages, Supabase Lexorune separado (Guyoshi, lhggfbxrwkgjeqpzdbzp), auth básica confirmada pelo criador, CI. Histórico legado/privacidade, lockfile, PWA E2E pendentes.
Etapa 4: perfil/aventuras independentes, RLS SQL testado com rollback, preferências. Onboarding atual 5 passos, país selecionável ISO, idioma da interface após nome, sugestão conservadora de língua materna. UI/explicações PT/EN unificadas. Fix escolha explícita no login e edição no wizard, CI aprovado; persistência real a testar.
Etapa 5: mapa 7 capítulos Pre-A1–C2, 21 mundos, 64 competências iniciais, blueprint 12 fases EN/ES, não curso completo.
Etapa 6: island.greet, 11 microatividades, 3 expressões EN/ES, TTS browser/fallback, checkpoint com RLS. Apenas fase 1 jogável.
Etapa 7: FLP v1 com conversa de cumprimentos e pack restrito para futura fase 3, schemas/prompts, paste/file, checkpoint parcial, RPC validada em SQL com rollback. Sem personalização executada em aula ou gate completo.
Etapa 8: ts-fsrs 5.4.2 (FSRS-6), mochila, 3 expressões, leitura/escrita/escuta, filas limitadas, retorno, emergência, sugestões de alternativas. RLS/CAS testados SQL. Sem domínio comprovado, avaliação oral independente ou sessão diária completa.
Etapa 9: aprovação visual híbrida recebida, SVG original, logo, mapa/guia/recompensa visual, temas e layouts, auth-art e estilo comum em App.tsx. CI final aprovado. A estética não está validada no navegador. Login/registro existentes; recuperação/redefinição e estados de confirmação dedicados pendentes. Cards de seleção ainda usam nomes "Inglês britânico" etc.
## Próxima unidade
9.1 em docs/07_RESUME_PLAN.md: concluir visual auth, bandeiras + English/Español, validar deploy, locale/onboarding, mobile/desktop. Depois parar. Etapa 10 começa com 10.1 motor multi-fase; 10.2–10.5 completam a ilha. Demais etapas 11–15 detalhadas no mesmo plano.
## Pendências transversais
Privacidade histórica (prioridade imediata), lockfile, PWA, aviso senha vazada, admin seguro, revisão linguística e E2E, marca/licenças, segurança/quotas e validação pedagógica. Nenhuma senha provisória fraca; não armazenar credenciais. Não tocar outros projetos.

## Incremento 9.1 — implementação em verificação
Cards de alvo com autônimo, bandeira decorativa e região na escolha, resumo e home; login/registro/confirmar conta/solicitar link/redefinir senha, mensagens PT/EN e testes unitários acrescentados. CI novo, deploy, fluxo de e-mail real, refresh de recuperação e E2E mobile/desktop ainda não confirmados. Referência anterior permanece evidência do CI anterior, não desta alteração. Não iniciar 10.1 até fechar ou aceitar bloqueios de 9.1.

## Incremento 10.1 — fundação cliente
Preferência icon-first aprovada. Registro com 12 IDs/pré-requisitos do blueprint, somente fase 1 tem conteúdo executável. Mapa interativo com detalhes de fase, ícones e estados; validador de checkpoint aceita sequência por fase; prática usa registro inicial de conteúdo. CI/browser pendentes. Banco real ainda restrito à fase 1; nenhuma migração ou desbloqueio servidor implementado neste incremento. 9.1 CI 47568083123 aprovado; deploy/recuperação real continuam pendentes. Próximo: terminar 10.1 com persistência versionada, histórico de tentativas, critérios servidor e testes SQL/E2E.

Verificação do incremento cliente 10.1: commit 726b07a9ac4e1d6ef4667218748cb0151e1358da, CI 47568846213 concluído com sucesso, 34/34 testes, build aprovado, npm audit --omit=dev sem vulnerabilidades reportadas. O teste estrutural antigo foi ajustado para verificar o registro canônico e a disponibilidade. Deploy e E2E não verificados; persistência multi-fase e desbloqueio servidor permanecem pendentes.

## Atualização de planejamento ADR-0008
Auditoria: 21 mundos, 64 macrocompetências, só 12 fases da Ilha detalhadas. Não há evidência de suficiência CEFR. World pack inicial obrigatório planejado, perfil próprio sem memória externa, diagnóstico automático e etapa 16 final. FLP v1 no runtime permanece restrito; não implementar ou alegar teste concluído nesta atualização documental. 10.1 servidor continua próxima unidade.

ADR-0009: mapa de dois níveis, caminhos progressivos e memória conversacional planejados. Grade atual ainda não substituída; código e DB inalterados.

## Incremento servidor 10.1
Migração aplicada 20261205212141; 21 mundos, 12 fases e grafo AND, missão inicial; RLS e catálogos read-only, RPC de acesso, recibos de prática graduados no servidor. Testes SQL sintéticos com rollback passaram, nenhum dado antigo alterado. Cliente usa recibos, CI/browser pendentes. Nenhuma aprovação de domínio emitida; gate pack, transferência/retenção, OR e mapas ainda pendentes. ADR-0010 formaliza árvore e intercâmbio por sessão.

Verificação do commit cbf0e362df1a71d470e374d4b4f5b061940020f1: CI concluído com sucesso (run 47570870234), 34/34 testes, build aprovado, npm audit --omit=dev sem vulnerabilidades reportadas. Supabase: 21 mundos, 12 fases, uma missão habilitada, zero aprovações, zero respostas brutas retidas. Advisor mantém aviso de senha vazada desativada e INFO de tabela privada FLP sem política; nenhuma alteração nesses itens. Deploy/E2E, concorrência real, gate pack, evidência independente/retida, rotas OR e mapa progressivo pendentes.

## Incremento 10.1 — mapa e escopo
ADR-0011 prioriza A0–B2; 21 mundos preservados, 15 na primeira jornada. Mapa local progressivo com próximos ramos do grafo, mapa principal, consulta RPC de acesso; não libera fase diferente da missão existente. UI/CI/browser pendentes de validação. Nenhuma migração neste incremento; gate de pack, aprovação independente, OR e E2E continuam pendentes.

Verificação do mapa progressivo: commit 75b55ba28d85c5722b032be3ded838b0481b1999, CI 47571284790 concluído com sucesso, 38/38 testes, build aprovado, npm audit --omit=dev sem vulnerabilidades reportadas. Testes verificam catálogo completo e 15 mundos da primeira jornada, janela local, ramos existentes, acesso fechado e validação da resposta RPC. Não verificado no navegador/Cloudflare; gate pack, evidências de transferência/retensão, OR e aprovação real continuam pendentes. Sem alterações no banco neste incremento.
