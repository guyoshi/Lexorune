# Charlie · cachorro — rig raster em peças

Atlas PNG RGBA e `rig.json` para montar um fantoche 2D no Canvas. Abra `preview.html` com um servidor HTTP a partir da raiz do projeto. Quatro vistas: frente, esquerda, direita espelhada e costas. A prévia gira braços e pernas independentes, inclusive ao andar de costas; cabeça e cauda têm pivôs próprios.

**Olhos, sobrancelhas e boca são recortes independentes.** A cabeça usada na montagem vem de `face.png` e está sem olhos, sobrancelhas ou boca. A cabeça pronta em `front.png` é só referência e nunca aparece na montagem. As peças faciais incluem piscar, olhar aberto e estreito, sobrancelhas de emoção e bocas para fala A/O. E reutiliza sorriso; triste reutiliza boca fechada e tenso reutiliza O nesta etapa, sem fingir que são desenhos exclusivos.

**Tronco e pernas são independentes nas quatro vistas.** Os troncos lateral e traseiro vêm de `torso.png`, criados sem patas ou pés; o traseiro não contém cauda fixa. Para reduzir geração, os membros da folha frontal são reaproveitados em perfil e costas nesta fase; a silhueta traseira ainda precisa de refinamento artístico específico. A folha lateral gerada com artefatos foi descartada.

Estágio: protótipo de imagem, sem substituir os SVGs já usados pelo curta. Os retângulos de recorte e encaixes da prévia são aproximações; revisar visualmente em tela antes de usar em vídeo final. PNGs não são embutidos em `film.js`. Carregar apenas as vistas necessárias ao renderizar.
