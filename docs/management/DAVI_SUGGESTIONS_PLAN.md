# Sugestões do Davi — plano por versão
Status: vigente — planejamento aprovado pelo Gui em 21/12/2026; nenhuma unidade abaixo está implementada por este registro. Origem: três documentos do Davi de 20/12/2026 (técnico adulto, produto e lançamento), analisados contra a [Constituição](../01_PROJECT_CHARTER.md) e decididos item a item pelo Gui em 21/12/2026. Estado de cada ideia em [IDEAS](IDEAS.md) (I-105–I-120); destino temporal primário e fila em [MILESTONES](MILESTONES.md). Este documento é a residência única do detalhe executável; os demais arquivos só apontam para cá.

Regras de todas as unidades: ler [AGENTS](../../AGENTS.md), Constituição e [roteador](../00_START_HERE.md) antes de executar; motor único de exercícios/templates/ícones, sem emoji como UI, mínimo de texto e uma ação principal por tela; não avaliar antes de ensinar; progresso só por evidência; preservar IDs, recibos, gates de servidor e histórico; coletar o mínimo de dados, sem dado de menor em ferramenta de anúncio e sem segredo no cliente. A próxima unidade global continua **P03-01**; as unidades P03-06 em diante são refinamento 0.3.x e não deslocam P03-01 nem apagam gates. Estado honesto sempre: planejado ≠ implementado ≠ testado ≠ publicado. Entrega visível ao aluno atualiza o checklist do Studio (`src/lib/studio.ts`).

## Agora — refinamento 0.3.x

### P03-06 · Instrumentação mínima (I-105)
- **Objetivo/gatilho:** medir a porta de entrada antes de abri-la; executar antes de P03-07.
- **Tarefas:** auditar telemetria existente (cliente, Studio, servidor) e reaproveitar; eventos mínimos `demo_started`, `first_answer` (com tempo desde a abertura), `mission_completed`, `account_created`, `review_completed` e retorno de coorte; contrato por evento com campos permitidos (origem/campanha, versão, idioma/variante, tempo) e proibidos (nome, e-mail, texto livre, voz, qualquer dado de menor); identificador pseudônimo sem cruzar com anúncio; leitura simples do funil abertura → primeira resposta → missão concluída → conta criada → retorno (Studio ou exportável, sem ferramenta paga nova); documento curto de privacidade dos eventos (finalidade, retenção, exclusão; LGPD/RGPD, mínimo necessário).
- **Aceite/evidência:** visita de teste gera os eventos na ordem certa, sem dado pessoal, e o funil é legível por pessoa não técnica; testes e registro da auditoria prévia.
- **Fora de escopo:** vigilância ampla, ferramenta paga nova, dado de menor em anúncio.

### P03-07 · Demonstração sem cartão (I-106)
- **Objetivo/gatilho:** missão completa sem conta e sem cartão; depende de P03-06.
- **Tarefas:** usar aula já existente e validada (Cumprimentos ou fase inicial da Ilha), sem currículo novo; mesmo motor/template/modelos/áudio/feedback das aulas normais, sem gravar evidência oficial nem progresso permanente; entrada direta por link, rápida no celular, uma ação por tela, áudio só por ação explícita; fim com resultado concreto e convite único para criar conta e guardar progresso/revisão, sem oferta de assinatura; progresso da demo pode virar ponto de partida ao criar conta, nunca evidência de domínio; eventos de P03-06 ligados, incluindo tempo até a primeira resposta; testar mobile/desktop, teclado, leitor de tela básico, modo silencioso, queda de internet sem duplicar/travar e retorno pelo link.
- **Aceite/evidência:** pessoa nova sem conta termina em poucos minutos, entende o que aprendeu e o próximo passo; funil registra a visita inteira; testes completos, build e verificação em navegador.
- **Fora de escopo:** experiência adulta paralela, preço/trial/cobrança, currículo de Londres.

