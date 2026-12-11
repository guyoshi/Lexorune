# Figurinos de profissão

Escolha `role` na cena: `police` ou `firefighter`. `roles.json` resolve duas peças transparentes por vista: uniforme no tronco, girando com o corpo, e chapéu/capacete na cabeça, girando com o pescoço. O capacete tem versão própria para orelhas de raposa/coelho. Frente, dois perfis e costas compartilham pivôs do rig. A prévia permite alternar figurino sem mudar o animal.

É uma função interpretada num vídeo, **não um fato canônico** sobre Lexo ou Oliver. O uniforme é genérico, sem insígnias oficiais, armas, procedimentos de emergência ou instrução técnica. Para uma personagem nova que realmente tenha uma profissão fixa, definir o fato no catálogo editorial e criar versões do figurino para suas quatro vistas; revisar com o criador. Para qualquer profissão adicional, reutilizar esta convenção de `body.svg` e `head-<animal>.svg`, com acessórios como rádio ou mangueira em `objects/` e âncoras de mão.

Os dois figurinos são selecionáveis também pelo manifesto `../wardrobe/wardrobe.json`; a nova biblioteca de roupas não replica estes SVGs.
