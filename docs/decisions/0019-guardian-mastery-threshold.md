# ADR-0019 — Critério de resgate do Guardião
Status: aprovada pelo criador (15/12/2026) — escuta/leitura/escrita 100% e fala 4 de 5, já implantado no servidor (confirmação de Gui em [marcos](../management/MILESTONES.md)); pendente refazer só as tarefas erradas e revisão por fase.
Data: 15/12/2026. Aprovada explicitamente pelo criador (Gui).
- Antes: 13/13 corretas, incluindo 5 interações orais corrigidas por reconhecimento de voz.
- Agora: escuta, leitura e escrita (8 tarefas, corrigidas com certeza) exigem 100%; interações orais exigem ao menos 4 de 5, porque o reconhecimento de voz erra mesmo com acerto do aluno.
- Fala ouvida que não bate com o esperado conta como errada (não "inconclusiva"); áudio sem fala continua em nova tentativa sem perda de pontos.
- Constituição §3 (progresso demonstrado) e §6 (retorno sem punição) fundamentam a mudança. A pedagogia já pedia "calibrar exigência de 100%".
- Pendente: refazer só as tarefas erradas (hoje "tentar outra versão" repete as 13) e revisão por fase já existente para os pontos fracos.
- Migração `20261215001500_guardian_mastery_threshold.sql`; não implantada no Supabase até autorização do criador.
