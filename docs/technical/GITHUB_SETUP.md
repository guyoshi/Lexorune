# Integração GitHub privada — piloto

Status: backend e frontend implementados, migração aplicada e Edge Function github-exchange v2 ACTIVE. Autorização externa e teste ponta a ponta ainda não realizados. Não usar o repositório de código público do Lexorune. Não usar credenciais do conector de desenvolvimento como credenciais de aluno.

## Ativação pelo administrador

1. No GitHub, abrir https://github.com/settings/apps/new e registrar um GitHub App dedicado (nome disponível, homepage https://lexorune.pages.dev, webhook desativado, device flow ativado, expiração de user tokens ativada). Permissões de repositório: Contents read/write e Metadata read apenas; nenhuma outra. Para piloto, instalação somente na própria conta. Não gerar PAT amplo.
2. Criar https://github.com/new com nome sugerido lexorune-missions, visibilidade Private, inicializado apenas com README. Não conceder acesso a pessoas ou apps não autorizados. Não usar projeto existente.
3. Configurar segredos server-side no painel do projeto Supabase Lexorune (Edge Functions → Secrets): LEXORUNE_GITHUB_CLIENT_ID, LEXORUNE_GITHUB_APP_SLUG, LEXORUNE_GITHUB_ENCRYPTION_KEY (32 bytes aleatórios codificados em base64/base64url). Somente depois ativar LEXORUNE_GITHUB_ENABLED=true. Nunca colocar segredos em chat, frontend, arquivos ou commits. Não expor a chave de criptografia; rotacioná-la invalida autorizações existentes.
4. Instalar o App selecionando somente esse repositório. No Lexorune, Integrações → GitHub, informar owner/repo, salvar, autorizar pelo código de dispositivo no GitHub e confirmar. Executar teste de escrita e leitura do arquivo sintético lexorune/connection-test.txt. O piloto usa token de curta duração (até 8 horas), sem refresh automático: desconectar e autorizar novamente quando expirar.
5. A IA escolhida precisa de acesso separado, limitado ao repositório privado, com leitura e escrita. Não pressupor que o conector de um chat comum permita escrita; usar cliente autorizado que realmente consiga criar arquivo, ou copiar manualmente o JSON. Fazer primeira missão sintética sem dados de aluno, validar ida e volta e confirmação manual antes de utilizar missões reais. Verificar no celular e computador.

## Protocolo

Apenas missão de conversação v2 nesta etapa: lexorune/missions/<request UUID>/rN/mission.md e result.json na mesma pasta. O cliente confirma envio, publica uma revisão imutável, a IA grava o relatório JSON, o Lexorune consulta ao retornar ou ao clicar, valida a identidade, versão, locale, objetivos, revisão e valores; apresenta prévia e exige confirmação. Nenhum desbloqueio ou nível baseado no relatório externo. Não editar mission.md nem gravar relatório de outra revisão. Se o contexto evoluir, respeitar a missão publicada até concluir ou usar fallback manual. O contexto enviado exclui interesses pessoais no GitHub. Git preserva histórico: não publicar respostas brutas, dados identificáveis ou segredos. Remoção da conexão no Lexorune não apaga histórico do GitHub nem revoga por si só o App; revogar também no GitHub.

Google Drive OAuth e MCP ficam adiados. Packs de preparação, falas do Lexo e contexto avulso permanecem por importação/exportação manual. Não há disparo automático de conversa externa nem API de IA paga. A IA não é parte do GitHub App.

Referências: https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app ; https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app ; https://docs.github.com/en/rest/apps/installations .
