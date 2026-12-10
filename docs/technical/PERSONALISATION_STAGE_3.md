# Personalização e WhatsLexo — Etapa 3
Status: parcialmente implementada em main, 10/12/2026. Não é release, deploy da Edge Function, migração de dados ou ativação de conteúdo. Fonte de continuidade: [NPC_CATALOG](../game/NPC_CATALOG.md), [chat/memória](LEXO_CHAT_AND_MEMORY.md), [consentimento](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md), [orçamento](../releases/COMMERCIAL_READINESS.md). Versão 0.2.0; Vila permanece desativada.

## Decisões de Gui
- Consulta mínima e indexada, nunca carregar biografia/atlas inteiro por pergunta. Família localizada por idioma; corrigir contrações de país PT-BR. Referência brasileira do bilhete rejeitada como padrão; curar por público, não supor reconhecimento. Humor original em lacunas.
- Guardiões das Runas, conceito aprovado, não aprovação de cada arte/implementação/release.
- A IA existe para conversar naturalmente e apoiar idiomas, não forçar lição por mensagem. Resposta de texto por padrão, áudio de entrada com consentimento, voz sob demanda conforme gate atual, futuro chat de voz não autorizado.
- Separar orçamento automático e explícito; não permitir que automatização consuma reserva do aluno. Orçamento automático é exclusivamente interno, nunca visível como saldo/crédito/consumo no app do aluno; só Studio/admin pode consultar telemetria, com transparência de IA e consentimento preservados. Preferir seleção autoral, cache e lotes úteis.

## Implementado em código
| Superfície | Evidência | Limite |
|---|---|---|
| Cânone | [canon.ts](../../supabase/functions/native-ai-pilot/canon.ts), [protocol.ts](../../supabase/functions/native-ai-pilot/protocol.ts), [index.ts](../../supabase/functions/native-ai-pilot/index.ts) | Catálogo de fatos selecionados, não toda a bíblia. Respostas locais apenas a padrões exatos seguros; contexto de referências explícitas até 2 fatos/440 bytes; nenhum segredo final. Não implantado. |
| Atlas | [travel-draft.json](../../curriculum/lexo/travel-draft.json) | 195 registros por país/campo, fonte MD, todos rascunho. Separado do bundle e prompt; ainda precisa fonte/campo/locale. [Seletor server-side](../../supabase/functions/native-ai-pilot/travel-canon.ts) consulta código/campo/locale explícitos, retorna fallback local; índice de verificados está vazio, sem ativação cultural. |
| Chat | [WhatsLexo](../../src/WhatsLexo.tsx), [mascote](../../src/RuneCompanion.tsx), [Aventura](../../src/AdventureView.tsx) | Retrato clicável somente dono, feedback visual/tátil, transição reduzível, sem novo tutorial; texto após ASR. Não gerar voz automática. Falha técnica separada de bloqueio; sem teste real de provedor/aparelho. |
| Memória | [LearningMemory](../../src/LearningMemory.tsx), [account-memory](../../src/lib/account-memory.ts) | Edição manual dos campos existentes, inclusive vazios, opções bilíngues; sem mudar consentimento ou DB. Nenhuma nova coleta estruturada ativa. |
| Preferências | [preference-catalogue.ts](../../src/lib/preference-catalogue.ts), [Studio](../../src/StudioPersonalisationCatalogue.tsx) | 24 campos candidatos, labels EN-GB/US, ES-ES/MX e PT-BR, dependências e consumidores; Studio > IA e personalização. Sem acesso a registros pessoais de terceiros. |
| Orçamento/cache | [personalisation-planner.ts](../../src/lib/personalisation-planner.ts) | Funções puras de reserva e planejamento incremental, não ledger atômico, geração, persistência ou cota comercial. |
| Economia real no código | [lexo-sync](../../src/lib/lexo-sync.ts), [LearningMemory](../../src/LearningMemory.tsx) | Cumprimentos e estilo de perguntas agora selecionados localmente inclusive proprietário; nenhuma chamada automática a escolha autoral. |
 
