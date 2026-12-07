# Política de versões — 07/12/2026
Versão oficial informada pelo criador: 0.1.1. Corrigir divergências antigas não constitui nova release.

Adaptação de SemVer (https://semver.org/): X.Y.Z. Antes de 1.0, 0.Y.0 indica marco funcional significativo; 0.Y.Z correções/refinamentos. Não é necessário passar por todos os números. 0.9.0 reservado para candidatura próxima à aprovação comercial, não percentual. 1.0.0: primeiro lançamento comercial estável aprovado. Depois, PATCH correções, MINOR funcionalidades compatíveis, MAJOR mudanças incompatíveis. Sufixos alpha/beta/rc opcionais, aprovados. Builds nativos terão códigos monotônicos independentes.

Em cada entrega relevante sugerir manter ou elevar, número exato, diferenças desde última versão oficial, motivo, riscos, testes e bloqueios. Criador deve aprovar antes de alterar número. Commits não são releases. Não inferir histórico ausente. Não criar tag, release GitHub, deploy manual ou publicação em loja automaticamente.

Após aprovação: atualizar package.json (fonte única de versão app, importada por brand.ts), README e lockfile se existente; registrar docs/releases/<versão>.md com diferenças, data, referência do commit, migrações, testes e limites. Atualizar CHANGELOG, matriz, estado e handoff; conservar histórico. Verificar consistência, CI, compatibilidade e segurança. Registrar publicação somente com evidência. Currículo, API, SW e DB mantêm versões independentes. Consultar COMMERCIAL_READINESS.md antes de propor 1.0.
