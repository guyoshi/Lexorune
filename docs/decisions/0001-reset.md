# ADR-0001 — reconstrução do protótipo
Status: aprovada na fundação documental (05/12/2026) — decisão de origem, reuso seletivo e privacidade; ver [arquitetura](../technical/ARCHITECTURE.md).
Decisão: preservar commit 29d2ceb706bb1904780ded769393fba7c323bef0 em branch de arquivo e retirar o aplicativo local antigo da árvore ativa, substituindo por fundação documental. Não apagar histórico nem dados externos. Reuso seletivo posterior de componentes puros e conceitos mediante auditoria/testes. Motivo: aplicativo novo estático/PWA, não servidor local dependente de modelos pesados. Risco: backup público mantém arquivos pessoais históricos; ver SECURITY. Estado: decisão de implementação da limpeza; arquitetura e reuso ainda pendentes.

