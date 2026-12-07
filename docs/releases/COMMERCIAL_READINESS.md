# Prontidão comercial — 07/12/2026
Avaliação estática baseada no estado do repo, MOBILE_READINESS, LEVEL_READINESS, ISLAND_COMPLETION, FIRST_USE_AUDIT, EXPRESSION_EXTRAS e CI da base ec530289. Não auditoria externa, não previsão de prazo.

| Área | Estado / gate |
|---|---|
| Web/PWA | Implementada; teste físico, instalação, atualização, acessibilidade e temas pendentes |
| Conta/progresso | Backend/regressões existentes; verificar segurança, recuperação, expiração, exclusão de conta (reset não equivale a exclusão de login), privacidade/RGPD |
| Primeiro mundo | 12 fases + 2 extras piloto; validar usuários novos, retenção, qualidade e cobertura lexical |
| Currículo | 1/15 mundos; 12/134 EN, 12/136 ES (~9% por contagem, não esforço); 2/36 extras. Restante precisa autoramento e validação para oferta B2 |
| Áudio | TTS fallback, biblioteca Fish vazia na última consulta; validar voz regional, mic, áudio e permissões |
| Sincronização | Verificar multiaparelho, offline/online, jornada diária; extras locais |
| IA | Padrão sem IA funcional; integrações externas pendentes, opcionais; não vender como prontas |
| Nativo | PWA existente; Capacitor é proposta, sem APK/AAB/IPA; testar Android real, iOS conforme escopo, links, voltar, teclado, permissões |
| Operação | Definir suporte, termos, privacidade, licenças de arte/áudio, marca, custo e distribuição; validar exigências atuais das lojas antes de submeter |

Recomendação: manter 0.1.1 agora; 0.2.0 para alpha da Ilha validada, com caminho opcional testado. Beta limitada quando jornada inicial e curso anunciado estiverem completos, testados por pessoas e sem bloqueios críticos. 0.9.0 candidata após qualidade, segurança e distribuição verificadas. 1.0.0 apenas escopo comercial explícito, estável e aprovado. Pode lançar edição inicial de escopo limitado antes do B2, se transparente e aprovado; não prometer B2 incompleto. Não usar porcentagem subjetiva como medida de conclusão.
