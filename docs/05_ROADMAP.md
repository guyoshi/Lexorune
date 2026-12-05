# Roadmap oficial
| Etapa | Entrega / critério de saída |
|---|---|
| 1 Auditoria e limpeza | Backup conferido, inventário, componentes candidatos e remoção do legado da árvore ativa; revisão privacidade pendente |
| 2 Documentação | Constituição, visão, matriz, roadmap, handoff, catálogos e decisões; revisão com criador |
| 3 Infraestrutura | React/TS/Vite (confirmar), Supabase separado, RLS, Cloudflare Pages, PWA e CI; build e auth testados |
| 4 Contas e aventuras | Onboarding por telas, perfil e preferências, isolamento de dados, múltiplos idiomas |
| 5 Currículo | Mapa A0–C2, pré-requisitos, adaptações linguísticas, primeiro mundo EN/ES validado |
| 6 Motor de fases | Fase completa por idioma, exercícios, áudio, feedback, autosave e evidência |
| 7 FLP | Schemas e prompts, importação transacional/idempotente, proteção stale, checkpoints, missões voz e personalização testados |
| 8 Revisão | FSRS, biblioteca, habilidades, emergência, retorno, reforço e sinônimos |
| 9 Interface e mapa | Apresentar 3 alternativas e obter aprovação antes de implementar; continuar/mapa/mochila, caminhos, skins, NPCs, tutorial orgânico, acessibilidade |
| 10 Primeiro mundo | Todas as fases necessárias EN/ES, personalização, cultura, fonética, boss e prova de transferência |
| 11 Minigames/eventos | Aprovação individual, surpresas e economia sem bloquear ensino |
| 12 Consistência | ICS, prompt de lembrete, avaliar OAuth/push |
| 13 Analytics | Eventos desde etapa 6, painel privado agregado, métricas e minimização |
| 14 Lançamento 0.1 | Testar desktop/Android/iOS, isolamento, importações e áudio; piloto com dois alunos, release e limitações |
| 15 Expansão | A1/A2 e níveis seguintes, japonês/outros idiomas, pesquisa de eficácia, IA integrada e comercialização condicionada às evidências |
| 16 Laboratório final de aprendizagem | Simular três perfis em todo o currículo/variantes, avaliar separadamente, corrigir, repetir; validar com humanos antes de alegar eficácia/nível |
Marcos: 0.0.1 fundação (1–3); 0.0.2 protótipo (4–6); 0.0.3 estudo (7–8); 0.1.0 primeiro mundo (9–14). Não esperar todo C2 para testar verticalmente. Não implementar etapa seguinte sem critério de saída ou bloqueio documentado.


Detalhamento executável das etapas restantes, gates e pontos de parada: [07_RESUME_PLAN.md](07_RESUME_PLAN.md). Referência atual: 9.1 fechamento visual/auth/flags antes de 10.1. Versão de código 0.0.7-dev; CI final aprovado, deploy/E2E não confirmados. Numeração original mantida.

Retomada atual: 10.1 em desenvolvimento (fundação cliente); pendências de deploy e E2E da 9.1 permanecem abertas. Detalhes no handoff.

ADR-0008: 10.1 deve prever fase > missões, diagnóstico adaptativo, gate de pack e preservação de legado; antecipar world pack para antes do primeiro mundo, implementar e testar antes de liberar novas aulas personalizadas (10.2–10.5). 16 final não substitui piloto 14 nem regressão contínua. Sem integração de memória GPT.

ADR-0009: 10.1: modelo world/phase/mission, revelação distinta de disponibilidade, progressão servidor; 9/10.1: substituir grade por dois mapas; 10.5: perguntas e compilação pedagógica em packs; 13: privacidade; 16: testar rotas, retomada, perguntas ignoradas, revogação, personalização e patches sem perda de progresso. Sem custos autorizados; documentação apenas.

ADR-0010: intercâmbio por sessão completa (10.5), subperguntas ramificadas e conteúdo pedagógico; caminhos alternativos (10.1), regressão 16. Incremento servidor 10.1 aplicado; critérios de aprovação e gate pack pendentes.