## Triagem curricular
Revisão por títulos e fases compartilhadas dos 15 mundos EN; teste automatizado lê as 30 fontes EN/ES e confere âncoras reais em ambos os idiomas. Não é auditoria integral de todas as atividades, de sentidos lexicais ou da adequação de cada variante. Escolha das oportunidades:
| Âncora | Campos | Motivo |
|---|---|---|
| forest.likes | lazer; gênero filme, música, leitura, jogo; esporte, natureza | só após ensinar gostos, não entrevista inicial |
| ocean.media | títulos de filme, livro, jogo, música, artista | respostas livres opcionais úteis para mídia/conversa, não inferir gênero |
| forest.time / forest.weather | período do dia, estação | não inferir rotina/saúde |
| city.menu / city.shopping | fruta, prato, bebida, cor | pedidos e escolhas; sem alergia, dieta ou informação médica |
| desert.transport | transporte preferido | direção, viagem |
| future.intentions | destino desejado | planos, não residência |
| harbour.workstudy | situação estudo/trabalho; área condicional | não perguntar profissão ao aluno que apenas estuda, não pedir empregador/instituição |
| workshop.planning | projeto/objetivo | livre opcional, sem dados financeiros |
Ilha: ainda não há oportunidade de repertório claramente adequada para nova preferência durável além de objetivos e dados que o aluno já forneceu. Não inventar vocabulário de filmes/cores/frutas antes de ensinar. Demais fases não precisam de pergunta; personalizar com fatos anteriores somente quando houver consumidor e repertório. Próxima autoria deve revisar a matriz por atividade/variante e documentar quando/como perguntar, não duplicar dados de onboarding.

## Contrato de persistência e consumo a implementar
Separar fatos pessoais (user_id, field_id, typed_value, source, revision, timestamps, consent, question_state), catálogo público/editorial sem valores pessoais, cache derivado por user_id, field_id, fact_revision, slot_id, slot_version, locale e versão do modelo/template, com RLS, controle de idade, cascata de revogação/edição e reset. Não persistir prompt bruto. Usar opções locais e texto original como dado, não instrução; validar livre e descartar dados sensíveis/identificadores/inferências. Consultar apenas campo relevante; preparar só slots com consumidor/eligibilidade real; prioridade à primeira reutilização útil, agrupar pendências por fato/locale; gerar apenas novos slots ou revisão alterada. Sem saldo automático, adiar/fallback, não prejudicar chat. Não armazenar valor privado em cache público/browser compartilhado. Não ativar migração de tabela existente antes de teste SQL/privacidade/concorrrência e rollback. Campos adicionais ainda candidatos.

Reserva financeira deve ser server-side, atômica, por conta/uso/dia/mês/global, teto de custo conservador incluindo moderação e ASR/TTS, idempotência e liquidação, sem repetição automática de falhas. Planejador atual usa números sintéticos, não preços ou quotas. Medir hits locais, cache, pendências, requests pai/filho, custos por finalidade e dados agregados no Studio; sem textos de alunos. Concorrência documental já em [IDEAS](../management/IDEAS.md); não há dados de uso médio dos concorrentes, testar piloto e medir antes de cotas Free/Pago. 

## Evidências e bloqueios
Commits c72f64f, 246f47c. Foundation 48609146193: 477/480, build e auditoria npm passaram, três falhas de mídia faltante (WebM biblioteca/cinema). Foundation 48610265964: 481/484, build e auditoria passaram, mesmas três falhas, novos testes de catálogo, orçamento/cache, memória e cânone passaram. Auth browser 48609146094 passou. Studio browser e dispositivo/ASR real a conferir; nenhuma chamada externa realizada. Etapa 2 permanece parcial: SQL descartável 48608154067 interrompido por FK de fase boss ausente no fixture, sem execução no banco real. Não promover 0.3 com base nesta frente.
Próxima unidade desta etapa: curar e publicar individualmente campos culturais verificados e completar cânone/gates sem spoilers; armazenamento estruturado e perguntas contextuais versionadas (substituir 2/3/5), slots/cache real, reserva e telemetria transacional, teste autenticado e deploy controlado. Etapa 4 (motor de NPCs) pode avançar em paralelo se Gui pedir explicitamente, sem expor conteúdo cultural não revisado, dados pessoais ou resgates não validados.
Complemento: seletor regional isolado, consultas explícitas e fallback gramatical, teste de não importação de rascunhos/sincronização MD→JSON. Registro verificado vazio por decisão de segurança. Não foi feita pesquisa individual de memes nem implantada a função.
