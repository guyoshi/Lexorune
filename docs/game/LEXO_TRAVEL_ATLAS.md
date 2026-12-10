# Atlas de viagens do Lexo — cânone e catálogo cultural v1
Status: Etapa 1 ampliada, 10/12/2026. **195 entradas autorais em rascunho cultural** (193 Estados membros da ONU + dois observadores: Santa Sé e Palestina; classificação editorial, não declaração política). A ficção de Lexo ter visitado todos esses lugares é cânone; detalhes culturais abaixo são candidatos, não afirmações verificadas individualmente. Antes de disponibilizar qualquer registro cultural ao aluno, revisar e documentar fontes específicas por campo e por locale. Não ativar rascunho no runtime. Territórios, regiões e outros códigos de seleção existentes no produto devem receber registros adicionais na Etapa 3, sem forçar identidade ou status político. [Cânone Lexo](COMPANION_PROPOSAL.md).

## Contrato de dados e recuperação
- IDs estáveis `lexo.travel.<ISO alpha-2>.<field>`: place, food, music, artist (quando identificado), adventure, cultural_hook, humor, source, status, locale. Código de país explicitamente selecionado pelo aluno, não IP, idioma, etnia ou nacionalidade inferida; país de residência e origem distintos, não presumir qual país deseja discutir. Não exigir país nem armazenar localização precisa. Se o aluno mencionar outro país, usar o registro daquele país; preferir contexto explícito da pergunta. Aventura fictícia, não alegar viagem real de IA, situação atual, encontro com artista real ou endosso.
- Gostos globais do Lexo não mudam com o país; food/artist são favoritos **daquele país**. Se pergunta genérica, responder o gosto global e, se apropriado, mencionar o regional com qualificador. Se o mesmo país/tema voltar, manter escolha estável, mesmo após troca de modelo/locale. Nunca criar cantor, prato, meme ou fato em tempo real para preencher lacuna. Em países onde só há tradição musical, o campo artist fica null até pesquisa; pode mencionar a tradição verificada, sem inventar artista. Memes não são universais: validar origem, contexto, duração, reconhecimento pelo público-alvo e faixa etária, tom familiar e direitos; não reproduzir letras, vídeos, imagens, material protegido, nem afirmar que todo morador conhece uma referência. Humor original da aventura é fallback; cultural_hook extraído de lugar/arte/comida/música, apenas após verificação.
- Um registro por país com episódio ficcional original, lugar, prato favorito regional, artista/tradição candidata e habilidade linguística contextualizada; sem frases obrigatórias ou alegação de visita atual. Não coletar mais dados pessoais nem gerar IA automaticamente para escolher registro. Contexto mínimo (1–2 fatos relevantes), slots determinísticos, cache local, sem enviar o atlas inteiro ou dados pessoais ao provedor. Preparar versões EN-GB/en-US/es-ES/es-MX e apoio conforme repertório real; hoje texto editorial PT. Conhecimento factual deve ser revisado em fontes locais/primárias, com URL/data/campo e status verified; evitar estereótipos, generalizações, territórios disputados, política, recomendações de viagem a áreas de conflito; país sem conteúdo aprovado tem fallback genérico.
- Revisão: fontes gerais abaixo são pontos de partida, não comprovação de cada linha. Para artista real, verificar associação cultural/nacionalidade e não alegar que Lexo o conheceu pessoalmente; nomes e gêneros podem ser partilhados por países. Não impor um único prato nacional. Se associação não for segura, deixar null. Curiosidades e humor devem ser localizados e adequados a idade/repertório; nenhuma visita real, coleta de dados de menores ou novo custo autorizados.

## Fontes consultadas e método
- ONU, lista de Estados membros: https://www.un.org/en/about-us/member-states ; observadores: https://www.un.org/en/about-us/non-member-states ; critério de cobertura consultado 10/12/2026.
- UNESCO, patrimônio mundial: https://whc.unesco.org/en/list ; patrimônio imaterial: https://ich.unesco.org/en/lists ; referências gerais para auditoria por país, não validação linha a linha.
- BR: Funarte, matrizes do forró e Luiz Gonzaga: https://www.gov.br/funarte/pt-br/assuntos/noticias/todas-noticias/funarte-celebra-13-de-dezembro-dia-nacional-do-forro-e-aniversario-de-luiz-gonzaga ; Recife/bolo de rolo: https://www.gov.br/turismo/pt-br/assuntos/ultimas-noticia/parabens-recife ; expressão informal nordestina 'eita': https://www.infopedia.pt/dicionarios/lingua-portuguesa/eita . Campos culturais principais de BR conferidos; a aventura é ficção, texto/locale e revisão humana pendentes.
- BS: https://www.bahamas.com/about/culture/bahamian-creole (Potter's Cay, conch salad, rake-and-scrape, Junkanoo); https://www.pbs.org/video/the-bahamas-raking-and-scraping-across-the-island-ojdeku/ (Stileet). Verificação parcial de campos, não da ficção.
- PT: https://www.visitportugal.com/pt-pt/content/no-pais-dos-azulejos ; https://www.visitportugal.com/pt-pt/content/tasting-fado ; https://www.visitportugal.com/pt-pt/content/fado-no-jardim-da-casa-de-am%C3%A1lia-rodrigues-7 . Verificação parcial de campos, não da ficção.