### P03-08 · Verificar objetivo da Aventura e biblioteca/mochila (I-107)
- **Objetivo/gatilho:** responder com evidência se o que já existe basta, antes de criar tela nova; pode correr em paralelo a P03-07, começando só com leitura/teste.
- **Verificar (Aventura):** ação principal clara ao abrir; prioridade continuar onde parou → revisão vencida → conteúdo novo (a revisão de 24h em destaque com «Continuar aventura» secundário cobre a regra inteira ou só parte?); lista equivalente ao mapa; quantos toques até estudar e onde a pessoa pode ficar perdida.
- **Verificar (biblioteca):** o que mochila e ícone de biblioteca no mapa já abrem; ouvir de novo, buscar palavra e salvar favorita; estado vazio ensina a guardar a primeira frase; símbolo Premium oculto para quem não assinou; biblioteca única entre mundos/idiomas ou cópias.
- **Aceite/evidência:** relatório curto «suficiente / falta X» por item, com evidência de tela e código; só então proposta mínima para a lacuna real, reaproveitando o existente. Não criar aba «Hoje» nem biblioteca nova nesta unidade.

### P03-09 · Revisão de transferência em 48h (I-108)
- **Objetivo/gatilho:** provar aprendizagem com tarefa parecida mas diferente dois dias depois; depois da auditoria da revisão atual (e da leitura de P03-08 se ela tocar revisão).
- **Regras do Gui:** usar voz diferente entre as já programadas no sistema; misturar termos da aula com termos antigos **somente se já estiverem no vocabulário ensinado daquela pessoa/aventura/idioma**; nunca cobrar palavra não aprendida.
- **Tarefas:** auditar prazos/escolha de itens/registro de primeira resposta e ajuda na revisão atual; tarefa por habilidade com cenário ou direção diferente e voz diferente; registrar separadamente acerto independente na primeira tentativa, acerto com ajuda e erro com explicação/retomada curta (ajuda não vira evidência de domínio); alimentar o Passaporte com amostra e proporção honestas, mantendo o aviso de que não é certificação nem fluência; modo silencioso adia fala sem erro/recibo falso, evidência oral só com fala real; testar repertórios diferentes e variantes ativas.
- **Aceite/evidência:** habilidade aprendida gera em 48h tarefa nova e justa; Passaporte mostra evidência com amostra; nenhum termo fora do vocabulário é cobrado; testes de regressão.

### P03-10 · Critérios de bloqueio e auditoria da base (I-109)
- **Objetivo/gatilho:** lista curta do «se isto falhar, não publica», criada agora e executada antes de qualquer lançamento público (e repetida a cada lançamento).
- **Bloqueia se houver:** perda de progresso; acesso entre contas/perfis; cobrança duplicada ou direito de assinatura errado (até existir cobrança, marcar «não se aplica ainda», sem fingir teste); aula impossível de concluir (trava, botão morto, áudio obrigatório que não toca, microfone exigido sem alternativa silenciosa). Residência do checklist: [PRE_LAUNCH_CHECKLIST](PRE_LAUNCH_CHECKLIST.md).
- **Auditoria da base — três testes (decisão do Gui, sem API nova):** (1) internet cai no meio e reenvia a mesma resposta, inclusive reenvio duplo de propósito, sem duplicar pontos/recibo/progresso/evidência; (2) trocar de conta no mesmo aparelho não vaza progresso, frases, memória nem dados, e voltar à conta anterior encontra tudo como estava; (3) sessão vencida no meio do uso pede login de novo com mensagem clara e não apaga progresso, resposta nem configuração.
- **Tarefas:** automatizar os três testes quando der e deixar roteiro manual de aparelho para o resto, com evidência (versão, aparelho, passos, resultado); rodar a lista sobre o estado atual e registrar resultado honesto por item (passou/falhou/não se aplica) com data e versão; falha se corrige na base atual com teste de regressão.
- **Aceite/evidência:** os três testes passam com evidência registrada; se passar, a base está boa e API nova não se reabre sem prova de limite estrutural e decisão explícita do Gui.

