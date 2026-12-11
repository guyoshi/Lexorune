# Guarda-roupa combinável para cenas

Escolher um `look` em `wardrobe.json`, depois um acessório opcional. O corpo usa `tops/<look>/<view>.svg` e a cabeça usa `accessories/<item>/<view>.svg`. Cada SVG é transparente, 400×500, alinhado aos pivôs do rig. Há quatro vistas; a peça lateral direita é espelhada do perfil esquerdo porque roupa não tem heterocromia. Lexo e Oliver partilham a mesma roupa. Os dois figurinos anteriores de policial e bombeiro são referenciados em `roles/`, sem duplicar ficheiros.

Exemplos: médico = bata + objeto prancheta; cozinheiro = avental + chapéu + tabuleiro; empregado de mesa = colete + tabuleiro; trabalho de escritório = blazer + pasta; estudante = capuz + mochila; festa = roupa elegante + chapéu; verão = casual + óculos escuros. Objeto de cena tem âncora de mão em `objects/objects.json` e acompanha a ação `pick/give`.

A escolha é por cena. Um personagem vestido de médico numa dramatização não passa a ter uma profissão fixa, e roupa nenhuma valida fala médica ou procedimento. O roteiro autoral define a função, a fala e o contexto de ensino. Rever as peças nos dois animais e ajustar acessórios em close-ups antes de um filme final.
