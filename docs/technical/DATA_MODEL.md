# Modelo de dados e autoridade
Status: mapa técnico; fonte exata é supabase/migrations, funções e testes SQL no HEAD. Não duplicar DDL neste documento nem reaplicar migração já executada. Consultar banco real antes de afirmar implantação.
| Domínio | Contrato |
|---|---|
| Conta e aventuras | profiles por auth.uid(); aventuras independentes por alvo, variante e versão; locale global de interface/explicações; instruction_locale legado para compatibilidade, não preferência independente |
| Currículo e progressão | mundos/fases/rotas por locale e versão; chaves privadas de atividades; recibos e gates no servidor; mundo desativado não aparece em rotas released; não usar enabled legado de fase como única autoridade |
| Checkpoint | rascunho cliente limitado, revisão otimista; não concede domínio ou desbloqueio |
| Pack e intercâmbio | solicitações escopadas, revisão/identidade verificadas, packs padrão e IA pelo mesmo validador; relatórios externos auxiliares |
| Revisão | cartões FSRS por aventura/item/modalidade, tentativas, grafia curada, deduplicação; separar agendamento, evidência de retenção e domínio |
| Jornada | sincronização privada e tempo ativo, deduplicação entre dispositivos; Diário usa daily_journey_sync e learner_room_journal, união por intervalos de 5 s; avatar em profiles com whitelist, RLS e cache local; migração 20261215135032, regressão SQL em rollback aprovada; cápsulas de voz permanecem no dispositivo, nenhum upload; não assumir teste físico concluído |
| Memória | pessoal global por conta, pedagógica por aventura, consentimento e revogação, sem exportação automática; [consentimento](../game/WORLD_ARRIVAL_AND_MEMORY_CONSENT.md) |
| Studio e IA | autorização UUID no servidor, tabelas privadas, métricas agregadas e quotas/ledger atômicos; não guardar áudio privado ou segredos |
| Áudio | catálogo/licença e orçamento server-side, nenhuma geração automática paga |
Regras transversais: RLS por proprietário, FK e grants mínimos, compatibilidade de IDs/recibos e migrações aplicadas imutáveis. Reset não equivale a exclusão de conta; verificar retenção e direitos. Alterações exigem migração nova, testes de isolamento/concorrência/rollback e validação de regressão. Ver [segurança](SECURITY.md) e [testes](TESTING.md).
