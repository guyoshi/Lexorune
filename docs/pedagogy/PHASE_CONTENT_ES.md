# Espanhol: conteúdo por fase (Pre-A1–B2)

Inventário de primeiras alocações lexicais, retomadas, focos fonológicos e transferência. Formas escritas não equivalem a lemas, famílias ou conhecimento demonstrado. A fonte editorial é [catálogo de mundos](../../curriculum/worlds/catalog.json) e o arquivo worlds/<NN-slug>/<idioma>.json; as [descobertas opcionais](../../curriculum/planning/expression-extras-prea1-b2.json) têm fonte própria. Nenhum destes arquivos autoriza liberar aulas ou certificar aprendizagem.

## Consultar o mundo em trabalho
No repositório, executar:
```sh
node scripts/curriculum-view.mjs es ledger island
```
Substituir `island` pelo ID do mundo (por exemplo, `village`, `forest`, `city`, `desert`). Usar `all` somente para auditoria integral. A consulta é somente leitura; não cria arquivos nem altera dados. Sem terminal, abrir diretamente o JSON do mundo/idioma.
Para editar, modificar a fonte única pertinente: `shared` para campos comuns, `plan` e `ledger` para dados exclusivos. Reconciliar catálogos transversais afetados e executar os testes. Não copiar a saída gerada de volta para o repositório.
Ver [plano mestre](MASTER_CURRICULUM.md), [inventário e critérios](PHASE_CONTENT_LEDGER.md), [contrato](LESSON_AUTHORING_CONTRACT.md) e [arquitetura de conteúdo](../standards/CONTENT_ARCHITECTURE.md).
