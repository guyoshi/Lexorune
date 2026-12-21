# Eventos do funil de entrada — privacidade
Status: vigente — contrato de P03-06 (I-105); implementado em código e migração `20261221230000_funnel_events.sql`, **não ativo em produção até Gui rodar a migração e publicar a função `guardian-audio-beta`**.

**Finalidade:** saber onde a porta de entrada perde pessoas (abertura → primeira resposta → missão concluída → conta criada → retorno), sem identificar ninguém.

**Eventos:** `demo_started`, `first_answer`, `mission_completed`, `account_created`, `review_completed`.

**Campos permitidos:** origem/campanha (`?s=`, só `[a-z0-9_-]`, 40), versão do app, variante da aula (en-GB, en-US, es-ES, es-MX), tempo desde a abertura (ms). Mais o visitante: UUID aleatório do navegador.

**Proibidos (nunca enviados):** nome, e-mail, texto livre, respostas, transcrição, áudio/voz, id da conta, idade/nascimento, telefone, qualquer dado de menor. O contrato descarta campos fora da lista (`src/lib/funnel-payload.ts`) e o banco recusa valores fora do padrão.

**Sem cruzamento:** o UUID não é o id da conta e não vai a nenhuma ferramenta de anúncio, pixel ou terceiro. Sem cookie; usa `localStorage` do navegador. Respeita Do Not Track e Global Privacy Control (não envia).

**Retenção:** 400 dias (`lexorune_funnel_purge()`). **Exclusão:** apagar os dados do navegador gera novo UUID; a pedido, o dono apaga as linhas de um UUID informado. **Leitura:** só o dono, no Studio (Qualidade → Funil), por `service_role`.

**Base legal e mínimo:** estatística agregada de produto, dado não pessoal por desenho (LGPD/RGPD: minimização). Se algum dia passar a identificar pessoas, exige nova decisão de Gui.

**Limite honesto:** eventos de resposta no Studio do dono também contam como `first_answer`; filtre por origem ao ler.
