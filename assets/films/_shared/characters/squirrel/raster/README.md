# Hazel · esquilo — rig raster em peças

Três atlas PNG RGBA e `rig.json` montam Hazel em Canvas 2D. Abra `preview.html` com um servidor HTTP na raiz do projeto. Quatro vistas: frente, perfil esquerdo, perfil direito espelhado e costas. Braços, pernas e cauda são peças com pivôs independentes; a prévia anima caminhada também de costas.

A montagem usa as cabeças **sem olhos, sobrancelhas nem boca** de `face.png`. Cada olho frontal é um recorte próprio; o perfil usa um olho. Sobrancelhas e boca são camadas separadas. A cabeça pronta de `front.png` serve apenas de referência, nunca entra no rig. E reutiliza sorriso; triste reutiliza boca fechada e tenso reutiliza O como aproximações desta etapa.

Os troncos de frente, perfil e costas terminam no quadril, sem pernas ou pés. As pernas são recortes independentes nas quatro vistas. Os membros frontais são reutilizados de lado e de costas para economizar geração; a anatomia das vistas ainda precisa de refinamento artístico. O lenço roxo veio incorporado nas cabeças limpas de `face.png`; o recorte de lenço independente de `front.png` permanece disponível, mas não é usado na prévia para evitar duplicação.

**Estado:** protótipo de imagem para revisão visual, ainda sem substituir os SVGs e sem integração com o curta. Ajustar encaixes em tela real antes de vídeo final. Não embutir PNG em base64 no `film.js`; carregar só as vistas necessárias.
