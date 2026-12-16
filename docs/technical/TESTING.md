# Contrato de testes e evidências
Status: vigente — contrato de testes e evidências.
- Conferir HEAD main e executar npm test, npm run build e npm audit --omit=dev (CI Foundation checks). Registrar commit, run, resultado e falhas; não atribuir sucesso a run antigo.
- Testes de conteúdo: IDs/locale/versão, grafo acíclico, ensino antes de avaliação, gabaritos e variantes, referências de assets, transferências inéditas e retenção. [Autoria](../pedagogy/LESSON_AUTHORING_CONTRACT.md).
- Banco: migrações novas e regressões transacionais com fixtures sintéticas, RLS/grants, tentativas cruzadas, concorrência/replay/stale, recibos/gates e rollback; não alterar dados reais para testar. SQL não prova browser.
- E2E autenticado: login/recuperação, onboarding, PT/EN e quatro variantes, mobile/desktop, microfone/áudio, PWA, ausência de rede, troca de tema, teclado/leitor de tela, reduced motion, revisão 24h real e multiaparelho; identificar build e aparelho. Não confundir fixture, prévia Studio ou simulação com usuário real.
- Evidência pedagógica: revisão por falantes/especialistas, transferência, retenção e modalidades independentes com piloto humano; CI não prova fluência. [Laboratório](../pedagogy/LEARNING_LAB.md).
- Atualizar evidência por gate em [marcos](../management/MILESTONES.md), registrar mudanças no CHANGELOG ou relatório de domínio, sem copiar logs.
## Evidências de referência
CI da consolidação anterior [48326495275](https://github.com/guyoshi/Lexorune/actions/runs/48326495275) aprovado; não comprova E2E. Evidências históricas de isolamento e SQL constam nos relatórios de domínio e no Git. Aviso de proteção de senha vazada precisa revalidação em ambiente real.
