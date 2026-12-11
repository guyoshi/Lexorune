# Inventário de SVGs para vídeos · 11/12/2026

Fonte: árvore da `main`, em `assets/films/_shared`. Contagens de arquivos SVG, não de cenas prontas. As versões raster de Lexo, Oliver, Charlie e Hazel ficam nas respectivas pastas `characters/<id>/raster/` e não substituem os SVGs.

| Grupo | SVGs | Conteúdo |
| --- | ---: | --- |
| Fundos | 73 | 18 cenários com quatro camadas cada, mais Lexovila garden avulso |
| Objetos | 36 | Itens seguráveis e de cena |
| Móveis | 6 | Duas mesas desmontadas em três planos |
| Veículos | 21 | Sete veículos, carroceria e duas rodas por veículo |
| Figurino | 80 | 11 tops e 9 acessórios, quatro vistas cada |
| Papéis | 40 | Policial e bombeiro, quatro vistas com corpo e cabeças de quatro espécies |
| Efeitos | 64 | 12 sequências de quadros |
| Molduras | 5 | Molduras 16:9 |
| Personagens | 352 | Peças vetoriais de Lexo, coelho, cão e esquilo |
| **Total** | **677** | |

## Fundos em camadas

bathroom, beach, bedroom, bus-stop, cafe, classroom, garden, kitchen, living-room, market, office-interview, school-exterior, school-hall, shopping-mall, street-crossing, supermarket, village-square, village-street. Cada cenário tem `base.svg`, `distant.svg`, `middle.svg` e `front.svg`. Extra: `backgrounds/lexovila-garden.svg`.

## Objetos (36)

apple, backpack, ball, banana, book, bread, briefcase, carrot, chair, clipboard, cooking-pot-lid, cooking-pot, cutting-board, frying-pan, goblet-liquid, goblet, keys, laptop, map, milk-glass, mug, phone, pizza-slice, plate, sandwich, shopping-bag, shopping-basket, soup-bowl, stethoscope, street-sign, suitcase, ticket, traffic-light, tray, water-bottle, water-glass.

## Móveis e veículos

Mesas: `dining-table` e `wooden-table`, com `back-legs`, `top` e `front-legs`. Veículos: ambulance, bicycle, bus, car, fire-engine, motorcycle, taxi; cada um tem `body`, `wheel-front` e `wheel-rear`.

## Figurino

Tops: casual, chef, construction, doctor, formal, office, party, rain, server, student, teacher. Acessórios: beanie, cap, chefHat, glasses, hardHat, headphones, partyHat, sunHat, sunglasses. Cada conjunto oferece frente, esquerda, direita e costas. Papéis separados: `police` e `firefighter`.

## Efeitos e molduras

Sequências: balloon-dream, balloon-speech, balloon-thought, confetti, dust, impact, puff, smoke, sparkle, splash, steam, swoosh. Molduras: celebration, garden, night, studio, wood.

## Outros contratos sem novos SVGs

`actions/presets.json`: apontar, pegar, entregar, caminhar e sentar; `scenes/`: modelos de composição; `audio/`, `captions/` e `timing/`: contratos de filme. Existir um arquivo SVG não prova qualidade final ou integração visual com o novo rig raster; verificar escala, encaixe e estilo antes de migrar cada grupo.

Para a ordem de revisão dos recursos **usados no curta do Claude**, consulte [`FILM_USED_ASSET_PRIORITY.md`](FILM_USED_ASSET_PRIORITY.md).
