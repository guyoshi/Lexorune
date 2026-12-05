# Handoff atual — 2026-12-05
LEIA [Plano de retomada](07_RESUME_PLAN.md) integralmente: contém subetapas restantes, critérios de saída e pontos de parada. Estado real em 04_CURRENT_STATE.md; regras em AGENTS.md; roadmap em 05_ROADMAP.md.
Última referência de código 862a35eacfda0dd9b9bcedcb763cf9f614be8203, versão 0.0.7-dev; CI 47558927850 concluído/success. Deploy e E2E não verificados. Atualização de handoff não implementa novas funções.
PRÓXIMA: 9.1, concluir auth visual (login/registro já estilizados no código, verificar produção; completar confirmação/recuperação/redefinição), cards bandeiras + autônimo English/Español, persistência locale PT/EN e validação mobile/desktop. Sem mudança curricular nesta unidade. Parar após implementar/testar/documentar, indicar 10.1.
O criador aprovou Terras de Rune com elementos Odisseia Encantada/Crônicas de Lexorune. Não propor nova identidade por rotina. Perfil e explicações unificados com UI; onboarding nome/locale/país/outros idiomas/IA, língua materna sugerida. Pesquisar antes de cada etapa; registrar fontes, decisões e limites. Uma unidade por pedido "siga"; não executar tudo de uma vez. Não avançar se houver falha grave não tratada. Minigames exigem aprovação individual. Preservar dados, não tocar Charmhost, sem custos sem autorização.

## Incremento 9.1 (não encerrado)
Código e testes de apresentação de alvos e recuperação de senha acrescentados; pesquisa em technical/RESEARCH_09_1.md. Próximo: validar CI do commit novo, Cloudflare Pages e redirects Auth; teste real de e-mail, conta, locale, refresh, onboarding e dispositivos. Não repetir implementação nem avançar para 10.1 sem validação ou bloqueio aceito.

Evidência verificada: commit de código 14560aa4736b139d2e24aa5fb6991109ff832fb5 em main; três testes unitários novos passaram em Node 22.16.0, com os três blobs idênticos aos do GitHub. CI 47568083123: completed/success no momento da verificação. Build completo local bloqueado por DNS; deploy e E2E continuam pendentes. Não confundir testes isolados com validação completa.

## Retomada 10.1 — incremento inicial
Criador pediu explicitamente seguir para próxima etapa e preferência por interface com ícones, bandeiras e interações. Avanço não destrutivo em cliente, sem encerrar gate de publicação 9.1. Registro canônico das 12 fases, validador parametrizado, registro de conteúdo e mapa de seleção visual implementados; futuras fases não jogáveis. Testes adicionados, CI novo ainda não confirmado. Próxima unidade permanece 10.1: servidor e persistência multi-fase, histórico de tentativa/graduação e desbloqueio; testar RLS, idempotência e concorrência. Deploy e E2E 9.1 também pendentes. Ver technical/RESEARCH_10_1.md e DESIGN_SYSTEM.md. Não avançar para 10.2 até completar ou registrar bloqueio.

Verificação do incremento cliente 10.1: commit 726b07a9ac4e1d6ef4667218748cb0151e1358da, CI 47568846213 concluído com sucesso, 34/34 testes, build aprovado, npm audit --omit=dev sem vulnerabilidades reportadas. O teste estrutural antigo foi ajustado para verificar o registro canônico e a disponibilidade. Deploy e E2E não verificados; persistência multi-fase e desbloqueio servidor permanecem pendentes.

## Atualização de escopo (ADR-0008, documentação)
Criador solicitou avaliar número de fases, acrescentar laboratório final de IA (etapa 16) e personalização pré-mundo desde Ilha. Especificações em pedagogy/LEARNING_LAB.md, technical/WORLD_PACK_SPEC.md. Decisão conservadora: sem integração/exportação de memória GPT; perfil próprio opcional. Apenas documentação, runtime e DB inalterados. Retomar 10.1 servidor (pendente), prever contrato/versionamento/gate de pack, diagnóstico por habilidade e missões; antes de liberar 10.2 implementar pack completo inicial. Preservar 9.1 E2E e demais gates. Não refazer código cliente testado.

## ADR-0009 (documentação)
10.1: modelo world/phase/mission, revelação distinta de disponibilidade, progressão servidor; 9/10.1: substituir grade por dois mapas; 10.5: perguntas e compilação pedagógica em packs; 13: privacidade; 16: testar rotas, retomada, perguntas ignoradas, revogação, personalização e patches sem perda de progresso. Sem custos autorizados; documentação apenas.
Ver decisions/0009-progressive-maps-and-learning-memory.md. A grade atual ainda existe; novo design e memória ainda não implementados. Próxima unidade permanece 10.1 servidor.
