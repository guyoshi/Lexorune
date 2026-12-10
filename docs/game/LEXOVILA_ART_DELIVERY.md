# Lexovila — arte modular da prévia do Studio (10/12/2026)

Status: implementação artística experimental, somente na prévia do Studio. A Lexovila continua bloqueada para alunos reais; esta entrega não concede resgates nem muda evidências pedagógicas.

- 15 animais canônicos: o coelho Oliver/Saltín usa a folha WebP já aprovada; os outros 14 usam folhas SVG originais de 3 colunas × 4 direções (idle e dois passos por direção), desenhadas no estilo simples da vila. Os nomes continuam localizados pelo catálogo de NPCs, não gravados nas imagens.
- 15 casas associadas a moradores e uma construção comunitária de Lexo. As seis bases existentes são reutilizadas com fachadas espelhadas e pequenos acentos individuais. A associação é dado de apresentação da prévia, não critério de resgate.
- Bancos laterais são objetos próprios; algumas árvores são espelhadas no render. Praia, caminho e lagoa permanecem na camada de chão; árvores, cercas, casas, bancos, flores e NPCs são camadas separadas.
- Colisão usa pegadas geométricas e margem dos pés, separadas dos retângulos visuais. A rota de cada animal é procurada perto da sua casa e validada ponto a ponto. Redução de movimento pausa a patrulha. O Studio oferece um controle explícito para mostrar todos os moradores; a experiência real continua mostrando somente os resgatados quando o gate for implementado.

Verificação local: 14 SVGs e banco analisados como XML; 10 testes de arte, manifesto, acesso e patrulha passaram com Node 24.15.0. Ainda faltam revisão humana da arte no dispositivo, build/CI da `main` e integração do estado real de resgates; não tratar a prévia como mundo publicado.
