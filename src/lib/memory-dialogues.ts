// Authored conversational localisation. Personal preferences are not proficiency evidence.
type Text=readonly [string,string,string];
export type MemoryPresentation="bilingual"|"target";
export const memoryOptions:Readonly<Record<string,Text>>={
 games:["Jogar","Playing games","Jugar"],films:["Cinema","Films","Cine"],travel:["Viajar","Travelling","Viajar"],nature:["Natureza","Nature","Naturaleza"],food:["Gastronomia","Food","Gastronomía"],sport:["Esportes","Sports","Deportes"],reading:["Ler","Reading","Leer"],
 fantasy:["Fantasia","Fantasy","Fantasía"],adventure:["Aventura","Adventure","Aventura"],strategy:["Estratégia","Strategy","Estrategia"],cities:["Cidades","Cities","Ciudades"],parks:["Parques","Parks","Parques"],local_food:["Comida local","Local food","Comida local"],team_sport:["Esportes coletivos","Team sports","Deportes de equipo"],stories:["Histórias","Stories","Historias"],
 study:["Estudar","Studying","Estudiar"],music:["Ouvir música","Listening to music","Escuchar música"],languages:["Idiomas","Languages","Idiomas"],technology:["Tecnologia","Technology","Tecnología"],art:["Arte","Art","Arte"],instruments:["Instrumentos","Instruments","Instrumentos"],singing:["Cantar","Singing","Cantar"],
 car:["Carro","Car","Coche"],train:["Trem","Train","Tren"],plane:["Avião","Plane","Avión"],boat:["Barco","Boat","Barco"],walk:["A pé","On foot","A pie"]
};
const texts:Readonly<Record<string,Text>>={
 interest:["O que você gosta de fazer no seu tempo livre?","What do you enjoy doing in your free time?","¿Qué te gusta hacer en tu tiempo libre?"],
 detail:["E de qual tipo você gosta mais?","And what kind do you like most?","¿Y qué tipo te gusta más?"],
 travelDetail:["E o que você mais gosta nas viagens?","And what do you enjoy most about travelling?","¿Y qué es lo que más te gusta de viajar?"],
 travel:["Qual lugar você sonha conhecer?","Which place do you dream of visiting?","¿Qué lugar sueñas con visitar?"],
 reading:["Que livro ou história você adora?","Which book or story do you love?","¿Qué libro o historia te encanta?"],
 games:["Qual jogo você adora?","Which game do you love?","¿Qué juego te encanta?"],
 films:["Qual filme ou série você adora?","Which film or series do you love?","¿Qué película o serie te encanta?"],
 sport:["Que esporte ou equipe você acompanha?","Which sport or team do you follow?","¿Qué deporte o equipo sigues?"],
 food:["Que prato você adora?","Which dish do you love?","¿Qué plato te encanta?"],
 nature:["Que lugar na natureza você gostaria de conhecer?","Which place in nature would you like to visit?","¿Qué lugar en la naturaleza te gustaría visitar?"],
 study:["O que você gosta de estudar?","What do you enjoy studying?","¿Qué te gusta estudiar?"],music:["Qual música ou instrumento você adora?","Which music or instrument do you love?","¿Qué música o instrumento te encanta?"],
 transport:["Eu adoro viajar de trem. Dá tempo de pensar no próximo lanche. E você, como prefere viajar?","I love travelling by train. There's time to think about the next snack. How do you prefer to travel?","Me encanta viajar en tren. Hay tiempo para pensar en la próxima merienda. ¿Cómo prefieres viajar?"]
};
function translated(pair:Text,ui:string,target:string,override?:string){const support=pair[ui==="en-GB"?1:0],value=override??(target.startsWith("es")?pair[2]:pair[1]);return {support,target:value,distinct:support.toLocaleLowerCase()!==value.toLocaleLowerCase()};}
export function memoryOption(key:string,ui:string,target:string){const pair=memoryOptions[key];if(!pair)return {support:key,target:key,distinct:false};const override=key==="car"&&target==="es-MX"?"Carro":key==="films"&&target==="en-US"?"Movies":key==="travel"&&target==="en-US"?"Traveling":undefined;return translated(pair,ui,target,override);}
export function memoryQuestion(key:string,ui:string,target:string){const pair=texts[key]??texts.interest;const override=target==="en-US"&&key==="transport"?"I love traveling by train. There's time to think about the next snack. How do you prefer to travel?":target==="en-US"&&key==="travelDetail"?"And what do you enjoy most about traveling?":undefined;return translated(pair,ui,target,override);}
// Never derive advanced comprehension from age, self-report, or a phase count.
export function memoryPresentation(verifiedLevel?:string|null,comprehensionEstablished=false):MemoryPresentation{return comprehensionEstablished&&["B1","B2","C1","C2"].includes(verifiedLevel??"")?"target":"bilingual";}
type Pair=readonly [string,string];
export const detailDialogues:Readonly<Record<string,Pair>>={
 languages:["Você gosta de estudar idiomas. Que tal descobrir uma expressão nova?","You enjoy studying languages. Fancy discovering a new expression?"],technology:["Você gosta de tecnologia. Podemos praticar com situações do cotidiano digital.","You enjoy technology. We can practise everyday digital situations."],art:["Você gosta de arte. Um museu seria um bom cenário para praticar.","You enjoy art. A museum would make a lovely practice setting."],instruments:["Você gosta de instrumentos. Música e idiomas têm muito ritmo!","You enjoy musical instruments. Music and languages both have rhythm!"],singing:["Você gosta de cantar. Que tal experimentar o ritmo de uma frase?","You enjoy singing. Fancy trying the rhythm of a phrase?"],
 fantasy:["Você gosta de fantasia, não é? Toda boa aventura precisa de um mapa. E de uma raposa, obviamente.","You like fantasy, don't you? Every good adventure needs a map. And a fox, obviously."],
 adventure:["Você gosta de aventuras. Temos algo em comum! Espero que a próxima tenha um bom lugar para lanchar.","You enjoy adventures. We've got something in common! I hope the next one has a good place for a snack."],
 strategy:["Você gosta de estratégia. Até uma raposa precisa de um plano de vez em quando.","You enjoy strategy. Even a fox needs a plan from time to time."],
 cities:["Lembro que você gosta de explorar cidades. Imagine as conversas que podemos praticar numa rua movimentada.","I remember you enjoy exploring cities. Imagine the conversations we could practise on a busy street."],
 parks:["Você gosta de parques, né? Um passeio por um lugar verde parece um ótimo cenário para praticar.","You like parks, don't you? A walk somewhere green sounds like a lovely setting for practice."],
 local_food:["Você gosta de experimentar comida local. Podemos praticar como pedir algo novo numa viagem.","You enjoy trying local food. We could practise ordering something new on a trip."],
 team_sport:["Você gosta de esportes coletivos. Uma boa equipe sabe se comunicar, até quando erra.","You enjoy team sports. A good team communicates, even when things go wrong."],
 stories:["Você gosta de histórias. Podemos transformar algumas das nossas palavras em uma pequena aventura.","You enjoy stories. We could turn some of our words into a little adventure."]
};
// Future Desert hook: no live prompt until approved transport content and durable account storage exist.
export const desertTransportQuestion={id:"desert.travel-mode",anchor:"desert.transport",options:["car","train","plane","boat","walk"],status:"reserved-not-active"} as const;
export const transportDialogues:Readonly<Record<string,Pair>>={
 car:["Você prefere viajar de carro. Uma missão de direções numa estrada pode combinar com você.","You prefer travelling by car. A road directions quest might suit you."],
 train:["Você prefere viajar de trem. Uma missão na estação parece uma boa escolha.","You prefer travelling by train. A station quest sounds like a good fit."],
 plane:["Você prefere viajar de avião. Que tal praticar uma conversa de aeroporto quando chegarmos lá?","You prefer travelling by plane. How about practising an airport conversation when we get there?"],
 boat:["Você prefere viajar de barco. Uma conversa no cais parece perfeita para outra aventura.","You prefer travelling by boat. A conversation at the harbour sounds perfect for another adventure."],
 walk:["Você prefere viajar a pé. Podemos imaginar uma caminhada e praticar como pedir direções.","You prefer travelling on foot. We could imagine a walk and practise asking for directions."]
};

export const memoryQuestionStyles=["direct","curious","gentle"] as const;
export type MemoryQuestionStyle=typeof memoryQuestionStyles[number];
export function styledMemoryQuestion(key:string,ui:string,target:string,style:MemoryQuestionStyle="direct"){
 const q=memoryQuestion(key,ui,target);if(style==="direct")return q;
 const prefix=style==="curious"?["Uma curiosidade: ","I'm curious: ","Tengo curiosidad: "]:["Se quiser contar: ","If you'd like to share: ","Si te apetece contarlo: "];
 const support=prefix[ui==="en-GB"?1:0]+q.support,targetText=prefix[target.startsWith("es")?2:1]+q.target;
 return {support,target:targetText,distinct:support.toLocaleLowerCase()!==targetText.toLocaleLowerCase()};
}