- KI, artista Juny B, ABC Pacific: https://www.abc.net.au/pacific/programs/nesia-daily/juny-b-teaches-nesia-daily-for-kiribati-language-week/105511360 .
- MH, Isaiah Kramer: https://marshallislandsjournal.com/yubok-zeah-join-joss-in-song/ .
- FM, Veronica Jean Pangelinan: https://www.tfbmicronesia.com/articles/2011/8/23/singersong-writer-veronica-jean-pangelinan.html (fonte inicial, confirmar vínculo e repertório).
- NR, Skylla: https://musicbrainz.org/artist/5cc8a217-7a75-4dad-a0cb-4c435ccf2e53/details (registro inicial colaborativo, NÃO suficiente para ativação).
- PW, Kendall Titiml: https://picrc.org/kendall-titiml-and-kelau-remeliik-set-to-perform-at-picrcs-23rd-anniversary-fundraising-gala-dinner/ .
- TV, Opetaia Foa'i: https://tevaka.com/te-vaka (ascendência Tokelau/Tuvalu, não afirmar que nasceu em Tuvalu).
- VU, Mantis: https://www.abc.net.au/about/media-centre/press-releases/vanuatu-hip-hop-artist-mantis-crowned-pacific-break-2025-winner/105898230 .
- TL, Ego Lemos: https://en.tatoli.tl/2023/03/29/pr-horta-will-appoint-ego-lemos-as-the-ambassador-to-attend-the-environmental-activities/08/ .
- TM, Sahy Jepbarov: https://turkmenistan.gov.tm/en/post/107570/traditions-bagshy-musicians-dating-back-centuries ; dutar: https://www.unesco.org/en/articles/dutar-making-craftsmanship-and-traditional-music-performing-art-combined-singing-was-inscribed .
- BN, Aziz Harun: https://en.wikipedia.org/wiki/Aziz_Harun (fonte inicial, substituir/confirmar com fonte independente antes de publicar).
As referências adicionais foram consultadas em 10/12/2026 e sustentam campos específicos, não verificam todas as tradições, pratos ou lugares. Os demais nomes são candidatos editoriais baseados em conhecimento geral, sujeitos a verificação de associação, repertório family-friendly e direitos; não alegar serem os artistas mais populares. KP permanece tradição musical sem nome individual, até fonte/revisão independente. VA usa coro, não cantor individual. Não forçar equivalência de artista individual em todos os territórios.

## Catálogo editorial (todas as linhas: draft, não publicar)