### P03-11 · Validação da porta de entrada com pessoas reais (I-110)
- **Gatilho explícito:** demonstração de P03-07 publicada e instrumentada por P03-06. Executar logo em seguida, ainda no ciclo 0.3.x/entrada da 0.4; não esperar a validação curricular integral da 0.8 (G08-2), da qual esta unidade é distinta.
- **Tarefas:** observar 5 adultos iniciantes (viagem prevista ou vontade de viajar) fazendo a demo sem explicar o caminho, com gravação só se autorizada; anotar onde trava/desiste, tempo até primeira resposta e até terminar; perguntar o que entendeu que aprendeu, quanto valeria por mês, o que faria cancelar e se voltaria amanhã; entrevistar 5 pais/mães sobre o que já compraram para os filhos e por que cancelaram, só conversa com adultos e **nenhum dado de menor**; cruzar observação com o funil e registrar decisão datada (seguir, ajustar a porta ou repensar a promessa).
- **Aceite/evidência:** relatório curto com observações, números do funil e decisão registrada no planejamento. Não recrutar nem contatar ninguém sem aprovação do Gui; opinião sem observação não é validação; nenhum investimento maior (pele adulta, preço, cobrança) antes desta evidência.

## 0.8 — validação integral e preparação

### P08-01 · Preparação Google Play (I-111)
- **Gatilho:** entrada na 0.8, junto da validação integral; antecipação só com decisão explícita do Gui.
- **Tarefas:** confirmar tipo de conta (pessoal/organização) e requisitos atuais na documentação oficial da loja na data da execução, registrando fonte e data; preparar pacote assinado, ficha em português, capturas reais, classificação etária, público-alvo, segurança de dados, política de privacidade, exclusão de conta e acesso de teste para revisão; anotar taxa única de cadastro de US$ 25 **sem pagar nada** sem aprovação expressa; iOS fora até demanda registrada e margem que cubra US$ 99/ano e manutenção, web atende iPhone enquanto isso.
- **Aceite/evidência:** checklist de loja completo e datado, sem pagamento, convite ou publicação.

### P08-02/P09-01 · Custos totais, gargalos de API e decisão de preço (I-113)
- **Gatilho:** trabalho começa na 0.8 e fecha na 0.9/RC, ligado ao [gate comercial obrigatório](../releases/COMMERCIAL_READINESS.md) (G09-3/G10-2) e à unidade P09. Hipóteses anotadas em [PRICING](../business/PRICING.md): R$ 29,90/mês individual e R$ 49,90/mês família são **hipótese interessante registrada, não preço aprovado**; família é só referência futura porque o modo família está fora (I-117).
- **Verificação de custos:** inventário de todos os usos de IA e serviços pagos/com limite (Fish/TTS, transcrição/ASR, personalização, chat do Lexo, Supabase, hospedagem, e-mail, lojas, APIs externas) com unidade de cobrança, preço atual com fonte/data, limite do plano e comportamento ao estourar; custo por aluno ativo/mês em uso leve, típico e pesado, separando fixo de variável; margem da hipótese de R$ 29,90 com deduções de loja/checkout, impostos, reembolsos, suporte e tecnologia, **pior caso primeiro** (alunos para empatar; custo de IA dobrando); limites Free/Pago desenhados do custo medido.
- **Verificação de gargalos:** por API/serviço, limites de chamadas/concorrência, latência e comportamento em falha; qual gargalo aparece primeiro com 50, 500 e 5.000 alunos ativos; caminhos críticos sob carga simulada ou limites reduzidos (demo, voz, geração de áudio, sincronização) com fallback local sem bloquear o currículo; alertas de custo/limite e teto de gasto mensal autorizado pelo Gui.
- **Aceite/evidência:** tabela que responde «cada aluno custa entre X e Y/mês, o primeiro gargalo é Z, a R$ 29,90 a margem no pior caso é W», com recomendação manter/ajustar/adiar. Decisão de preço, trial e cobrança só depois disso, antes da 1.0 e com aprovação do Gui; não contratar plano pago nem ativar cobrança nesta unidade.

## 0.9 — RC e teste fechado

