# Regras para agentes
Leia docs/00_START_HERE.md, 01_PROJECT_CHARTER.md, 03_REQUIREMENTS_MATRIX.md, 04_CURRENT_STATE.md, 05_ROADMAP.md e 06_HANDOFF.md (todos sob docs/) antes de editar. Consulte a visão original e documentos especializados relevantes. Verifique código e git atuais. Se pedido conflitar com a constituição ou alterar decisões aprovadas, explicite o conflito e obtenha aprovação consciente antes da mudança; registre ADR. Não implemente minigames novos sem aprovação individual do criador. Não declare implementado/testado/lançado sem evidência; atualize matriz, estado, changelog, handoff e testes a cada etapa. Preserve dados e migrações; nunca exponha segredos, gravações ou perfis. Não introduza serviço pago, dependência pesada ou alteração irreversível sem justificativa e aprovação. Use conteúdo próprio/licenciado. Não confunda resultados de IA com evidência validada. A documentação é guia, testes são obrigatórios. Se houver alterações concorrentes, preserve-as.

Gate visual obrigatório: antes de implementar o design definitivo na etapa 9, apresentar três alternativas completas alinhadas à visão e obter aprovação explícita do criador. Até lá manter UI provisória funcional.

Antes de cada etapa, pesquise referências pedagógicas e técnicas relevantes e atualizadas, registre fontes/limites e verifique decisões. Escopo inicial EN/ES como alvos e PT/EN como interface; não exibir idiomas futuros como cursos disponíveis.

Interface e explicações usam o mesmo locale global do perfil (PT/EN inicialmente); não reintroduzir escolha separada. ADR-0006 supersede decisões anteriores.

Retomada: ler também docs/07_RESUME_PLAN.md integralmente. Um pedido 'siga' executa somente a próxima unidade detalhada; encerrar com testes, evidências, bloqueios, atualização do handoff e próxima unidade. Não confundir plano ou CI com deploy/validação de navegador. Aprovação visual híbrida já recebida; finalizar 9.1 antes de 10.1. Não repetir perguntas respondidas nem apagar progresso. Minigames ainda exigem aprovação individual.

Direção visual do criador: interface icon-first, bandeiras e elementos interativos; textos curtos, rótulos acessíveis e instruções pedagógicas intactas. Consultar docs/game/DESIGN_SYSTEM.md em cada unidade.

ADR-0008 obrigatório: leia docs/technical/WORLD_PACK_SPEC.md e docs/pedagogy/LEARNING_LAB.md antes de 10.1–10.5, expansão e etapa 16. Pack IA completo pré-mundo inclusive Ilha; não implementar acesso à memória GPT. Não fixar contagem de fases ou nível por clique; nível automático por evidência. Etapa 16 final de simulação e correção iterativa, não prova aprendizagem humana.

ADR-0009: seguir docs/decisions/0009-progressive-maps-and-learning-memory.md. Mapa local progressivo e mapa principal, sem grade; memória própria por perguntas opcionais, compilação pedagógica por nível. Sem acesso à memória GPT.

ADR-0010: ler docs/decisions/0010-session-exchange-and-follow-up-questions.md. Pack pré-mundo e intercâmbio por sessão completa; memória em árvore, toda personalização pedagógica; rotas alternativas explicitamente validadas.

ADR-0011: priorizar A0–B2 EN/ES, B1 autonomia/B2 fluência funcional, C1/C2 e expansão posteriores. Ler docs/pedagogy/CORE_FLUENCY.md; núcleo obrigatório de alta frequência, gramática e conversação não substituível por personalização. Etapa 16 valida primeira jornada antes de maestria.

Proposta narrativa em docs/game/COMPANION_PROPOSAL.md: preparar camada de apresentação do companheiro recorrente nas aulas, nome/arte provisórios até aprovação; eventos pedagógicos e opcionais, não introduzir minigames sem autorização.