### África (54)
| Código | País | Lugar candidato | Comida favorita regional | Artista ou tradição musical candidata | Aventura ficcional e gancho linguístico |
|---|---|---|---|---|---|
| DZ | Argélia | Casbá de Argel | cuscuz | Khaled / raï | Desenhou uma rua em escadaria como se fosse uma escada musical; aprendeu a perguntar qual caminho sobe. |
| AO | Angola | Ilha de Luanda | muamba | Bonga / semba | Confundiu o compasso da música com o da bússola e pediu que repetissem os passos. |
| BJ | Benim | Abomey | amiwo | Angélique Kidjo | Tentou descrever os padrões de um tecido sem conhecer os nomes das cores. |
| BW | Botsuana | delta do Okavango | seswaa | Sereetsi & the Natives | Num passeio guiado, aprendeu a diferenciar perto, longe e do outro lado da água. |
| BF | Burquina Faso | Bobo-Dioulasso | riz gras | Victor Démé | Anotou o ritmo de uma melodia com pontos e descobriu como pedir para ouvir de novo. |
| BI | Burundi | lago Tanganica | ibiharage | Khadja Nin / tambores tradicionais | Contou as batidas de um tambor imaginando que eram sílabas e praticou números. |
| CV | Cabo Verde | Mindelo | cachupa | Cesária Évora / morna | Tentou escrever uma canção sobre saudade e descobriu que uma palavra pode carregar muitas lembranças. |
| CM | Camarões | Limbé | ndolé | Manu Dibango / makossa | Perguntou como se dizia folha e acabou desenhando uma página inteira de plantas. |
| CF | República Centro-Africana | Bangui | folhas de mandioca | Bibi Tanga / música de cordas e percussão | Aprendeu a pedir direções para voltar ao mercado sem depender do mapa. |
| TD | Chade | Ennedi | boule de cereais | Mounira Mitchala | Desenhou uma formação rochosa e praticou palavras para formas e tamanhos. |
| KM | Comores | Moroni | pilau | Nawal / música twarab | Aprendeu a descrever aromas enquanto tentava escolher uma lembrança para a mãe. |
| CG | República do Congo | Brazzaville | saka-saka | Les Bantous de la Capitale | Um ritmo de rumba fez sua cauda dançar antes de ele aprender os passos. |
| CD | República Democrática do Congo | Kinshasa | fumbwa | Papa Wemba / rumba congolesa | Tentou contar uma história no ritmo da música e precisou aprender a organizar frases. |
| DJ | Djibuti | lago Assal | skoudehkaris | Nima Djama / música somali e afar | Comparou tons da paisagem e aprendeu palavras para claro e escuro. |
| EG | Egito | Alexandria | koshari | Umm Kulthum | No café, descobriu que conseguir pedir uma refeição sozinho valia mais que decorar o cardápio inteiro. |
| GQ | Guiné Equatorial | Malabo | peixe com banana-da-terra | Las Hijas del Sol / música bubi e fang | Encontrou expressões diferentes em conversas e anotou que um país pode ter muitas línguas. |
| ER | Eritreia | Asmara | zigni com injera | Helen Meles / música tigrínia | Desenhou uma fachada e aprendeu a explicar onde uma janela ficava. |
| SZ | Essuatíni | vale de Ezulwini | sishwala | Bholoja / música de dança suázi | Tentou seguir uma sequência de passos e praticou primeiro, depois e por último. |
| ET | Etiópia | Lalibela | injera com lentilhas | Mulatu Astatke / ethio-jazz | Descobriu que repartir uma refeição podia ser uma ótima ocasião para aprender a oferecer e agradecer. |
| GA | Gabão | Libreville | peixe com molho de amendoim | Pierre-Claver Akendengué | Praticou como descrever a textura de uma folha e o som da chuva. |
| GM | Gâmbia | rio Gâmbia | domoda | Sona Jobarteh / kora mandinga | Aprendeu a fazer perguntas sobre uma história contada ao som de cordas. |
| GH | Gana | Kumasi | waakye | E. T. Mensah / highlife | Tentou descrever um padrão de tecido de olhos fechados e descobriu os limites do vocabulário de cores. |
| GN | Guiné | Conacri | arroz com molho de amendoim | Mory Kanté | Um músico fictício mostrou como a repetição ajudava tanto na música quanto nas palavras. |
| GW | Guiné-Bissau | ilhas Bijagós | caldo de mancarra | Super Mama Djombo | Anotou diferentes cumprimentos e praticou despedidas durante uma visita fictícia. |
| CI | Costa do Marfim | Grand-Bassam | attiéké | Alpha Blondy | Fez uma lista de compras tão comprida que aprendeu a pedir apenas o necessário. |
| KE | Quênia | Lamu | ugali | Sauti Sol | Descobriu que uma palavra de boas-vindas pode iniciar uma conversa inteira. |
| LS | Lesoto | Thaba Bosiu | papa | Tsepo Tshola / música de lesiba | Tentou desenhar as colinas com régua e aprendeu comparativos quando desistiu. |
| LR | Libéria | Monróvia | arroz jollof | Miatta Fahnbulleh / música de highlife liberiano | Praticou pedir uma porção menor e explicar que ainda queria experimentar outro prato. |
| LY | Líbia | Trípoli | bazeen | Ahmed Fakroun / música malouf | Anotou uma história de mercado e aprendeu a distinguir o que viu do que ouviu. |
| MG | Madagascar | avenida dos Baobás | romazava | Rossy | Desenhou árvores enormes com uma caneta minúscula e praticou adjetivos. |
| MW | Malaui | lago Malaui | nsima | Wambali Mkandawire / música de dança malauiana | Aprendeu a comparar dois desenhos do lago sem confundir tamanho e distância. |
| ML | Mali | Djenné | tiguadege na | Ali Farka Touré | Tentou imitar uma melodia no violão e aprendeu a dizer que precisava praticar mais. |
| MR | Mauritânia | Chinguetti | arroz com peixe | Dimi Mint Abba | Uma conversa sobre livros e caminhos inspirou sua lista de palavras para orientação. |
| MU | Maurício | Port Louis | dholl puri | Kaya / sega mauriciano | Aprendeu a perguntar os ingredientes de um lanche e acabou pedindo uma segunda porção. |
| MA | Marrocos | Fez | tajine de legumes | Nass El Ghiwane | Confundiu duas instruções de direção e descobriu a utilidade de confirmar o que ouviu. |
| MZ | Moçambique | Ilha de Moçambique | matapa | Mingas / marrabenta | Tentou desenhar uma casa e aprendeu a perguntar o significado de uma palavra nova. |
| NA | Namíbia | Sossusvlei | oshifima | The Dogg / música de damara punch | Comparou o tamanho das dunas e aprendeu que seu desenho não precisava estar em escala. |
| NE | Níger | Agadez | arroz com molho | Bombino | Guardou um ritmo na memória ao praticar verbos de movimento. |
| NG | Nigéria | Lagos | arroz jollof | Fela Kuti / afrobeat | Pediu que explicassem uma expressão outra vez e aprendeu a diferença entre ouvir e entender. |
| RW | Ruanda | lago Kivu | isombe | Cécile Kayirebwa / música de inanga | Praticou contar o que tinha feito naquele dia olhando o pôr do sol. |
| ST | São Tomé e Príncipe | São Tomé | calulu | África Negra | Aprendeu a descrever ingredientes e fez uma lista de palavras para cozinhar. |
| SN | Senegal | Saint-Louis | ceebu jën | Youssou N'Dour / mbalax | Tentou acompanhar um ritmo e descobriu que precisava começar devagar. |
| SC | Seicheles | Mahé | caril de legumes | Patrick Victor / moutya | Escreveu três palavras sobre o mar e depois aprendeu a transformá-las numa frase. |
| SL | Serra Leoa | Freetown | ensopado de folhas de mandioca | S. E. Rogie / palm-wine | Perguntou por uma canção e descobriu que a mesma melodia podia contar histórias diferentes. |
| SO | Somália | Mogadíscio | canjeero | Maryam Mursal / música de oud somali | Praticou perguntar como se pronuncia uma palavra num café fictício. |
| ZA | África do Sul | Cidade do Cabo | bobotie | Miriam Makeba | Aprendeu a perguntar qual idioma alguém prefere em vez de presumir pela aparência. |
| SS | Sudão do Sul | Juba | kisra | Emmanuel Jal / música de dança e percussão | Praticou nomes de objetos enquanto desenhava um mercado fictício. |
| SD | Sudão | ilha de Tuti | ful medames | Mohammed Wardi | Uma conversa ficcional sobre o rio ajudou a praticar de onde vem e para onde vai. |
| TZ | Tanzânia | Stone Town | pilau | Bi Kidude / taarab | Anotou uma saudação e aprendeu a responder de maneira apropriada ao contexto. |
| TG | Togo | Kpalimé | fufu | Bella Bellow | Desenhou folhas e aprendeu a pedir que alguém descrevesse uma cor com outras palavras. |
| TN | Tunísia | Sidi Bou Said | brik | Anouar Brahem | Confundiu o desenho de uma porta com o de uma janela e praticou descrições. |
| UG | Uganda | Jinja | matoke | Philly Lutaaya / música de kadongo kamu | Tentou contar uma história do rio em ordem e aprendeu conectores. |
| ZM | Zâmbia | Livingstone | nshima | Amayenge | Precisou perguntar duas vezes onde ficava a saída e ficou feliz ao conseguir voltar sozinho. |
| ZW | Zimbábue | Grande Zimbábue | sadza | Oliver Mtukudzi | Aprendeu a descrever pedras, formas e histórias sem adivinhar o significado delas. |

