# Nivelamento sem lacunas — proposta futura (08/12/2026)

> **Status e autoridade (09/12/2026):** Proposta futura, não autorização de implementação do teste ou de saltos. A coleção e a entrada de configurações têm base implementada conforme [contrato](LESSON_AUTHORING_CONTRACT.md); nivelamento completo continua pendente. Não confundir diagnóstico por fase com nivelamento global. [Versão anterior integral](https://github.com/guyoshi/Lexorune/blob/591c463ac464b5f9806f0a8dcd80caad12e2cc8d/docs/pedagogy/PLACEMENT_WITHOUT_GAPS.md).


**Estado: requisito de planejamento registrado a pedido do criador. Não implementado.** Não iniciar código, migração, desbloqueio ou mudança de currículo a partir deste documento. Quando Gui pedir para construir o nivelamento, ler este documento antes de propor a solução; apresentar opções, custos pedagógicos, experiência do aluno e critérios de validação antes de implementar. Não confundir com revisão geral ou diagnóstico adaptativo dentro de uma fase já existente.

## Problema a resolver
Um aluno pode demonstrar competência suficiente para começar mais adiante, mas desconhecer palavras, frases, sentidos, estruturas e usos ensinados nas fases/mundos que pulou. Um resultado global ou amostral não prova conhecimento de todos os itens anteriores. Assumir esse conhecimento cria lacunas que prejudicam aulas cumulativas, combinações, vocabulário e revisão. Não forçar o aluno a refazer mundos inteiros apenas por pequenas lacunas; não marcar conteúdo pulado como aprendido, aprovado, retido ou revisado sem evidência adequada.

## Referência do criador (relato de Tainara sobre EVA, não verificado independentemente)
Após pular um mundo por nivelamento, há um controle no canto superior direito que permite consultar suas frases. A pessoa pode voltar e identificar frases que desconhece. Avaliar uma biblioteca semelhante por mundo (inclusive pulados), com possibilidade de selecionar frases desconhecidas para aprender/praticar e eventualmente adicionar à revisão. A localização, UX e mecânica são propostas em aberto; não copiar conteúdo/arte de outro produto.

## Questões obrigatórias para a futura proposta (não decisões de implementação)
- Como escolher um ponto de entrada por habilidade, língua/variante e evidência, sem inferir conhecimento individual de uma nota global? Considerar sondagem adaptativa de itens essenciais e amostragem de itens anteriores, sem transformar nivelamento em prova interminável.
- Como distinguir item demonstrado, não avaliado, desconhecido/precisa aprender, e retenção confirmada? Preservar estados distintos por sentido/modalidade; não inventar recibos, aprovações, retenções ou histórico de FSRS. Acesso por nivelamento não é domínio.
- Como oferecer um catálogo de todo o conteúdo de mundos pulados, com frases, significado, áudio quando disponível e indicação honesta do que foi ou não demonstrado? Permitir voltar, consultar e selecionar o que falta, sem poluir a aventura principal.
- Como recuperar lacunas identificadas pelo aluno ou pelo motor, inclusive automaticamente quando forem pré-requisitos de uma aula posterior? Avaliar ensino curto antes de recuperação/revisão, inserção gradual e opção manual de incluir na fila; nunca agendar conteúdo desconhecido como se já tivesse sido aprendido. Integrar com mochila, catálogo, histórico e revisão unificada somente depois de decidir evidências e limites.
- Como preservar pré-requisitos, gates de pack, versões/variantes, progresso e validações do servidor, sem falsificar aprovação de fases puladas? Definir regra explícita para acesso alternativo e dependências, sem desbloqueio indiscriminado.
- Como tratar aluno muito forte em uma modalidade e fraco em outra, autoclassificação incorreta, mudança de nível e retorno aos mundos pulados, sem penalizar ou exigir conteúdo redundante?

## Critérios mínimos para avaliar a futura solução
Testar perfis com lacunas no começo do curso, conhecimentos irregulares e alta competência; verificar acesso a frases de mundos pulados, aprendizado de um item desconhecido antes de revisão, detecção de pré-requisito ausente antes de avaliação cumulativa, ausência de falsos recibos e retenção, preservação de dados e sincronização. Definir experiência mobile simples e acessível. Não prometer nível CEFR por um teste amostral nem substituir validação humana.

Consultar [LEVEL_READINESS.md](LEVEL_READINESS.md), [REVIEW_ENGINE.md](REVIEW_ENGINE.md), [LESSON_QUALITY.md](LESSON_QUALITY.md), inventário curricular e contrato de progressão vigente. A solução final fica deliberadamente em aberto até o pedido explícito de nivelamento.


08/12/2026 — Criador autorizou a base: catálogo por mundo, consulta de conhecimentos e aprendizagem seletiva. Não enviar todo conteúdo pulado para revisão; erro em conteúdo já aprendido usa reforço normal, lacuna inédita recebe ensino antes de agendar; reconhecimento real habilita revisão independente. Primeira base implementada na Ilha, sem abrir mundos, sem novo gate, sem evidência fictícia. Teste de nivelamento, acesso alternativo e detecção automática de pré-requisito em mundos posteriores continuam pendentes. [Implementação](WORLD_KNOWLEDGE_AND_LEXO.md).


