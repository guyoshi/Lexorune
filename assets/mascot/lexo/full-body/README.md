# Lexo — poses de corpo inteiro

Arte fonte PNG com transparência. O [Lexo sentado oficial](../../../../docs/brand/mascot/lexo-oficial-v2-menos-tracos.png) continua sendo a pose principal; os retratos de expressão permanecem na pasta acima. Estas oito imagens são recursos de arte, ainda sem integração no aplicativo.

| Arquivo | Uso previsto |
| --- | --- |
| `pointing.png` | Apresentar um caminho, um mundo ou uma próxima fase. |
| `thinking.png` | Dúvida, pista, pergunta ou reflexão; a pose acompanha o contexto da fala. |
| `celebrating.png` | Conquista comprovada, conclusão de fase/mundo ou celebração. |
| `reading.png` | Histórias, leitura e revisão. |
| `summer.png` | Aparição ocasional na home durante o verão local; Lexo deitado com óculos. |
| `halloween.png` | Aparição opcional no Halloween, com capa e lanterninha alegre. |
| `winter.png` | Aparição ocasional na home durante o inverno local; casaco e lenço visível. |
| `birthday.png` | Aniversário do jogador, se ele informou a data e deseja a celebração. |

## Regra proposta para a integração

- Home normal: selecionar uma pose por **dia local do jogador** e manter a escolha estável em todas as visitas daquele dia (semente por conta + data), inclusive entre dispositivos quando possível. A pose oficial sentada deve continuar predominante, por exemplo 70% dos dias; apontando, lendo e pensativo repartem os outros 30%. Não sortear a cada renderização, navegação ou recarregamento.
- A pose de verão ou inverno pode ocupar ocasionalmente parte desses dias (por exemplo, até 15% dos dias na estação correspondente), sem substituir a pose oficial em toda a estação. Halloween entra na data do evento; aniversário tem prioridade sobre outras variantes. Celebração de conquista não entra no sorteio de boas-vindas.
- Determinar estação pela **região de residência** e data local, quando o jogador disponibilizou dados suficientes; não usar idioma estudado nem supor que o país inteiro compartilha estação/clima. Brasil requer região; em clima tropical ou localização incerta, usar as poses neutras. Não solicitar localização precisa nem geolocalização automática para este efeito.
- No diálogo, o estado narrativo prevalece sobre a seleção diária: dúvida usa `thinking` (ou retrato pensativo em espaço pequeno), dica pode usar `pointing`, leitura `reading`, conquista `celebrating`. Manter a mesma pose durante a fala; não mudar a cada frase. Em desktop, o corpo inteiro pode ficar na lateral do balão; em mobile compacto, usar o retrato correspondente quando couber melhor.
- Festividades opcionais devem respeitar preferência do jogador. Não deduzir aniversário sem uma data fornecida. Usar alternativas textuais acessíveis e não sinalizar informação pedagógica só pela imagem. EN e ES reutilizam a mesma arte.
- Para o app, exportar WebP/AVIF otimizados por dimensão e carregar apenas a pose em uso. Evitar incluir os PNGs fonte na carga inicial. Animações pequenas (piscar ou balançar a cauda) podem ser camadas opcionais e respeitar redução de movimento.

Identidade fixa: pelagem laranja e creme, olho azul à esquerda de quem vê, olho verde à direita, lenço turquesa com detalhe violeta; sem contorno escuro separando as cores da pelagem. Nenhuma expressão triste.