### Américas (35)
| Código | País | Lugar candidato | Comida favorita regional | Artista ou tradição musical candidata | Aventura ficcional e gancho linguístico |
|---|---|---|---|---|---|
| AG | Antígua e Barbuda | English Harbour | fungie e pepperpot | King Short Shirt / calipso e steelpan | Tentou desenhar um barco e praticou os nomes de suas partes. |
| AR | Argentina | Buenos Aires | empanadas | Mercedes Sosa / tango como tradição distinta | Quis aprender um passo de tango e descobriu que precisava compreender esquerda e direita. |
| BS | Bahamas | Potter's Cay, Nassau | conch salad | Stileet / rake-and-scrape | Aprendeu a pedir o prato e depois tentou desenhar o ritmo com setas; achou que o mapa estava dançando. |
| BB | Barbados | Bridgetown | cou-cou | Rihanna / spouge como tradição distinta | Praticou pedir comida para levar e descobriu como agradecer de várias maneiras. |
| BZ | Belize | San Ignacio | arroz e feijão com coco | Andy Palacio / punta garífuna | Aprendeu a perguntar qual língua seu interlocutor preferia antes de começar a conversa. |
| BO | Bolívia | Sucre | salteña | Los Kjarkas | Achou que tinha entendido as instruções de um instrumento e precisou pedir uma demonstração. |
| BR | Brasil | Recife | bolo de rolo | Luiz Gonzaga / baião | Tentou acompanhar o triângulo num forró, entrou fora do tempo e pediu que lhe ensinassem devagar; depois anotou a expressão informal 'eita'. |
| CA | Canadá | Québec | poutine | Céline Dion | Tentou fazer uma pergunta em francês e outra em inglês; aprendeu a pedir qual língua o interlocutor prefere. |
| CL | Chile | Valparaíso | pastel de choclo | Violeta Parra | Perdeu a conta das escadarias e descobriu como pedir uma direção mais simples. |
| CO | Colômbia | Cartagena | arepa | Carlos Vives / vallenato | Praticou descrever a cor das portas e acabou desenhando uma rua inteira no caderno. |
| CR | Costa Rica | Monteverde | gallo pinto | Debi Nova / música de marimba | Aprendeu que uma expressão como 'pura vida' depende do contexto; pediu exemplos. |
| CU | Cuba | Havana | moros y cristianos | Celia Cruz | Tentou acompanhar uma clave e descobriu como perguntar quando era sua vez. |
| DM | Dominica | Roseau | callaloo | WCK / bouyon | Desenhou uma folha enorme e praticou a diferença entre folha de planta e folha de papel. |
| DO | República Dominicana | Santo Domingo | mangú | Juan Luis Guerra / merengue | Confundiu o passo de dança com uma instrução de direção e pediu para repetirem. |
| EC | Equador | Cuenca | locro de papa | Julio Jaramillo | Aprendeu a explicar o tamanho de um chapéu sem apontar para ele. |
| SV | El Salvador | Suchitoto | pupusas | Álvaro Torres | Pediu uma pupusa e praticou como explicar o recheio que preferia. |
| GD | Granada | St George's | oil down | Black Wizard / calipso granadino | Tentou identificar aromas e aprendeu palavras para comparar sabores. |
| GT | Guatemala | Antigua Guatemala | pepián | Gaby Moreno / marimba como tradição distinta | Desenhou fachadas e praticou como perguntar sobre cores. |
| GY | Guiana | Georgetown | pepperpot | Eddy Grant / música chutney e calipso | Aprendeu a perguntar quanto tempo demora um preparo sem exigir receita completa. |
| HT | Haiti | Jacmel | diri ak djon djon | Emeline Michel / música compas | Tentou explicar o desenho de uma máscara e descobriu a utilidade de adjetivos simples. |
| HN | Honduras | Copán | baleada | Guillermo Anderson | Aprendeu a contar o que tinha visto antes de perguntar por uma história. |
| JM | Jamaica | Kingston | ackee e saltfish | Bob Marley / reggae | Descobriu que aprender uma expressão de uma canção exige conhecer seu contexto, não só traduzir palavra por palavra. |
| MX | México | Oaxaca | tlayuda | Lila Downs | Tentou pedir uma porção de um prato e aprendeu a explicar que queria experimentar um pouco primeiro. |
| NI | Nicarágua | Granada | gallo pinto | Carlos Mejía Godoy | Desenhou a praça e praticou como descrever algo à esquerda ou à direita. |
| PA | Panamá | Casco Antiguo | sancocho | Rubén Blades | Aprendeu a distinguir um relato de viagem de uma opinião sobre ele. |
| PY | Paraguai | Areguá | sopa paraguaia | Luis Alberto del Paraná / guarania | Descobriu que o nome de um prato não descreve necessariamente sua consistência. |
| PE | Peru | Cusco | causa limeña | Chabuca Granda | Aprendeu a perguntar o significado de um topônimo em vez de tentar adivinhá-lo. |
| KN | São Cristóvão e Névis | Basseterre | goat water | King Ellie Matt / calipso de São Cristóvão e Névis | Comparou dois mapas de ilhas e aprendeu palavras para travessias. |
| LC | Santa Lúcia | Soufrière | green fig and saltfish | Ronald 'Boo' Hinkson / música kwadril | Desenhou os Pitons e praticou comparativos de altura. |
| VC | São Vicente e Granadinas | Kingstown | fruta-pão assada | Kevin Lyttle / soca | Tentou descrever o sabor de uma comida nova usando três adjetivos. |
| SR | Suriname | Paramaribo | pom | Lieve Hugo / música kaseko | Descobriu que havia mais de uma língua na conversa e perguntou qual usar. |
| TT | Trinidad e Tobago | Port of Spain | doubles | Mighty Sparrow / calipso | Aprendeu a perguntar quantas porções queria enquanto contava batidas de steelpan. |
| US | Estados Unidos | Nova Orleans | beignets | Louis Armstrong / jazz | Pediu uma explicação sobre improvisação e tentou inventar uma frase com as palavras que já conhecia. |
| UY | Uruguai | Colônia do Sacramento | chivito | Jorge Drexler / candombe como tradição distinta | Aprendeu a explicar o que gostava numa música antes de tentar recomendar outra. |
| VE | Venezuela | Mérida | arepa | Simón Díaz | Tentou lembrar um verso inventado e acabou praticando palavras de paisagem. |

