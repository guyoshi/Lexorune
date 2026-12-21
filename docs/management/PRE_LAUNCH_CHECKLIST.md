# Checklist pré-lançamento
Status: vigente — itens executados só perto do lançamento e com autorização expressa de Gui (16/12/2026).

Itens que só se fazem perto do lançamento. Nenhum é executado sem autorização expressa do Gui (16/12/2026).

- [ ] **Repositório privado.** Hoje é público (confirmado pela API do GitHub em 09/12). Mudar a visibilidade só com autorização expressa. Ver G03-5 em `MILESTONES.md`.
- [ ] **Limpeza do histórico.** `data/` e `media/users/` estão em 12 commits. Seguir [HISTORY_CLEANUP.md](../technical/HISTORY_CLEANUP.md); reescrever o histórico exige autorização expressa.
- [ ] **Proteção contra senhas vazadas** (leaked-password protection) ativa no Auth do Supabase.
- [ ] **Isolamento, recuperação e exclusão real** de dados do aluno verificados. Ver [SECURITY.md](../technical/SECURITY.md).
- [ ] Fechar G03-5 só depois dos quatro itens acima.

## Critérios de bloqueio de lançamento (21/12/2026, I-109/P03-10)
Se qualquer item falhar, não publica. Criar e rodar a lista é a unidade P03-10; repetir a cada lançamento público e registrar resultado honesto (passou/falhou/não se aplica), data, versão e evidência. Detalhe em [DAVI_SUGGESTIONS_PLAN](DAVI_SUGGESTIONS_PLAN.md).
- [ ] Sem perda de progresso ao fechar, trocar de aparelho ou cair a internet.
- [ ] Sem acesso entre contas/perfis: uma conta não vê nem altera dados de outra.
- [ ] Sem cobrança duplicada nem direito de assinatura errado (até existir cobrança: «não se aplica ainda», sem fingir teste).
- [ ] Nenhuma aula impossível de concluir (trava, botão morto, áudio obrigatório que não toca, microfone exigido sem alternativa silenciosa).
- [ ] Auditoria da base — reenvio após queda de internet, inclusive duplo, não duplica pontos/recibo/progresso/evidência.
- [ ] Auditoria da base — trocar de conta no mesmo aparelho não vaza progresso, frases, memória nem dados.
- [ ] Auditoria da base — sessão vencida pede login de novo sem apagar progresso, resposta nem configuração.

### Resultado P03-10 — 21/12/2026, versão 0.3 em desenvolvimento
| Item | Resultado | Evidência |
|---|---|---|
| Reenvio e reenvio duplo sem duplicar | passou (automático, núcleo do cliente) | `tests/base-audit.test.mjs` teste 1; servidor só estático |
| Troca de conta sem vazar | passou (automático) | testes 2 e 2b |
| Sessão vencida sem perder | passou (automático) | teste 3 |
| Perda de progresso (fechar/trocar aparelho/cair rede) | parcial: cliente testado; aparelho real pendente | roteiro abaixo |
| Acesso entre contas no servidor (RLS) | não verificado contra o banco | Gui roda |
| Cobrança duplicada | não se aplica ainda | sem cobrança |
| Aula impossível de concluir | não verificado | pendente |

**Roteiro manual no aparelho (Gui):** (1) responda uma atividade, ative modo avião antes de concluir, reabra online: o progresso deve aparecer uma vez; (2) saia da conta A, entre na B no mesmo aparelho: nada de A aparece; volte à A: tudo igual; (3) apague o token de sessão (ou espere vencer), responda, entre de novo: a resposta e as configurações continuam.
