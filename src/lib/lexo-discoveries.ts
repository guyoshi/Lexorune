// Optional cultural discoveries: original, authored, never assessment or a mastery claim.
// Thresholds are stage approvals, not CEFR levels. Shared entries are deliberately variant-neutral.
export type Discovery={id:string;min:number;phrase:string;region:string;meaning:readonly [string,string];lexo:readonly [string,string]};
const d=(id:string,min:number,phrase:string,region:string,pt:string,en:string,ptJoke:string,enJoke:string):Discovery=>({id,min,phrase,region,meaning:[pt,en],lexo:[ptJoke,enJoke]});
const english=[
 d("no-worries",1,"No worries!","en","Sem problema! De nada, em situações informais.","No problem! An informal reply to thanks or an apology.","Minha cauda não se preocupa com pouca coisa. Só com a falta de biscoitos.","My tail doesn't worry about little things. Only a biscuit shortage."),
 d("hang-on",2,"Hang on a sec.","en","Espera um segundinho. Informal.","Wait a moment. Informal.","Não precisa pendurar nada. Nem a mochila!","No need to hang anything up. Not even your backpack!"),
 d("piece-of-cake",4,"A piece of cake.","en","Algo muito fácil; não é literalmente um pedaço de bolo.","Something very easy, not literally cake.","Infelizmente, não vem com cobertura.","Sadly, it doesn't come with icing."),
 d("spill-beans",7,"Spill the beans.","en","Contar um segredo ou revelar uma informação.","Reveal a secret or information.","Os feijões estão inocentes. O segredo, nem tanto.","The beans are innocent. The secret, less so."),
 d("under-weather",9,"Under the weather.","en","Sentir-se um pouco indisposto.","Feel a little unwell.","Não é preciso ficar debaixo de uma nuvem.","No need to stand underneath a cloud."),
 d("break-ice",12,"Break the ice.","en","Deixar uma conversa menos constrangedora.","Make a social encounter less awkward.","Uma piada basta. Não traga um martelo.","A joke will do. Don't bring a hammer.")
];
const british=[
 d("cheers",1,"Cheers!","en-GB","Valeu! Também serve para agradecer informalmente, além de brindar.","An informal thank-you, as well as a toast.","Nem sempre precisa de um copo na mão!","You don't always need a glass in your hand!"),
 d("fancy",3,"Fancy a cuppa?","en-GB","Quer uma xícara de chá? Cuppa é uma forma informal de dizer cup of tea.","Would you like a cup of tea? Cuppa is informal.","Eu aceito, mas a minha xícara precisa caber no focinho.","I'll have one, but the cup must fit my snout."),
 d("chuffed",5,"I'm chuffed!","en-GB","Estou muito satisfeito ou feliz. Informal.","I'm very pleased. Informal British usage.","Minha cauda está em modo comemoração.","My tail is in celebration mode."),
 d("knackered",8,"I'm knackered.","en-GB","Estou exausto. Muito informal.","I'm exhausted. Very informal.","Até uma raposa exploradora precisa de uma soneca.","Even an exploring fox needs a nap."),
 d("bobs",11,"Bob's your uncle!","en-GB","E pronto! Usado informalmente depois de explicar algo simples.","And there you have it! Informal, often after instructions.","Não faço ideia de quem é Bob. Mas deu certo!","I've no idea who Bob is. But it worked!")
];
const american=[
 d("you-bet",1,"You bet!","en-US","Com certeza! Também pode responder a um agradecimento, informalmente.","Certainly! Also an informal reply to thanks.","Não precisa apostar nenhuma moeda.","No coins need changing hands."),
 d("whats-up",3,"What's up?","en-US","E aí? Cumprimento informal, nem sempre pede uma resposta detalhada.","An informal greeting, often not asking for a detailed answer.","Não precisa procurar nada no teto.","No need to look at the ceiling."),
 d("rain-check",5,"Take a rain check.","en-US","Deixar um convite para outra ocasião.","Postpone accepting an invitation.","Mesmo que esteja fazendo sol!","Even when the sun is shining!"),
 d("ballpark",8,"A ballpark figure.","en-US","Uma estimativa aproximada.","A rough estimate.","Nenhuma bola foi utilizada nesta conta.","No baseballs were used in this calculation."),
 d("hit-road",11,"Hit the road.","en-US","Pegar a estrada, partir. Também usado em outras variedades.","Set off; also used in other varieties.","Não bata na estrada. Ela não tem culpa.","Don't actually hit the road. It did nothing wrong.")
];
const spanish=[
 d("de-nada",1,"¡De nada!","es","De nada! Uma resposta ao agradecimento.","You're welcome! A reply to thanks.","Nada de nada? Mas eu trouxe um sorriso.","Nothing at all? I did bring a smile."),
 d("no-pasa",2,"No pasa nada.","es","Tudo bem, sem problema; tranquiliza alguém.","It's all right, no problem; reassures someone.","Minha bússola caiu. No pasa nada!","I dropped my compass. No pasa nada!"),
 d("dar-mano",4,"Echar una mano.","es","Dar uma ajuda a alguém.","Give someone a hand.","No meu caso, seria uma patinha.","In my case, it would be a little paw."),
 d("costar-ojo",7,"Costar un ojo de la cara.","es","Custar muito caro.","Be very expensive.","Ainda bem que posso guardar meus dois olhos coloridos.","Good thing I can keep both of my colourful eyes."),
 d("estar-nubes",9,"Estar en las nubes.","es","Estar distraído, com a cabeça nas nuvens.","Be distracted or daydreaming.","Eu prefiro as nuvens com formato de biscoito.","I prefer biscuit-shaped clouds."),
 d("pan-comido",12,"Ser pan comido.","es","Ser muito fácil.","Be a piece of cake.","Pão, bolo… idiomas dão fome.","Bread, cake… languages make me hungry.")
];
const spain=[
 d("vale",1,"¡Vale!","es-ES","Tá bom! Usado para concordar, muito comum na Espanha.","OK! Very common in Spain.","Pronto, uma palavra e a aventura segue.","One word and we're off."),
 d("guay",3,"¡Qué guay!","es-ES","Que legal! Informal.","How cool! Informal.","Minha cauda aprova essa descoberta.","My tail approves this discovery."),
 d("mola",5,"¡Mola!","es-ES","É muito legal! Informal.","It's cool! Informal.","Não estou falando de uma mola de metal.","No metal springs involved."),
 d("flipar",8,"¡Estoy flipando!","es-ES","Estou impressionado ou sem acreditar. Muito informal.","I'm amazed or can't believe it. Very informal.","Meus olhos ficaram ainda maiores!","My eyes have got even bigger!"),
 d("enrollarse",11,"Enrollarse.","es-ES","Em certos contextos informais, falar demais ou se alongar.","In some informal contexts, to ramble or go on at length.","Eu poderia explicar por horas… melhor não.","I could explain for hours… perhaps not.")
];
const mexico=[
 d("orale",1,"¡Órale!","es-MX","Pode expressar surpresa, incentivo ou concordância, conforme o tom. Informal.","Can express surprise, encouragement or agreement, depending on tone. Informal.","Uma palavrinha com vários poderes!","One little word with several powers!"),
 d("mande",3,"¿Mande?","es-MX","Forma comum e cortês de pedir que alguém repita, ou responder quando chamado.","A common polite way to ask someone to repeat or respond when called.","Minhas orelhas estavam ocupadas ouvindo o mar.","My ears were busy listening to the sea."),
 d("que-padre",5,"¡Qué padre!","es-MX","Que legal! Informal.","How cool! Informal.","Nenhum pai precisa aparecer nesta cena.","No father needs to appear in this scene."),
 d("aguas",8,"¡Aguas!","es-MX","Cuidado! Aviso informal.","Watch out! Informal warning.","Não necessariamente tem água por perto.","There needn't be any water nearby."),
 d("echar-ganas",11,"¡Échale ganas!","es-MX","Vai com tudo! Incentivo informal para se esforçar.","Give it your best! Informal encouragement.","Eu incentivo. A cauda faz a torcida.","I'll encourage you. My tail will cheer.")
];
export function discoveriesFor(target:string,completed:number):Discovery[]{const regional:Record<string,Discovery[]>={"en-GB":british,"en-US":american,"es-ES":spain,"es-MX":mexico};if(!regional[target])return [];return [...(target.startsWith("en-")?english:spanish),...regional[target]].filter(x=>completed>=x.min);}
export function discoveryText(entry:Discovery,locale:string){const i=locale==="en-GB"?1:0;return entry.meaning[i]+" "+entry.lexo[i];}