### Ásia (48)
| Código | País | Lugar candidato | Comida favorita regional | Artista ou tradição musical candidata | Aventura ficcional e gancho linguístico |
|---|---|---|---|---|---|
| AF | Afeganistão | Herat | qabuli palaw | Ahmad Zahir | Desenhou um motivo geométrico e aprendeu a perguntar sobre a forma e a origem de um desenho. |
| AM | Armênia | Garni | lavash | Djivan Gasparyan / duduk | Aprendeu a descrever o som suave de um instrumento sem precisar saber seu nome. |
| AZ | Azerbaijão | cidade antiga de Baku | plov | Alim Qasimov / mugham | Praticou escutar uma melodia e explicar o que sentiu com frases simples. |
| BH | Bahrein | Muharraq | machboos | Khalid Al Shaikh / música de fidjeri | Escreveu palavras sobre barcos e aprendeu a perguntar como uma tradição era praticada. |
| BD | Bangladesh | Sonargaon | bhuna khichuri | Runa Laila | Praticou perguntar as cores e os materiais de um tecido antes de desenhá-lo. |
| BT | Butão | Paro | ema datshi | Jigme Drukpa / música de zhungdra | Aprendeu a pedir uma explicação para um símbolo que não compreendia. |
| BN | Brunei | Kampong Ayer | ambuyat | Aziz Harun / música de hadrah | Tentou descrever uma casa sobre a água e praticou preposições. |
| KH | Camboja | Siem Reap | amok | Sinn Sisamouth | Desenhou uma silhueta arquitetônica e aprendeu a fazer perguntas respeitosas sobre histórias. |
| CN | China | Chengdu | mapo tofu | Lang Lang / erhu como tradição distinta | Aprendeu a pedir que repetissem uma palavra e percebeu que a pronúncia muda o que se entende. |
| CY | Chipre | Pafos | halloumi | Michalis Hatzigiannis / música de laouto | Comparou dois lanches e descobriu como dizer que gostava dos dois. |
| GE | Geórgia | Tbilisi | khachapuri | Nino Katamadze / canto polifônico georgiano | Tentou cantar uma parte de uma melodia e aprendeu a ouvir antes de responder. |
| IN | Índia | Jaipur | dosa | A. R. Rahman | Perguntou qual língua alguém preferia e anotou que não existe uma única experiência linguística indiana. |
| ID | Indonésia | Yogyakarta | nasi goreng | Anggun / gamelão | Descobriu que podia acompanhar um ritmo aos poucos e aprendeu a pedir uma demonstração. |
| IR | Irã | Isfahan | ghormeh sabzi | Mohammad-Reza Shajarian | Tentou reproduzir um padrão de azulejo e praticou como descrever simetria. |
| IQ | Iraque | Bagdá | masgouf | Munir Bashir / oud | Anotou palavras sobre instrumentos e aprendeu a pedir exemplos de uso. |
| IL | Israel | Haifa | falafel | Idan Raichel | Praticou perguntar que idioma usar e comparar sabores sem atribuir um prato a uma única cultura. |
| JP | Japão | Kanazawa | onigiri | Joe Hisaishi | Tentou dobrar um papel para fazer um marcador de páginas e aprendeu a seguir instruções em ordem. |
| JO | Jordânia | Petra | mansaf | Omar Al-Abdallat / música de rababa | Aprendeu a descrever a cor de uma pedra e fazer perguntas sobre seu desenho. |
| KZ | Cazaquistão | Almaty | baursak | Dimash Qudaibergen / dombra | Tentou tocar duas notas e aprendeu a explicar o que sabia e o que ainda não sabia fazer. |
| KW | Kuwait | Cidade do Kuwait | machboos | Nawal El Kuwaitia / música sawt | Desenhou torres e praticou comparar alturas. |
| KG | Quirguistão | lago Issyk-Kul | beshbarmak | Salamat Sadikova / música de komuz | Aprendeu a pedir para ouvir uma história mais devagar. |
| LA | Laos | Luang Prabang | larb | Alexandra Bounxouei / música de khaen | Tentou explicar um prato e aprendeu palavras para sabores frescos e picantes. |
| LB | Líbano | Biblos | manakish | Fairuz | Descobriu que uma canção podia ser um bom ponto de partida para perguntar sobre lembranças. |
| MY | Malásia | George Town | nasi lemak | Siti Nurhaliza | Praticou explicar os ingredientes de que gostava e perguntar quais estavam no prato. |
| MV | Maldivas | Malé | mas huni | Unoosha / boduberu | Aprendeu a contar batidas de tambor e a perguntar quando devia começar. |
| MN | Mongólia | Ulaanbaatar | buuz | The Hu / música de morin khuur | Tentou descrever um som com desenhos e depois aprendeu adjetivos. |
| MM | Mianmar | Bagan | mohinga | Sai Htee Saing / música de saung | Praticou distinguir o que queria comer daquilo que já tinha comido. |
| NP | Nepal | Bhaktapur | momo | Narayan Gopal / música de madal | Aprendeu a explicar quantas unidades queria sem recorrer a gestos. |
| KP | Coreia do Norte | Pyongyang | naengmyeon | música de kayagum | Num cenário ficcional sem comentário político, praticou descrever se um prato era frio ou quente. |
| OM | Omã | Nizwa | shuwa | Salim Rashid Suri / música de al-razha | Aprendeu a pedir informações sobre o caminho num mercado fictício. |
| PK | Paquistão | Lahore | biryani | Nusrat Fateh Ali Khan / qawwali | Praticou pedir uma explicação respeitosa para uma expressão que ouviu. |
| PS | Palestina | Belém | musakhan | Rim Banna / música de oud e dabke | Aprendeu a perguntar sobre um padrão bordado e a descrever cores; relato ficcional sem alegação de situação atual. |
| PH | Filipinas | Vigan | adobo | Lea Salonga | Perguntou qual idioma seu interlocutor usava e praticou como oferecer ajuda. |
| QA | Catar | Souq Waqif, Doha | machboos | Fahad Al Kubaisi / música de oud | Aprendeu a pedir uma quantidade pequena e descrever aromas. |
| SA | Arábia Saudita | AlUla | kabsa | Mohammed Abdu | Desenhou as formas da paisagem e praticou comparações simples. |
| SG | Singapura | Joo Chiat | arroz com frango hainanês | Stefanie Sun | Descobriu que não precisava presumir o idioma de alguém para conseguir pedir uma refeição. |
| KR | Coreia do Sul | Jeonju | bibimbap | IU | Aprendeu a pedir explicações sobre um cumprimento antes de usá-lo. |
| LK | Sri Lanka | Galle | hoppers | W. D. Amaradeva / música baila | Praticou explicar a diferença entre querer uma refeição e querer um lanche. |
| SY | Síria | Damasco | muhammara | Sabah Fakhri | Num mercado fictício, praticou descrever um objeto decorativo sem presumir sua origem. |
| TJ | Tajiquistão | Dushanbe | qurutob | Daler Nazarov / música de shashmaqom | Aprendeu a perguntar o nome de um instrumento e a comparar seu som com outro. |
| TH | Tailândia | Chiang Mai | khao soi | Thongchai McIntyre / música luk thung | Pediu um prato menos picante e aprendeu a explicar o que queria. |
| TL | Timor-Leste | Díli | batar da'an | Ego Lemos / tebedai como dança | Perguntou por palavras em tétum e português sem presumir que todos usavam as duas línguas. |
| TR | Turquia | İzmir | gözleme | Barış Manço | Tentou desenhar a forma de um pão e aprendeu a pedir instruções de preparo. |
| TM | Turcomenistão | Merv | plov | Sahy Jepbarov / música de dutar | Aprendeu a descrever um desenho geométrico e a pedir outro exemplo. |
| AE | Emirados Árabes Unidos | Sharjah | harees | Hussain Al Jassmi / música de oud | Praticou como perguntar de onde vinha um objeto sem presumir a origem do interlocutor. |
| UZ | Uzbequistão | Samarcanda | plov | Yulduz Usmonova / música de shashmaqom | Desenhou um mosaico e praticou palavras para formas e cores. |
| VN | Vietnã | Hoi An | cao lầu | Trịnh Công Sơn | Tentou desenhar lanternas e aprendeu a descrever diferenças de tamanho. |
| YE | Iêmen | Sana'a | saltah | Ahmed Fathi / música de Sana'a | Num cenário ficcional sem instrução de viagem real, desenhou janelas e aprendeu a descrevê-las. |

