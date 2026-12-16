# Lexovila — mapa e lotes para a arte (GPT Work)
Status: vigente — guia gerado por scripts/generate-lexovila-map.py; as coordenadas do layout.json são o contrato espacial.

Gerado por `scripts/generate-lexovila-map.py` (determinístico). Mapa **4096×2736** (layout `public/worlds/02-village/lexovila/map/layout.json`, versão 1, campos novos opcionais).

![guia](../../public/worlds/02-village/lexovila/map/lots-guide.png)

## Regras para a arte
- Cada lote tem **âncora bottom-center** (x,y), caixa `rect` [x,y,w,h], `door` e `front` (onde o caminho chega). Coloque o edifício com a base centrada na âncora; não mova coordenadas.
- Casas já usam o atlas atual (6 variantes). Estabelecimentos e lotes `reserved-*` estão livres: arte e interior novos entram no lote.
- Caminhos (`paths`: pedra, terra, areia), árvores, palmeiras, cercas, flores, bancos e pedras já estão dispostos e **não** invadem lotes. Pedras e muro do platô são `blockers` geométricos (círculos com colisão), desenhados via sprite em camada própria; fonte permanece temporária.
- Praça central (x=2048, y=1333, r=90) para eventos; praça cultural em (2040,547, r=140); cais ao sul; platô do observatório a nordeste; penhascos NO, NE e SE; faixas de areia a O, S e SE.
- Campos `lots`, `paths`, `zones`, `plaza`, `culturalPlaza`, `expansion` são só guia: não alteram jogabilidade.

## Lotes
| Lote | Tipo | Zona | Âncora (x,y) bottom-center | Tamanho | Porta | Frente | Interior | Moradores |
|---|---|---|---|---|---|---|---|---|
| lot-restaurant | establishment | centro | 1573,1133 | 136×139 | 1573,1136 | 1573,1177 | interior.restaurant | cat |
| lot-market | establishment | centro | 2048,1000 | 120×98 | 2048,1003 | 2048,1044 | interior.market | squirrel, butterfly |
| lot-cafe | establishment | centro | 2520,1133 | 116×109 | 2520,1136 | 2520,1177 | interior.cafe | goat, squirrel |
| lot-post | establishment | centro | 2653,1547 | 118×104 | 2653,1550 | 2653,1591 | interior.post | parrot |
| lot-travel | establishment | centro | 1453,1547 | 131×112 | 1453,1550 | 1453,1591 | interior.travel | rabbit, camel, wolf |
| lot-library | establishment | praca-cultural | 1613,627 | 150×132 | 1613,630 | 1613,671 | interior.library | otter, elephant |
| lot-hotel | establishment | costa | 2867,2133 | 139×115 | 2867,2136 | 2867,2177 | interior.hotel | dog |
| lot-workshop | establishment | oficinas | 3267,1413 | 135×107 | 3267,1416 | 3267,1457 | interior.workshop | beaver, octopus |
| lot-observatory | establishment | observatorio | 3240,720 | 136×111 | 3240,723 | 3240,764 | interior.observatory | owl |
| lot-plaza | plaza | praca | 2048,1413 | 440×440 | 2048,1423 | 2048,1423 | scene.plaza | butterfly, raven |
| lot-cais | dock | costa | 2187,2120 | 120×140 | 2187,2123 | 2187,2164 | - | - |
| home-01 | home | residencial-oeste | 933,1280 | 112×106 | 933,1283 | 933,1324 | interior.rabbit | rabbit |
| home-02 | home | residencial-sul | 1200,1787 | 112×106 | 1200,1790 | 1200,1831 | interior.dog | dog |
| home-03 | home | floresta | 827,933 | 112×106 | 827,936 | 827,977 | interior.squirrel | squirrel |
| home-04 | home | residencial-oeste | 1267,1200 | 112×106 | 1267,1203 | 1267,1244 | interior.cat | cat |
| home-05 | home | costa | 1280,2213 | 112×106 | 1280,2216 | 1280,2257 | interior.camel | camel |
| home-06 | home | residencial-oeste | 640,1200 | 112×106 | 640,1203 | 640,1244 | interior.goat | goat |
| home-07 | home | jardins | 1067,2027 | 112×106 | 1067,2030 | 1067,2071 | interior.butterfly | butterfly |
| home-08 | home | residencial-oeste | 1240,880 | 112×106 | 1240,883 | 1240,924 | interior.otter | otter |
| home-09 | home | oficinas | 2893,1173 | 112×106 | 2893,1176 | 2893,1217 | interior.beaver | beaver |
| home-10 | home | oficinas | 3000,1733 | 112×106 | 3000,1736 | 3000,1777 | interior.wolf | wolf |
| home-11 | home | praca-cultural | 1240,507 | 112×106 | 1240,510 | 1240,551 | interior.elephant | elephant |
| home-12 | home | costa | 2507,1867 | 112×106 | 2507,1870 | 2507,1911 | interior.parrot | parrot |
| home-13 | home | oficinas | 3533,1533 | 112×106 | 3533,1536 | 3533,1577 | interior.octopus | octopus |
| home-14 | home | observatorio | 2707,747 | 112×106 | 2707,750 | 2707,791 | interior.raven | raven |
| home-15 | home | observatorio | 3560,827 | 112×106 | 3560,830 | 3560,871 | interior.owl | owl |
| home-16 | home | centro | 1787,1773 | 112×106 | 1787,1776 | 1787,1817 | interior.lexo | lexo |
| lot-reserve-home-1 | reserved-home | reserva | 853,1920 | 112×106 | 853,1923 | 853,1964 | - | - |
| lot-reserve-home-2 | reserved-home | reserva | 2640,440 | 112×106 | 2640,443 | 2640,484 | - | - |
| lot-reserve-home-3 | reserved-home | reserva | 3533,1147 | 112×106 | 3533,1150 | 3533,1191 | - | - |
| lot-reserve-home-4 | reserved-home | reserva | 3547,1773 | 112×106 | 3547,1776 | 3547,1817 | - | - |
| lot-reserve-home-5 | reserved-home | reserva | 987,1533 | 112×106 | 987,1536 | 987,1577 | - | - |
| lot-reserve-home-6 | reserved-home | reserva | 667,1707 | 112×106 | 667,1710 | 667,1751 | - | - |
| lot-reserve-shop-1 | reserved-establishment | reserva | 1493,1960 | 190×156 | 1493,1963 | 1493,2004 | - | - |
| lot-reserve-shop-2 | reserved-establishment | reserva | 2320,533 | 190×156 | 2320,536 | 2320,577 | - | - |
| lot-reserve-shop-3 | reserved-establishment | reserva | 3253,2053 | 190×156 | 3253,2056 | 3253,2097 | - | - |
