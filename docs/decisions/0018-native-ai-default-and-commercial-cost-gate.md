# ADR-0018 — IA nativa automática e gate comercial
Status: aprovada pelo criador (09/12/2026) — IA nativa incremental; não autoriza cobrança, plano pago nem oferta pública ([gate comercial](../releases/COMMERCIAL_READINESS.md)).
Data: 09/12/2026. Aprovada explicitamente pelo criador. Complementa 0014 e Constituição §19; substitui necessidade de escolha de fornecedor pelo aluno, não substitui contrato curricular nem fallback.
- Personalizar automaticamente em todo percurso normal, sem exigir IA favorita, Drive, GitHub ou contexto GPT. Explicar tratamento de dados, consentimento e IA de maneira simples; preservar mecanismos antigos enquanto contingência, não apagar dados ou integrações.
- Usar motor local e cache primeiro. IA seleciona adaptações permitidas, nunca concede domínio, nem gera gabaritos arbitrários. Modelo e fornecedor ficam no backend, não na escolha do aluno.
- Teste do dono sem cotas internas de volume de conversa; autorização só do admin confirmado, limites técnicos e do provedor, segurança, ledger e kill switch permanecem. Não autoriza plano pago, cartão ou lançamento.
- Voz existente preservada quando muda modelo, somente faltantes autorizados; registro de modelo original. Não gerar dinâmica até gates de custo, licença e privacidade.
- Studio deve medir e exportar uso/custo por superfície, fornecedor/modelo; [gate comercial obrigatório](../releases/COMMERCIAL_READINESS.md) antes de preço e 1.0: inventário, projeções, limites Free/Pago e aprovação expressa.
- Estado parcial: preparação automática owner-only com fallback, chat livre no Studio, migração de ledger e edge v5; demais personalizações, voz, cache dinâmico e painel completo não concluídos. [Piloto](../technical/NATIVE_AI_PILOT.md).
