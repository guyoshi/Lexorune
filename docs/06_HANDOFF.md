# Handoff — próxima unidade autorizada
Status: 09/12/2026. CI final da governança aprovado (48338220077); G03-1 ainda exige verificar HTTP real das imagens. Triagem G03-2 de 203 registros por língua concluída como proposta editorial, não integração ou eficácia. [Auditoria do núcleo](pedagogy/ISLAND_CORE_AUDIT.md); CI desta unidade a conferir.
## Próxima unidade
1. Conferir CI e validar `node scripts/check-world-art-live.mjs` em ambiente com acesso a lexorune.pages.dev. Se indisponível, manter bloqueio HTTP; não inferir falha do site.
2. [Regressão aprovada e stack local](pedagogy/ISLAND_CORE_AUDIT.md#integração-05--regressão-aprovada-e-stack-local-09122026): SQL 48352438088 e Foundation 48352438114 aprovados (ba97bd47). Proposta de negociação do cliente em technical/GREETING_REVISION_CLIENT_CONTRACT.md; fixture do stack Supabase real descartável criada, CI stack 48353127022 em execução; Foundation 48353127056 falhou apenas no índice de documentação, corrigido em 667f43ff; conferir 48353366431. Próximo: validar execução local completa, depois API explícita por revisão/request, isolamento do cliente antigo, concorrência, idempotência e integração cliente/catálogo/FSRS/Vida real/criação. Não aplicar ao banco real nem liberar candidato ou Vila.
3. Atualizar estado/marcos com evidência, sem promover 0.3 até cumprir todos os gates.
Leia [AGENTS](../AGENTS.md), [roteador](00_START_HERE.md), [estado](04_CURRENT_STATE.md) e [marcos](management/MILESTONES.md).
## Trabalho paralelo: desempenho
Consultar [auditoria](technical/PERFORMANCE_AUDIT.md), preservar mudanças, medir aparelho/tráfego antes de otimizar áudio, CSS, histórico/sync; manter Pronunciada sob demanda.


09/12/2026 — Entrada aprovada: boas-vindas mobile/desktop com arte oficial, Começar agora / Já tenho uma conta, escolha de idioma antes do cadastro (seed validada para perfil; não libera variantes nem altera conta existente), versão em Configurações > Conta, seletor PT/EN compacto. Sessão: preservado storage SDK e renovação; INITIAL_SESSION nula faz getSession fora do callback, erros temporários ou sessão anterior ausente oferecem retry e retorno ao login explícito, online permite retry, marcador não secreto sem tokens, recuperação de senha e gate Studio mantidos. Google OAuth preparado e botão somente se settings públicos do projeto confirmarem provider ativo; credenciais Google/redirect allowlist e retorno real PWA não comprovados. Não alterado Supabase Auth config. Causa exata da perda no desktop não reproduzida; CI e navegador ainda a conferir. Versão 0.2.0 mantida. Sem alegar deploy.


Artes das salas opcionais (09/12/2026): três WebP em `public/worlds/{02-village,03-forest,04-city}/locations`, manifesto conectado; conteúdo e sons seguem ausentes, mundo do aluno não foi liberado. Conferir CI e renderização responsiva no Studio. Ver [contrato](game/OPTIONAL_ROOM_EXPERIENCE.md).