Rune é nome oficial aprovado; usar componente compartilhado com monograma até arte definitiva. Aprendizagem antes de narrativa; priorizar idioma-alvo útil, apoio conciso e progressivo. Laboratório dev de 4 fases não autoriza avanço nem substitui gates de 10.1; não declarar fases 2–4 lançadas.

ADR-0012 obrigatório: mundos comuns, quantidade/ordem de fases, grafo, atividades e evidências próprios de locale/versão. Consultar docs/decisions/0012-locale-routes-and-study-gate.md. Não usar grafo global como única autoridade nem traduzir mecanicamente; manter ensino primeiro. Não confundir aplicação escrita inicial/retida com domínio, não liberar curso inteiro sem validação.

ADR-0013 vinculante: ler docs/decisions/0013-immersion-culture-variants-mcp.md antes de autorar 10.3+. Núcleo por língua com overlays, cultura real em mundos existentes, imersão adaptativa com instruções ensinadas e ajuda sob demanda. 10.5a/b: docs/technical/MCP_LEXORUNE.md; MCP preferencial, fallback JSON, sem custo novo, sem alegar tool de voz ou disponibilidade sem teste. Preservar dados e versão.

ADR-0014: MCP piloto interno primeiro se elegível, não exigir setup técnico/assinatura adicional do público; zero novos custos, sem upgrade/API paga automática. Contrato de missão/resultado independente de fornecedor (manual, MCP, futura IA própria), testar voz texto→voz→texto; ver docs/decisions/0014-provider-independent-ai-and-zero-cost-pilot.md. 10.4 próxima unidade.

## Escolha de armazenamento pelo aluno — complemento aprovado à ADR-0014
O aluno pode escolher onde manter os arquivos de intercâmbio IA: repositório GitHub privado dedicado de sua propriedade, pasta/arquivos Google Drive privados de sua propriedade, MCP direto sem intermediário ou modo manual. Não exigir conta externa nem tornar preferência imutável. Na 10.5 implementar primeiro contrato comum e provar leitura/escrita ida e volta no piloto interno com dados sintéticos; disponibilizar cada opção ao público somente se compatível com conta/plano, privacidade, simplicidade e nenhum custo obrigatório. A escolha de armazenamento é distinta da escolha de IA. Supabase segue autoridade para currículo, evidências, validação e progresso. Não usar repo do código nem repo compartilhado entre alunos.

10.4 núcleo integrado; 10.5a próxima. Criador autorizou configurar quatro opções experimentais (manual, MCP, Drive, GitHub), testar uma por uma, comparar e decidir depois; não remover opções nem contratar serviços sem autorização. Respeitar bloqueios reais de acesso/escopo e dados sintéticos; ver MCP_LEXORUNE.md.

## Fluxo Git obrigatório (07/12/2026)
Decisão explícita do criador: todo trabalho no Lexorune deve ser gravado diretamente na branch `main`. Não criar branches de trabalho nem pull requests. Ler o HEAD atual, preservar alterações concorrentes e usar commits incrementais sem force push; executar testes e conferir CI, comunicar falhas e não declarar publicação sem evidência. Caso a proteção do repositório impeça a escrita direta, informar o bloqueio em vez de criar PR. Esta regra substitui recomendações anteriores de fluxo por PR.

## Versionamento obrigatório (07/12/2026)
Ler docs/releases/VERSION_POLICY.md e COMMERCIAL_READINESS.md. Fonte única da versão do app: package.json; exibir sempre no login e home. A versão oficial atual é 0.1.1. Em cada entrega, sugerir manter ou elevar a versão, com número exato, diferenças acumuladas, justificativa, evidências e bloqueios. Nunca alterar numeração sem aprovação explícita do criador. Cada versão aprovada recebe registro próprio em docs/releases/<versão>.md, README, changelog, estado e handoff atualizados. Commits não são releases. 1.0.0 é primeiro lançamento comercial estável, não declaração de curso B2 sem validação. Versões curriculares e migrações independentes. Não criar tags/releases ou publicar em loja sem aprovação. Logo continua oficial até seleção explícita de nova marca.