### P09-02 · Teste fechado Google Play (I-112)
- **Gatilho:** 0.9/RC, com demo estável, validação inicial lida e critérios de bloqueio de P03-10 verdes; antecipação só com decisão explícita do Gui.
- **Tarefas:** confirmar na fonte oficial a regra vigente na data (regra conhecida: conta pessoal criada após 13/11/2023 exige ao menos 12 testadores inscritos continuamente por 14 dias antes de pedir produção; cumprir não garante aprovação); recrutar cerca de 20 testadores para margem, com instruções simples e canal de retorno, só com aprovação do Gui para convidar; registrar feedback, corrigir o essencial e repetir P03-10 antes de pedir produção; nenhuma compra dentro do app nesta etapa.
- **Aceite/evidência:** teste fechado cumprido com margem, feedback e gate de bloqueio registrados. Produção na Play só na 1.0 (P10), com G10 e autorização expressa de operação/publicação.

## 1.0 — lançamento

- Produção Google Play e lançamento estável somente com gates G10 comprovados, critérios de bloqueio de P03-10 verdes, decisão comercial de P08-02/P09-01 aprovada pelo Gui e autorizações expressas de operação/publicação. Versão, publicação web, loja e lançamento comercial são fatos separados ([política de versões](../releases/VERSION_POLICY.md)).

## Pós-1.0 — crescimento

### Conteúdo orgânico enxuto no Instagram (I-114)
- **Gatilho:** depois do lançamento estável (1.1 ou equivalente pós-1.0), com demo no ar e medindo; o Gui produz no Muse.
- **Tarefas:** até 3 exercícios corretos por semana, inglês revisado, áudio próprio/licenciado com legenda; estrutura pergunta em 3s → pausa para decidir → resposta com explicação curta → convite único para a missão grátis; código e link próprio por peça medindo visualizações → demos iniciadas → missões concluídas (vídeo sem missão concluída não vira anúncio); revisão semanal mudando uma variável por vez.
- **Aceite/evidência:** cada peça publicada tem código, link medido e resultado registrado. Publicação e respostas só com aprovação do Gui; nunca usar perfil/imagem de criança para indicação.

### Estudo de automação de conteúdo e agentes (I-115)
- **Gatilho:** pós-lançamento, perto da data, para o Gui estudar e considerar então. Nenhuma ferramenta nova agora.
- **Estudar:** o que automatizar (importar relatórios, rascunhos, pauta), custo real por ferramenta, risco de publicação duplicada/gasto sem aprovação/exposição de credencial e o que continua manual. Publicação, campanha e orçamento continuam com aprovação do Gui qualquer que seja a decisão.

## Decisões de não fazer (21/12/2026)
- **Experiência adulta paralela completa — fora (I-116).** Bifurcaria navegação, telas e currículo e manteria dois produtos antes de fechar P03-01 e provar demanda; violaria o motor único se virasse sistema paralelo. Reconsiderar só com validação de P03-11 mostrando rejeição real da apresentação atual, como «pele» sobre o mesmo motor e com decisão explícita/ADR.
- **Modo família/criança 7–12 — fora (I-117).** LGPD (dado de menor, consentimento de responsável), ECA Digital, RGPD e políticas de famílias da Play exigiriam decisão explícita do Gui, emenda à decisão fundadora de não assumir menores como público do piloto e apoio jurídico especializado antes de qualquer perfil infantil. Entrevistar pais (P03-11) não autoriza construir o modo.
- **API nova — fora (I-118).** A base atual se audita com os três testes de P03-10; reescrever só se falha provar limite estrutural, com decisão explícita do Gui.
- **Adiar/remover a voz — rejeitado (I-119).** Fala e escuta desde o início são regra fundadora; voz fica opcional, com modo silencioso e fala adiada sem erro/recibo falso. Reconsiderar só se os dados da demo mostrarem o microfone como principal causa de abandono.
- **Congelar/apagar o espanhol ou travar só em «Viajar»/inglês — rejeitado (I-120).** Espanhol é importante para o Gui, fica como está no produto e no uso diário dele; foco de campanha não é demolição de curso existente. ES-MX segue a decisão própria já registrada (I-084), sem confundir com ES-ES ativo.
