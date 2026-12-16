# Guardião do Relógio de Madeira (Floresta)

Status: desenho de texto aprovado para propor (16/12/2026: o desenho fica a critério da IA e Gui gera a imagem). Arte do Guardião e retrato entregues por Gui (16/12/2026) em public/worlds/03-forest/guardian; cena ligada em guardian-scenes.ts (Hazel resgatada e fundo de chegada entregues por Gui).

## Quem é
Figura de madeira viva, do tamanho de um carvalho pequeno, com o tronco em forma de relógio solar. Dois galhos longos fazem os ponteiros; os olhos são duas luzes âmbar. Calmo e paciente, fala devagar e só testa o que o aluno aprendeu na Floresta e nos mundos anteriores. Nome em tela: **Guardião do Relógio** (PT) · **Clockwood Guardian** (EN) · **Guardián del Reloj de Madera** (ES).

## Cena de resgate
O relógio de madeira da Casa da Manhã parou às 7:30 e a trilha ficou presa na mesma hora; Hazel / Avellana está presa no tempo parado. O Guardião só deixa o relógio andar quando o aluno mostra que entende horas, hábitos, tempo e planos. Ao acertar, os ponteiros se soltam, o relógio marca 9:00, o parque abre e Hazel volta correndo (`I'm in a hurry!`, extra aprovado).

## Falas do Guardião (só repertório ensinado)
| Momento | EN | ES-ES |
|---|---|---|
| Chegada | What time is it? | ¿Qué hora es? (a confirmar no banco) |
| Pede apresentação | What's your name? | ¿Cómo te llamas? |
| Pede origem | Where are you from? | ¿De dónde eres? |
| Acerto | It's half past seven. Time moves! | Son las siete y media. ¡El tiempo avanza! |
| Final | It's nine. Go to the park. | Son las nueve. Ve al parque. |

As falas de `Chegada` e `Final` usam texto novo e entram só depois de aprovadas; o banco ensinado cobre as demais.

## Avaliação
`src/lib/worlds/forest/guardian.ts` (`forestGuardianReference`): 4 formas por variante, 15 tarefas cada (fala, escuta, escrita, leitura, mais 2 de recuperação de conhecimento da Ilha e da Vila). Contrato de servidor e tela prontos e **desligados** (migrações `20261216165000` e `20261216180000`, função `guardian-forest`, fase `forest.boss` e cena em `guardian-scenes.ts`). [Rota de servidor](../technical/FOREST_SERVER_ROUTE.md). Falta rodar as migrações, calibrar com falas reais e o inventário de áudio.

## Imagem (para Gui gerar)
Sugestão de pedido: *"Guardião de madeira em forma de relógio solar, galhos longos como ponteiros, olhos de luz âmbar, ambiente de floresta de parque ao amanhecer, estilo ilustrado 2D colorido do mundo Lexoland, sem texto na imagem, fundo transparente."* Estilo igual ao do Guardião da Vila e da Ilha; conferir elenco e formato antes de aceitar.
