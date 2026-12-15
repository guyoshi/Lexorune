# Lexovila — mapa e lotes para a arte (GPT Work)

Gerado por `scripts/generate-lexovila-map.py` (determinístico). Mapa **4096×2736** (layout `public/lexovila/map/layout.json`, versão 1, campos novos opcionais).

![guia](../../public/lexovila/map/lots-guide.png)

## Regras para a arte
- Cada lote tem **âncora bottom-center** (x,y), caixa `rect` [x,y,w,h], `door` e `front` (onde o caminho chega). Coloque o edifício com a base centrada na âncora; não mova coordenadas.
- Casas já usam o atlas atual (6 variantes). As nove fachadas SVG agora ocupam os lotes de estabelecimentos; `reserved-*` continuam livres. Interiores e arte em [LEXOVILA_INTERIORS](LEXOVILA_INTERIORS.md).
- Caminhos (`paths`: pedra, terra, areia), árvores, palmeiras, cercas, flores, bancos e pedras já estão dispostos e **não** invadem lotes. Pedras e muro do platô são `blockers` geométricos desenhados via sprite em camada própria, com IDs e colisão preservados. A fonte continua temporária.
- Praça central (x=2048, y=1333, r=220) para eventos; praça cultural em (2040,547, r=140); cais ao sul; platô do observatório a nordeste; penhascos NO, NE e SE; faixas de areia a O, S e SE.
- Campos `lots`, `paths`, `zones`, `plaza`, `culturalPlaza`, `expansion` são só guia: não alteram jogabilidade.

## Lotes
| Lote | Tipo | Zona | Âncora (x,y) bottom-center | Tamanho | Porta | Frente | Interior | Moradores |
|---|---|---|---|---|---|---|---|---|
| lot-restaurant | establishment | centro | 1573,1133 | 280×230 | 1573,1136 | 1573,1177 | interior.restaurant | cat |
| lot-market | establishment | centro | 2048,1000 | 320×250 | 2048,1003 | 2048,1044 | interior.market | squirrel, butterfly |
| lot-cafe | establishment | centro | 2520,1133 | 280×230 | 2520,1136 | 2520,1177 | interior.cafe | goat, squirrel |
| lot-post | establishment | centro | 2653,1547 | 280×230 | 2653,1550 | 2653,1591 | interior.post | parrot |
| lot-travel | establishment | centro | 1453,1547 | 280×230 | 1453,1550 | 1453,1591 | interior.travel | rabbit, camel, wolf |
| lot-library | establishment | praca-cultural | 1613,627 | 320×250 | 1613,630 | 1613,671 | interior.library | otter, elephant |
| lot-hotel | establishment | costa | 2867,2133 | 320×250 | 2867,2136 | 2867,2177 | interior.hotel | dog |
| lot-workshop | establishment | oficinas | 3267,1413 | 320×250 | 3267,1416 | 3267,1457 | interior.workshop | beaver, octopus |
| lot-observatory | establishment | observatorio | 3240,720 | 280×230 | 3240,723 | 3240,764 | interior.observatory | owl |
| lot-plaza | plaza | praca | 2048,1413 | 440×440 | 2048,1553 | 2048,1553 | scene.plaza | butterfly, raven |
| lot-cais | dock | costa | 2187,2120 | 120×140 | 2187,2123 | 2187,2164 | - | - |
| home-01 | home | residencial-oeste | 933,1280 | 170×160 | 933,1283 | 933,1324 | interior.rabbit | rabbit |
| home-02 | home | residencial-sul | 1200,1787 | 170×160 | 1200,1790 | 1200,1831 | interior.dog | dog |
| home-03 | home | floresta | 827,933 | 170×160 | 827,936 | 827,977 | interior.squirrel | squirrel |
| home-04 | home | residencial-oeste | 1267,1200 | 170×160 | 1267,1203 | 1267,1244 | interior.cat | cat |
| home-05 | home | costa | 1280,2213 | 170×160 | 1280,2216 | 1280,2257 | interior.camel | camel |
| home-06 | home | residencial-oeste | 640,1200 | 170×160 | 640,1203 | 640,1244 | interior.goat | goat |
| home-07 | home | jardins | 1067,2027 | 170×160 | 1067,2030 | 1067,2071 | interior.butterfly | butterfly |
| home-08 | home | residencial-oeste | 1240,880 | 170×160 | 1240,883 | 1240,924 | interior.otter | otter |
| home-09 | home | oficinas | 2893,1173 | 170×160 | 2893,1176 | 2893,1217 | interior.beaver | beaver |
| home-10 | home | oficinas | 3000,1733 | 170×160 | 3000,1736 | 3000,1777 | interior.wolf | wolf |
| home-11 | home | praca-cultural | 1240,507 | 170×160 | 1240,510 | 1240,551 | interior.elephant | elephant |
| home-12 | home | costa | 2507,1867 | 170×160 | 2507,1870 | 2507,1911 | interior.parrot | parrot |
| home-13 | home | oficinas | 3533,1533 | 170×160 | 3533,1536 | 3533,1577 | interior.octopus | octopus |
| home-14 | home | observatorio | 2707,747 | 170×160 | 2707,750 | 2707,791 | interior.raven | raven |
| home-15 | home | observatorio | 3560,827 | 170×160 | 3560,830 | 3560,871 | interior.owl | owl |
| home-16 | home | centro | 1787,1773 | 170×160 | 1787,1776 | 1787,1817 | interior.lexo | lexo |
| lot-reserve-home-1 | reserved-home | reserva | 853,1920 | 170×160 | 853,1923 | 853,1964 | - | - |
| lot-reserve-home-2 | reserved-home | reserva | 2640,440 | 170×160 | 2640,443 | 2640,484 | - | - |
| lot-reserve-home-3 | reserved-home | reserva | 3533,1147 | 170×160 | 3533,1150 | 3533,1191 | - | - |
| lot-reserve-home-4 | reserved-home | reserva | 3547,1773 | 170×160 | 3547,1776 | 3547,1817 | - | - |
| lot-reserve-home-5 | reserved-home | reserva | 987,1533 | 170×160 | 987,1536 | 987,1577 | - | - |
| lot-reserve-home-6 | reserved-home | reserva | 667,1707 | 170×160 | 667,1710 | 667,1751 | - | - |
| lot-reserve-shop-1 | reserved-establishment | reserva | 1493,1960 | 280×230 | 1493,1963 | 1493,2004 | - | - |
| lot-reserve-shop-2 | reserved-establishment | reserva | 2320,533 | 280×230 | 2320,536 | 2320,577 | - | - |
| lot-reserve-shop-3 | reserved-establishment | reserva | 3253,2053 | 280×230 | 3253,2056 | 3253,2097 | - | - |
