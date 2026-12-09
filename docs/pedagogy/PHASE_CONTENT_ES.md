# Espanhol: conteúdo por fase (Pre-A1–B2)

Inventário de primeiras alocações lexicais, retomadas, focos fonológicos e transferência. Formas escritas não equivalem a lemas, famílias ou conhecimento demonstrado. A fonte editorial é [es-phase-content-ledger.json](../../curriculum/planning/es-phase-content-ledger.json); as [descobertas opcionais](../../curriculum/planning/expression-extras-prea1-b2.json) têm fonte própria. Nenhum destes arquivos autoriza liberar aulas ou certificar aprendizagem.

## Consultar o mundo em trabalho
No repositório, executar:
```sh
node scripts/curriculum-view.mjs es ledger island
```
Substituir `island` pelo ID do mundo (por exemplo, `village`, `forest`, `city`, `desert`). Usar `all` somente para auditoria integral. A consulta é somente leitura; não cria arquivos nem altera dados. Sem terminal, abrir a seção correspondente do JSON.
Para editar, modificar somente a fonte JSON pertinente, reconciliar plano/inventário se os campos comuns mudarem e executar os testes. Não copiar a saída gerada de volta para o repositório.
Ver [plano mestre](MASTER_CURRICULUM.md), [inventário e critérios](PHASE_CONTENT_LEDGER.md), [contrato](LESSON_AUTHORING_CONTRACT.md) e [arquitetura de conteúdo](../standards/CONTENT_ARCHITECTURE.md).