ADR-0011: 15.1 construir EN/ES até B2, etapa 16 testar primeira jornada completa antes de expansão avançada C1/C2 e novos idiomas (repetir laboratório por expansão). 15.2/15.3 não bloqueiam laboratório inicial; sem cobrança/alegações antes de validação. Núcleo lexical/gramatical obrigatório desde 10.2. B1 marco, B2 alvo funcional.

ADR-0012: núcleo 10.1/10.2 integrado, validação SQL/CI aprovada; browser/produção/concorrência independente/revisão humana pendentes. Próxima unidade de conteúdo 10.3, revisar currículo específico EN/ES; não fixar número igual de fases. 10.5 amplia pack e sessão, 14 valida E2E e piloto.

## ADR-0013 — direção aprovada, ainda não implementada
Imersão adaptativa baseada em comandos/vocabulário/estruturas/evidência, apoio sempre disponível; núcleo autoral EN/ES com overlays regionais, manter locale/versão e progresso; cultura real integrada aos mundos existentes, verificação de fontes e núcleo útil prioritário. MCP na 10.5 como transporte principal para pack pré-mundo + troca por sessão, UX de conexão/retorno/status/retry, OAuth/escopos e validação; JSON manual fallback. Restrições atuais de plano, distribuição, voz e mobile devem ser revalidadas antes de implementação; nenhum custo autorizado. Documentação apenas, sem alterações de código/DB/deploy. Próxima unidade 10.3, depois 10.4 e 10.5a/b. Consultar docs/decisions/0013-immersion-culture-variants-mcp.md e docs/technical/MCP_LEXORUNE.md. As pendências 10.1/10.2 de navegador, áudio, concorrência e revisão humana permanecem.

## 10.3 — oito fases integradas e piloto IA independente
Fases 5–8 autoradas: estado, identificar, posse, necessidade/pedido. Núcleo EN/ES com overlays en-GB have got/short answers e es-MX boleto, alternativas legítimas aceitas; 16 novos chunks, total 31, 155 atividades de prática e 62 questões aplicação/retensão por variante (217 total). Dicas específicas ser/estar, artigos, concordância, auxiliares, need/want/quisiera; comandos-alvo em tela com apoio visível (exposição, não adaptação por evidência), voz regional exata ou leitura sem alegar escuta. Pré-requisitos mantidos (rotas podem divergir futuramente, não força diferença arbitrária). Opções dos packs existentes preservadas, conteúdo novo em chave locale/version; migração 20261205222819 aplicada. Regressão SQL antes e depois em rollback: 32 percursos, packs, replay, falha não aprova, retenção simulada e exemplos regionais; CI 47576994353 sucesso, verificar logs; primeiro CI falhou por teste que esperava frase ES base em vez do overlay, corrigido e respostas curtas britânicas alinhadas. Browser, áudio físico, revisão humana, imersão adaptativa completa, cultura factual graduada, sincronização MCP/IA futura, concorrência real e deploy ainda não verificados. ADR-0014: MCP piloto interno 10.5 se elegível, sem novo custo, conector independente de fornecedor, voz texto→voz→texto hipótese a testar, manual fallback. Não declarar domínio ou publicação. Próxima unidade 10.4; concluir localização/ajuda/leitura/Guardião, depois 10.5. Nenhum serviço pago criado.

## Escolha de armazenamento pelo aluno — complemento aprovado à ADR-0014
O aluno pode escolher onde manter os arquivos de intercâmbio IA: repositório GitHub privado dedicado de sua propriedade, pasta/arquivos Google Drive privados de sua propriedade, MCP direto sem intermediário ou modo manual. Não exigir conta externa nem tornar preferência imutável. Na 10.5 implementar primeiro contrato comum e provar leitura/escrita ida e volta no piloto interno com dados sintéticos; disponibilizar cada opção ao público somente se compatível com conta/plano, privacidade, simplicidade e nenhum custo obrigatório. A escolha de armazenamento é distinta da escolha de IA. Supabase segue autoridade para currículo, evidências, validação e progresso. Não usar repo do código nem repo compartilhado entre alunos.