### Europa (44)
| Código | País | Lugar candidato | Comida favorita regional | Artista ou tradição musical candidata | Aventura ficcional e gancho linguístico |
|---|---|---|---|---|---|
| AL | Albânia | Berat | byrek | Vaçe Zela / música iso-polifônica | Aprendeu a comparar duas casas desenhadas no caderno. |
| AD | Andorra | Ordino | escudella | Anonymous (banda andorrana) / música de sardana | Praticou perguntar qual caminho seguia para uma aldeia fictícia. |
| AT | Áustria | Salzburgo | apfelstrudel | Wolfgang Amadeus Mozart | Tentou cantarolar uma melodia enquanto aprendia números e se perdeu no compasso. |
| BY | Belarus | Nesvizh | draniki | Pesniary / música de tsymbaly | Desenhou uma torre e aprendeu a distinguir largo, alto e pequeno. |
| BE | Bélgica | Gante | waffle | Stromae | Descobriu que perguntar qual língua alguém prefere é melhor do que adivinhar. |
| BA | Bósnia e Herzegovina | Mostar | burek | Amira Medunjanin / sevdalinka | Aprendeu a descrever uma ponte e pedir orientação para chegar ao outro lado. |
| BG | Bulgária | Plovdiv | banitsa | Valya Balkanska / música de gaida | Tentou acompanhar uma dança e praticou números em grupos diferentes. |
| HR | Croácia | Split | soparnik | Oliver Dragojević / música klapa | Praticou distinguir cantar sozinho de cantar em grupo. |
| CZ | Chéquia | Brno | koláče | Antonín Dvořák | Aprendeu a pedir um doce e perguntar o que havia dentro. |
| DK | Dinamarca | Odense | smørrebrød | Agnes Obel | Tentou criar uma história curta a partir de três palavras conhecidas. |
| EE | Estônia | Tallinn | kama | Arvo Pärt | Descobriu que pausas também ajudam a escutar e compreender uma frase. |
| FI | Finlândia | Turku | karjalanpiirakka | Jean Sibelius | Aprendeu a descrever um lugar tranquilo e a comparar sons. |
| FR | França | Lyon | crêpe | Édith Piaf | Pediu uma crêpe e praticou como solicitar algo com cortesia sem decorar a conversa inteira. |
| DE | Alemanha | Lübeck | pretzel | Nena | Tentou dizer uma palavra composta e descobriu como separá-la em partes de sentido. |
| GR | Grécia | Nafplio | spanakopita | Mikis Theodorakis | Praticou palavras para formas ao desenhar uma coluna. |
| VA | Santa Sé / Cidade do Vaticano | Museus Vaticanos | gelato de tradição italiana, sem alegar prato nacional | Coro da Capela Sistina (conjunto, não cantor individual) / canto gregoriano, tradição sacra | Aprendeu a observar uma obra de arte e a perguntar seu significado sem interromper os outros. |
| HU | Hungria | Pécs | gulyás | Béla Bartók | Tentou copiar um ritmo e descobriu que aprender aos poucos funciona melhor. |
| IS | Islândia | Akureyri | skyr | Björk | Desenhou a paisagem e praticou adjetivos para frio, vento e luz. |
| IE | Irlanda | Galway | soda bread | The Chieftains | Aprendeu a pedir para ouvir uma história outra vez e a contar o que entendeu. |
| IT | Itália | Bolonha | tagliatelle al ragù | Lucio Dalla | Aprendeu a perguntar o que vinha no prato e tentou desenhar o formato da massa. |
| LV | Letônia | Riga | ervilhas cinzentas com bacon | Brainstorm / Prāta Vētra / música de kokle | Praticou como descrever um padrão numa luva. |
| LI | Liechtenstein | Vaduz | käsknöpfle | Al Walser / música coral alpina | Tentou comparar dois caminhos num mapa pequeno e aprendeu a pedir confirmação. |
| LT | Lituânia | Trakai | cepelinai | Mikalojus Konstantinas Čiurlionis | Desenhou formas e cores e descobriu como explicar uma impressão. |
| LU | Luxemburgo | Echternach | gromperekichelcher | Camillo Felgen / música coral e bandas locais | Praticou perguntar em que língua devia fazer sua pergunta. |
| MT | Malta | Mdina | pastizzi | Ira Losco / música għana | Aprendeu a pedir um lanche e depois tentou explicar seu sabor. |
| MD | Moldávia | Orheiul Vechi | mămăligă | Zdob și Zdub / música de nai | Tentou imitar o som de um instrumento e aprendeu a pedir que tocassem mais devagar. |
| MC | Mônaco | Monaco-Ville | barbagiuan | Léo Ferré, nascido em Mônaco | Desenhou uma escadaria e aprendeu a diferenciar subir e descer. |
| ME | Montenegro | Kotor | kačamak | Sergej Ćetković / música de gusle | Praticou contar uma história na ordem em que as coisas aconteceram. |
| NL | Países Baixos | Delft | stroopwafel | Caro Emerald | Desenhou um azulejo e tentou explicar o desenho sem apontar. |
| MK | Macedônia do Norte | Ohrid | tavče gravče | Toše Proeski | Aprendeu a descrever um lago e a perguntar sobre a música que ouviu. |
| NO | Noruega | Bergen | waffle norueguesa | Edvard Grieg | Tentou desenhar montanhas em três tamanhos e praticou comparativos. |
| PL | Polônia | Cracóvia | pierogi | Frédéric Chopin | Aprendeu a pedir uma porção e explicar de que recheio gostava. |
| PT | Portugal | Lisboa, Museu Nacional do Azulejo | pastel de nata | Amália Rodrigues / fado | Desenhou um azulejo no caderno e aprendeu a perguntar por um pastel para levar; passou a distinguir levar e comer ali. |
| RO | Romênia | Sibiu | sarmale | Maria Tănase | Praticou descrever uma receita que ouviu sem inventar ingredientes. |
| RU | Rússia | Kazan | blini | Piotr Ilitch Tchaikovsky | Tentou contar uma história ao som de uma melodia e aprendeu conectores. |
| SM | San Marino | Monte Titano | piadina | Little Tony (cidadania san-marinesa; verificar associação) / música de banda e coral | Contou torres num desenho e praticou números ordinais. |
| RS | Sérvia | Novi Sad | gibanica | Željko Joksimović / música de tamburica | Aprendeu a pedir uma explicação de um ritmo que não conseguia acompanhar. |
| SK | Eslováquia | Banská Štiavnica | bryndzové halušky | Marika Gombitová / música de fujara | Desenhou um instrumento e praticou palavras para longo e curto. |
| SI | Eslovênia | Bled | potica | Slavko Avsenik | Aprendeu a descrever um caminho ao redor de um lago. |
| ES | Espanha | Córdoba | salmorejo | Paco de Lucía / flamenco | Tentou acompanhar palmas e descobriu como pedir que demonstrassem mais devagar. |
| SE | Suécia | Uppsala | kanelbulle | ABBA | Aprendeu a perguntar se alguém queria tomar uma pausa para um café. |
| CH | Suíça | Berna | rösti | Stephan Eicher / música de alphorn | Descobriu que podia perguntar qual idioma alguém prefere, mesmo dentro da mesma cidade. |
| UA | Ucrânia | Lviv | varenyky | Jamala / bandura como tradição distinta | Num café ficcional, aprendeu a comparar recheios e agradecer uma explicação. |
| GB | Reino Unido | York | scone | The Beatles | Aprendeu que uma mesma palavra pode ter mais de uma pronúncia legítima e pediu exemplos. |

