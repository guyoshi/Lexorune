# Vistas de currículo por língua e por mundo

Status: especificação de consulta (planejamento e inventário), não prova de aulas publicadas nem autoridade de desbloqueio. Reúne o conteúdo dos quatro apontadores anteriores (`PHASE_CONTENT_EN/ES.md`, `CURRICULUM_EN_PREA1_B2.md`, `CURRICULUM_ES_PREA1_B2.md`), que repetiam o mesmo texto; Git preserva as versões antigas.

- **Plano (`plan`)**: objetivos, gramática, tarefas, modalidades e âncoras lexicais por fase.
- **Inventário (`ledger`)**: primeiras alocações lexicais, retomadas, focos fonológicos e transferência. Formas escritas incluem flexões, chunks e variantes: não são contagens de lemas, famílias ou conhecimento demonstrado.

A fonte editorial é o [catálogo de mundos](../../curriculum/worlds/catalog.json) e o arquivo `curriculum/worlds/<NN-slug>/<idioma>.json`; as [descobertas opcionais](../../curriculum/planning/expression-extras-prea1-b2.json) têm fonte própria. Nenhum destes arquivos autoriza liberar aulas ou certificar aprendizagem.

## Consultar o mundo em trabalho

| Língua | Vista | Comando |
|---|---|---|
| Inglês (en-GB/en-US) | inventário | `node scripts/curriculum-view.mjs en ledger island` |
| Inglês (en-GB/en-US) | plano | `node scripts/curriculum-view.mjs en plan island` |
| Espanhol (es-ES/es-MX) | inventário | `node scripts/curriculum-view.mjs es ledger island` |
| Espanhol (es-ES/es-MX) | plano | `node scripts/curriculum-view.mjs es plan island` |

Substituir `island` pelo ID do mundo (por exemplo, `village`, `forest`, `city`, `desert`). Usar `all` somente para auditoria integral. A consulta é somente leitura; não cria arquivos nem altera dados. Sem terminal, abrir diretamente o JSON do mundo/idioma.

## Editar

Modificar a fonte única pertinente: `shared` para campos comuns, `plan` e `ledger` para dados exclusivos. Reconciliar os catálogos transversais afetados e executar os testes. Não copiar a saída gerada de volta para o repositório nem duplicar Markdown por língua.

Ver [plano mestre](MASTER_CURRICULUM.md), [inventário e critérios](PHASE_CONTENT_LEDGER.md), [contrato de autoria](LESSON_AUTHORING_CONTRACT.md) e [arquitetura de conteúdo](../standards/CONTENT_ARCHITECTURE.md).
