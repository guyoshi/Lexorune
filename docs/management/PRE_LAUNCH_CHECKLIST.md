# Checklist pré-lançamento
Status: vigente — itens executados só perto do lançamento e com autorização expressa de Gui (16/12/2026).

Itens que só se fazem perto do lançamento. Nenhum é executado sem autorização expressa do Gui (16/12/2026).

- [ ] **Repositório privado.** Hoje é público (confirmado pela API do GitHub em 09/12). Mudar a visibilidade só com autorização expressa. Ver G03-5 em `MILESTONES.md`.
- [ ] **Limpeza do histórico.** `data/` e `media/users/` estão em 12 commits. Seguir [HISTORY_CLEANUP.md](../technical/HISTORY_CLEANUP.md); reescrever o histórico exige autorização expressa.
- [ ] **Proteção contra senhas vazadas** (leaked-password protection) ativa no Auth do Supabase.
- [ ] **Isolamento, recuperação e exclusão real** de dados do aluno verificados. Ver [SECURITY.md](../technical/SECURITY.md).
- [ ] Fechar G03-5 só depois dos quatro itens acima.