### Oceania (14)
| Código | País | Lugar candidato | Comida favorita regional | Artista ou tradição musical candidata | Aventura ficcional e gancho linguístico |
|---|---|---|---|---|---|
| AU | Austrália | Hobart | lamington | Kylie Minogue | Tentou explicar a textura de um doce e praticou como descrever preferências. |
| FJ | Fiji | Levuka | kokoda | George 'Fiji' Veikoso / música de meke | Aprendeu a perguntar como se cumprimenta alguém com respeito. |
| KI | Kiribati | Tarawa | peixe com coco | Juny B / música e dança kiribatianas | Desenhou a linha do mar e praticou palavras para direção e distância. |
| MH | Ilhas Marshall | Majuro | fruta-pão | Isaiah 'Zeah' Kramer / música vocal marshallesa | Praticou explicar o caminho entre dois pontos desenhados no caderno. |
| FM | Micronésia | Pohnpei | taro com coco | Veronica Jean Pangelinan (verificar vínculo de nascimento/residência) / música de canto comunitário | Aprendeu a comparar materiais de dois objetos e pedir confirmação. |
| NR | Nauru | lagoa Buada | peixe com coco | Skylla (candidata, fonte inicial fraca) / música vocal nauruana | Tentou descrever uma paisagem sem conhecer todas as palavras e pediu ajuda. |
| NZ | Nova Zelândia | Rotorua | pavlova, tradição partilhada com Austrália | Lorde / waiata como tradição distinta | Aprendeu a perguntar a pronúncia correta de um nome de lugar antes de repeti-lo. |
| PW | Palau | Koror | taro | Kendall Titiml / música e dança palauanas | Praticou explicar a diferença entre uma ilha e um conjunto de ilhas. |
| PG | Papua-Nova Guiné | Goroka | mumu | George Telek / música de kundu | Descobriu a importância de perguntar qual língua alguém prefere num lugar de grande diversidade linguística. |
| WS | Samoa | Apia | palusami | Lole Usoalii / música de siva | Tentou descrever uma sequência de movimentos e aprendeu primeiro e depois. |
| SB | Ilhas Salomão | Honiara | batata-doce com coco | Sharzy / música de flautas de Pã | Aprendeu a comparar sons graves e agudos com exemplos. |
| TO | Tonga | Nuku'alofa | lu pulu | Queen Sālote (compositora histórica) / música de lakalaka | Praticou contar uma história em etapas, sem esquecer o final. |
| TV | Tuvalu | Funafuti | pulaka | Opetaia Foa'i (ascendência Tokelau/Tuvalu; não presumir nascimento) / música de fatele | Desenhou uma pequena ilha e aprendeu a perguntar onde ficava um lugar. |
| VU | Vanuatu | Port Vila | laplap | Mantis / música de tamtam | Aprendeu a perguntar por um ingrediente e a descrever uma textura. |

