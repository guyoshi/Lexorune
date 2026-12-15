# ADR-0020 — Objetivo em duas camadas e uso do nome

Status: aprovada por Gui em 15/12/2026.

## Decisão
- Objetivo em duas camadas: objetivo geral (viajar, trabalhar, conversar, estudar, culturas) e, dentro dele, uma categoria opcional (ex.: trabalhar → entrevistas, reuniões, clientes).
- A categoria é guardada em `adventures.goal_detail` como `cat:<código>`; texto livre continua válido. Sem migração.
- O Lexo responde por categoria (`src/lib/goal-context.ts`), sempre chamando o aluno pelo nome.
- O nome é usado em mais pontos (chegada, início e fim de aula, resultados do Guardião), no ritmo de uma vez a cada 5 exercícios dentro da aula.
- Categoria e memória só mudam ambientação e falas. Currículo oficial, gabaritos, áudios-modelo e dados enviados à IA não recebem o nome nem o código.

## Motivo
Os primeiros 5 minutos devem ser diferentes para cada pessoa (Constituição §19). Antes, só a saudação da tela inicial usava a memória.
