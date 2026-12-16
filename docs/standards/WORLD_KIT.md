# Kit de criação de mundo
Status: vigente — kit de criação de mundo; a fonte única dos itens WQC é o [checklist](WORLD_CREATION_CHECKLIST.md).

Reduz tokens ao iniciar um mundo: a IA lê um resumo curto do estado em vez de reler o repositório.

**Fonte única:** `docs/standards/WORLD_CREATION_CHECKLIST.md`. O kit lê os itens WQC desse arquivo a cada execução; editar o checklist atualiza o kit sem mudar código.

**Ligação checklist → verificações:** `curriculum/world-kit.json`. Cada WQC pode ter verificações automáticas (arquivo existe, arquivo por padrão, comando). Item sem verificação aparece como `manual`. Ao criar um WQC novo, acrescente a verificação aqui, se houver.

## Uso
- `npm run world:kit -- <id>` — estado do mundo por item WQC (ok, faltando, manual, não executado). Ex.: `forest`, `city`.
- `npm run world:kit -- <id> --run` — também executa os comandos mapeados (validações).
- `npm run world:kit -- <id> --scaffold` — cria o que falta: dossiê (`docs/game/WORLD_NN_ID_DOSSIE.md`, com os textos de WQC-01..08 do checklist) e o esqueleto de `expression-research.json`. Nunca sobrescreve.
- `--folder NN-id` se a pasta em `curriculum/worlds` não for encontrada.

## Fluxo para a IA
1. Rodar `world:kit <id> --scaffold`. 2. Ler só o resumo e os itens "faltando". 3. Preencher o dossiê e levar as decisões nomeadas ao Gui (WQC-08). 4. Autorar copiando a estrutura de `src/lib/worlds/forest/`. 5. Rodar `--run` antes do aceite.

## Limites
O kit não decide conteúdo, não substitui a aprovação do Gui e não executa nada no servidor. Ativação no servidor é etapa à parte (migrações em estágio desativado, depois ativação por Gui).