## Ganchos culturais e humor — exemplos editoriais com fonte
- BR: o exemplo histórico "é verdade esse bilete" foi recusado por Gui como referência padrão em 10/12/2026; não utilizar no runtime nem assumir que seja conhecido. Origem documentada não implica reconhecimento pelo público. "Eita" é interjeição informal, não meme; verificar contexto regional e público. A brincadeira sobre mapa e bolo é humor original e pode existir sem meme externo.
- PT: 'fixe', expressão informal de satisfação/concordância, https://dicionario.priberam.org/fixe . Lexo poderia brincar que desenhar o azulejo foi fixe, mas desenhar um pastel sem comê-lo foi muito difícil. Não presumir que todo português fala assim.
- BS: Junkanoo e rake-and-scrape, https://www.bahamas.com/activity/junkanoo/home.html e fonte de cultura acima. Piada original: a bússola apontava para o ritmo, não para o norte. Não chamar isso de meme local.
Cada país tem gancho cultural potencial na tabela; memes específicos restantes não foram pesquisados individualmente e ficam sem preenchimento até revisão. Não usar referência só por ser popular nem assumir familiaridade. Todos os exemplos ainda precisam de adaptação/validação por nível e locale.

## Etapa de revisão posterior (parte 3/4, antes de ativar)
1. Conferir cobertura contra seletor real de países/territórios, IDs únicos, campos não vazios e tratamento de país desconhecido. Não alterar país de uma conta sem ação do aluno.
2. Verificar cada campo por fonte local/oficial ou referência independente adequada, registrar URL/data e adaptar texto EN/ES/variantes. Acrescentar um meme/expressão realmente documentado apenas quando adequado e reconhecível pelo público pretendido; se não houver evidência, deixar vazio e usar humor autoral. A constituição exige interface compreensível por 8–9 anos, mas o piloto de memória é adulto; não inferir idade/interesse por país nem prometer conteúdo infantil. Acrescentar artista identificado nas linhas com tradição genérica. Não preencher lacuna por alucinação. Revisão humana local quando possível.
3. Testar consistência de gostos globais e regionais, troca de país, país não selecionado, recusa de personalização, pergunta sobre país diferente, nível insuficiente, nomes próprios, spoofing de prompt e ausência de IA. Só conteúdo aprovado entra na seleção; fallback autoral sem custo marginal.

## Etapa 3 — estrutura e localização
O índice estruturado editorial [travel-draft.json](../../curriculum/lexo/travel-draft.json) contém as mesmas 195 entradas em registros por ISO alpha-2 e campo; todos draft, nenhum importado pelo prompt ou liberado a aluno. O arquivo Markdown permanece fonte editorial nesta fase; a geração do índice deve ser repetida após edição. Para PT-BR, guardar expressão locativa completa por locale/código (no Brasil, em Portugal, nas Bahamas, nos Estados Unidos); nunca concatenar 'em '+nome do país. Se ausência de revisão gramatical, usar frase neutra ('nessa viagem') ou omitir o país. Localização de nomes, gramática, fontes e reconhecimento cultural precisam de curadoria; não substituir isso por IA a cada resposta. O catálogo de 195 países não abrange todos os territórios ISO disponíveis no onboarding; complementar sem fazer alegações políticas. [Entrega Etapa 3](../technical/PERSONALISATION_STAGE_3.md).
O [seletor de viagem server-side](../../supabase/functions/native-ai-pilot/travel-canon.ts) contém somente índice ISO, consultas explícitas e mapa vazio de fatos verificados. Seleciona código/campo/locale/revisão; fallback local estável se ainda não publicado. Não lê os rascunhos nem manda atlas ao modelo. Preferência de país por perfil só quando autorizada e inequívoca; ligação com perfil pendente. Teste sintético não publica o registro.
