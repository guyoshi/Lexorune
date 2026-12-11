# Lexo · rig de imagem (piloto)

Cinco atlas PNG RGBA transparentes (4,25 MB comprimidos) contêm partes separadas do Lexo. `rig.json` informa o recorte no atlas, destino no palco local 400×500 e pivô de cada peça. A arte é raster; a montagem usa Canvas 2D sem converter o personagem de volta em SVG.

## Uso

Sirva a raiz do projeto por HTTP e abra `/assets/films/_shared/characters/lexo/raster/preview.html`. Compare frente, perfis, costas, gestos, piscar, expressões e bocas. O código recorta cada componente via `drawImage` e gira braço, perna, cauda e cabeça pelo pivô do manifesto.

A cabeça base de `face.png` está **sem olhos, sobrancelhas nem boca**. A vista frontal compõe olho esquerdo azul e direito verde como imagens independentes. O perfil esquerdo usa o azul; o direito, o verde. Variantes de olho (`open/blink/wide/narrow`), sobrancelha e boca (`closed/smile/ah/ee/oh/frown/grimace`) também são recortes independentes; a vista de costas não mostra rosto. Troque os visemas pelo timing real do áudio; a prévia apenas simula fala e piscadas. Girar rosto e cabeça juntos em torno de `headPivot`.

As orelhas permanecem unidas à cabeça neste piloto. Os atlas comprimidos somam cerca de 4,25 MB; todos decodificados ao mesmo tempo ocupam aproximadamente 32 MB. Carregue só vistas necessárias em produção. Não embuta os PNGs em base64 no `film.js`.

**Estado:** alternativa visual experimental, ainda sem substituir o Lexo SVG do curta. Verificar os encaixes e as expressões em tela real; alguns recortes, especialmente nos perfis, podem exigir refinamento antes da integração final. As cabeças completas em `front.png` servem apenas de referência; o rig monta o rosto por peças de `face.png` e `expressions.png`.
