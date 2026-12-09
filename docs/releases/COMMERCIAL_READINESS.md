# Prontidão comercial — critérios vigentes
Status: checklist, não auditoria concluída. A versão oficial é a de package.json e avança conforme [política](VERSION_POLICY.md) e [marcos](../management/MILESTONES.md). Estado real em [CURRENT_STATE](../04_CURRENT_STATE.md). Não repetir status de versões antigas.
| Área | Evidência exigida antes de oferecer comercialmente |
|---|---|
| Curso | Escopo anunciado integralmente autorado, revisado e validado por língua/variante; transferência e retenção humana; não prometer B2 incompleto ou certificação |
| Experiência | E2E autenticado, mobile/desktop, acessibilidade, instalação PWA, atualização, tema, mic e áudio, recuperação após falha |
| Dados | RLS, privacidade/RGPD, idade, segurança, exportação/exclusão, isolamento, sincronização real e backup |
| IA | Personalização automática por padrão, fallback sem IA, consentimento, inventário completo, custo medido/projetado, limites Free/Pago aprovados e qualidade; não vender piloto/admin-only como produto |
| Áudio e mídia | Direitos/licenças, vozes regionais, atribuição, fallback, custo e acessibilidade |
| Distribuição | Web estável; apps nativos somente se aprovados e testados; requisitos de lojas revalidados |
| Operação | Marca/domínio, termos, suporte, monitoramento, custos e distribuição; autorizações específicas de operação e publicação |
G09/G10 são critérios cumulativos, não calendário. Não ativar pagamentos ou lançar comercialmente só porque código/CI está pronto.

## Gate obrigatório pré-1.0 — inventário e decisão comercial de IA (G09-3/G10-2)
**Bloqueante, não cumprido.** Decisão expressa de Gui em 09/12/2026. Não avançar para 1.0 nem definir/ativar oferta de preço sem apresentar ao criador inventário verificável e decisão explícita sobre preço, custos e cotas para plano gratuito e pago. Desenvolvimento owner-only sem cotas internas de volume não se transfere aos alunos.
| Superfície | Motor/uso atual | Medição/gap a fechar |
|---|---|---|
| Preparação de mundos | Groq owner-only, validação de slots, fallback local automático | prepare_world: tokens, reserva, latência, falha; validar chamada real e custo por mundo |
| Conversa livre estilo mensagens | Groq Studio, textos fictícios, última troca | chat: tokens/latência/falhas; contexto pedagógico e acesso aluno ainda não |
| Dúvida, vida real, criação de frases | Groq Studio sintético | question/real_life/create; integrar contextos de aulas sem alterar evidência/gates |
| Sessão de conversação e relatório | FLP manual, GitHub/Drive opcionais | migração para nativo e validação de observações, custo e fallback |
| Falas Lexo / contextos / exercícios | seleção owner-only de falas diárias e perguntas naturais autorais, fallback local; restante pools/importação manual | daily_greeting/memory_question, tokens, cache e variante; demais contextos/exercícios pendentes, conteúdo arbitrário não validado |
| Memória e pontes de idiomas | memória global consentida e notas locais | extração/uso nativo de fatos permitidos, privacidade, minimização, tokens; não presumir extração ativa |
| Áudio oficial curso/livros | Fish course-audio, cache locale/texto, ledger administrativo | bytes por modelo, preço e fatura, reuse/miss e integridade; nenhuma regeneração por troca de modelo |
| Voz dinâmica Lexo e narração personalizada | botão Ouvir no chat sintético owner-only, Fish free sob demanda condicionado a secrets; narração dinâmica pendente | ledger privado, bytes/modelo/custo/cache; comprovar voz licenciada, chamada real, retenção/expurgo e decisão comercial antes de produção |
| Fala livre e reconhecimento | gravação local, reconhecimento de browser quando autorizado; ASR pago não integrado | Groq Whisper/Fish ASR por segundos faturáveis, consentimento e limites; não confundir transcrição com pronúncia |
| Avaliação pedagógica | motor e gabaritos locais | nenhuma IA deve conceder domínio por si; qualquer extensão precisa de validação independente |
| Jogos, biblioteca, cinema e outros futuros | não inferir usos; catálogos/contratos próprios | registrar cada chamada antes de ativar, custos de voz e interação, alternativa local |
Inventário deve ser atualizado a cada novo ponto de IA (incl. ferramentas administrativas, cache, falhas, retries e chamadas bloqueadas). Por finalidade e fornecedor/modelo: chamadas reais, tokens entrada/saída/raciocínio faturável, bytes UTF-8 TTS, segundos ASR faturáveis, cache hit/miss, consumo reservado/desconhecido, latência, tarifa com data/moeda/unidade, custo estimado e conciliação de faturas. Não salvar prompts privados para medir. Métricas agregadas e exportáveis no Studio, custo por aluno ativo/aula/mundo/dia/mês, p50/p95/picos e projeções de DAU/MAU, cenários Free/Pago e abuso, custo total com infraestrutura, margem e limites financeiros atômicos por aluno/finalidade/global, alertas, kill switch, falhas sem bloqueio do currículo. Não liberar menores/produção sem revisão de privacidade, licenças, qualidade, autorização e isolamento. **O relatório comercial deve ser aprovado antes da versão 1.0.**

09/12/2026 — WhatsLexo acrescentado ao inventário: consultas chat contextual no ledger Groq (a distinção Studio/WhatsLexo e contagem de bloqueios sem tokens devem ser acrescentadas antes de precificar); memória inicial na mesma chamada sem consulta adicional, filtros de alta confiança locais, custo de ASR/TTS real ainda não habilitado. Medir respostas bloqueadas, falsos positivos, privacidade, segurança contra prompt injection, relevância pedagógica, contextos e latência. Aprovação comercial continua bloqueante.

09/12/2026 — Inventário atualizado: WhatsLexo/tutor contextual chama Safeguard para entrada e saída; medir cada consulta, tokens, bloqueios, falhas, latência e impacto do preview/3 RPM Free. Dúvidas lesson_help, aplicação oral oral_feedback e Crie frases phrase_feedback têm finalidades próprias; feedback não equivale a domínio. Transcription via Whisper, duração medida e mínimo faturável 10 s, custo ASR separado no Studio, sem gravações persistidas. Memória nas quatro categorias e detalhe, extração na mesma chamada, contexto seletivo. Voz real Fish permanece gated, custo/reutilização/expurgo a validar. Integrações legadas ocultadas do percurso normal, não apagadas. Gate comercial pré-1.0 permanece não cumprido; projeções devem incluir moderação e ASR, separar chamadas bloqueadas e custos de cada serviço, testes reais e decisão Free/Pago.
