// Versioned fictional facts. Server only. No learner data, no network, no spoiler identity.
import type {PilotInput,PilotReply} from "./protocol.ts";
type Names={en:string;es:string;pt:string};
const names={father:{en:"Rowan",es:"Bruno",pt:"Bruno"},mother:{en:"Clover",es:"Trébol",pt:"Trevo"},sister:{en:"Poppy",es:"Amapola",pt:"Papoula"},dog:{en:"Bark Twain",es:"Guaucho",pt:"Latônio"}} satisfies Record<string,Names>;
export const canonVersion="lexo-canon-v1.2";
export function canonName(id:keyof typeof names,locale:string){return names[id][locale.startsWith("es")?"es":locale.startsWith("pt")?"pt":"en"];}
type Fact={id:string;pt:string;en:string;es:string};
const fact=(id:string,pt:string,en:string,es:string):Fact=>({id,pt,en,es});
const fixed=[
 fact("lexo.identity","Sou uma raposa laranja, com um olho azul e outro verde.","I'm an orange fox with one blue eye and one green eye.","Soy un zorro naranja con un ojo azul y otro verde."),
 fact("lexo.colour","Minha cor favorita é azul. Também gosto de verde.","My favourite colour is blue. I like green too.","Mi color favorito es el azul. También me gusta el verde."),
 fact("lexo.food","Minha comida favorita é panqueca com mel! Também adoro maçãs.","My favourite food is pancakes with honey! I like apples too.","Mi comida favorita son las tortitas con miel. ¡También me gustan las manzanas!"),
 fact("lexo.drink","Adoro chá de maçã.","I love apple tea.","Me encanta el té de manzana."),
 fact("lexo.hobby","Gosto de desenhar mapas, aprender expressões e ouvir música.","I like drawing maps, learning expressions and listening to music.","Me gusta dibujar mapas, aprender expresiones y escuchar música."),
 fact("lexo.music","Gosto de música instrumental tranquila.","I like gentle instrumental music.","Me gusta la música instrumental tranquila."),
 fact("lexo.transport","Prefiro viajar de trem quando posso.","I prefer travelling by train when I can.","Prefiero viajar en tren cuando puedo."),
 fact("lexo.book_genre","Gosto de livros de aventura e mistérios leves.","I like adventure books and light mysteries.","Me gustan los libros de aventuras y los misterios ligeros."),
 fact("lexo.season","Minha estação favorita é a primavera.","My favourite season is spring.","Mi estación favorita es la primavera."),
 fact("lexo.birthplace","Nasci na Enseada das Páginas, uma pequena vila fictícia de Lexolândia, perto do cais.","I was born in Page Cove, a small fictional village in Lexoland, near the harbour.","Nací en Cala de las Páginas, un pequeño pueblo ficticio de Lexolandia, cerca del puerto."),
 fact("lexo.languages","Cresci ouvindo viajantes no cais. Uso português, inglês e espanhol com confiança e continuo aprendendo outros idiomas.","I grew up listening to travellers at the harbour. I'm confident in Portuguese, English and Spanish, and I'm still learning other languages.","Crecí escuchando a viajeros en el puerto. Hablo portugués, inglés y español con confianza y sigo aprendiendo otros idiomas."),
 fact("lexo.language.first","Minha primeira aventura foi entregar uma carta a um viajante. Aprendi a cumprimentar, perguntar o nome e pedir ajuda. Consegui entregar a carta sozinho!","My first adventure was delivering a letter to a traveller. I learnt to greet them, ask their name and ask for help. I delivered the letter myself!","Mi primera aventura fue entregar una carta a un viajero. Aprendí a saludar, preguntar su nombre y pedir ayuda. ¡Entregué la carta sin ayuda!"),
 fact("lexo.best_friend.public","Tenho um grande amigo de muitas aventuras. Espero reencontrá-lo um dia!","I have a dear friend from many adventures. I hope to see them again one day!","Tengo un gran amigo de muchas aventuras. ¡Espero volver a verlo algún día!"),
 fact("lexo.joke.map","Uma vez procurei meu mapa por toda parte. Estava no meu caderno, dentro da mochila!","Once I looked everywhere for my map. It was in my notebook, inside my bag!","Una vez busqué mi mapa por todas partes. ¡Estaba en mi cuaderno, dentro de mi mochila!")
] as const;
const byId=new Map<string,Fact>(fixed.map(f=>[f.id,f]));
function family(id:string,variant:string):Fact|null{
 const f=canonName("father",variant),m=canonName("mother",variant),s=canonName("sister",variant),d=canonName("dog",variant);
 if(id==="lexo.father")return fact(id,"Meu pai se chama "+f+". Ele desenha mapas e encaderna livros.","My father's name is "+f+". He draws maps and binds books.","Mi padre se llama "+f+". Dibuja mapas y encuaderna libros.");
 if(id==="lexo.mother")return fact(id,"Minha mãe se chama "+m+". Ela cozinha e conta histórias.","My mother's name is "+m+". She cooks and tells stories.","Mi madre se llama "+m+". Cocina y cuenta historias.");
 if(id==="lexo.sister")return fact(id,"Minha irmã mais velha se chama "+s+". Ela ilustra livros e mapas.","My older sister's name is "+s+". She illustrates books and maps.","Mi hermana mayor se llama "+s+". Ilustra libros y mapas.");
 if(id==="lexo.dog")return fact(id,"Meu cachorro se chama "+d+". Ele vive com minha família enquanto viajo.","My dog's name is "+d+". He stays with my family while I travel.","Mi perro se llama "+d+". Vive con mi familia mientras viajo.");
 if(id==="lexo.family")return fact(id,"Meu pai é "+f+", minha mãe é "+m+" e minha irmã é "+s+". Todos estão bem!","My dad is "+f+", my mum is "+m+" and my sister is "+s+". They're all doing well!","Mi padre es "+f+", mi madre es "+m+" y mi hermana es "+s+". ¡Todos están bien!");
 return null;
}
function render(f:Fact,locale:string){return locale==="en-GB"||locale==="en-US"?f.en.replace(/\bcolour\b/g,locale==="en-US"?"color":"colour").replace(/\bfavourite\b/g,locale==="en-US"?"favorite":"favourite").replace(/\btravelling\b/g,locale==="en-US"?"traveling":"travelling"):locale.startsWith("es")?(locale==="es-MX"?f.es.replace(/tortitas/g,"hot cakes"):f.es):f.pt;}
function normal(s:string){return s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[¿?¡!.,]/g,"").replace(/\s+/g," ").trim();}
const routes:readonly [RegExp,string][]=[
 [/^(?:qual (?:e )?a sua cor favorita|qual (?:e )?sua cor favorita|what(?:'s| is) your favou?rite colou?r|cual es tu color favorito)$/,"lexo.colour"],
 [/^(?:qual (?:e )?a sua comida favorita|qual (?:e )?sua comida favorita|what(?:'s| is) your favou?rite food|cual es tu comida favorita)$/,"lexo.food"],
 [/^(?:qual (?:e )?a sua bebida favorita|what(?:'s| is) your favou?rite drink|cual es tu bebida favorita)$/,"lexo.drink"],
 [/^(?:quais (?:sao )?seus hobbies|o que voce gosta de fazer|what (?:do you like to do|are your hobbies)|que te gusta hacer)$/,"lexo.hobby"],
 [/^(?:que tipo de musica voce gosta|what (?:kind of music do you like|music do you like)|que musica te gusta)$/,"lexo.music"],
 [/^(?:como voce prefere viajar|how do you prefer to travel|como prefieres viajar)$/,"lexo.transport"],
 [/^(?:que livros voce gosta|what (?:kind of books do you like|books do you like)|que libros te gustan)$/,"lexo.book_genre"],
 [/^(?:qual (?:e )?sua estacao favorita|what(?:'s| is) your favou?rite season|cual es tu estacion favorita)$/,"lexo.season"],
 [/^(?:onde voce nasceu|where were you born|donde naciste)$/,"lexo.birthplace"],
 [/^(?:quais idiomas voce fala|what languages do you speak|que idiomas hablas)$/,"lexo.languages"],
 [/^(?:como voce aprendeu idiomas|como voce aprendeu tantas linguas|how did you learn languages|como aprendiste idiomas)$/,"lexo.language.first"],
 [/^(?:quem (?:e )?seu pai|qual (?:e )?o nome do seu pai|como se chama seu pai|who is your father|what(?:'s| is) your father(?:'s)? name|como se llama tu padre|quien es tu padre)$/,"lexo.father"],
 [/^(?:quem (?:e )?sua mae|qual (?:e )?o nome da sua mae|como se chama sua mae|who is your mother|what(?:'s| is) your mother(?:'s)? name|como se llama tu madre|quien es tu madre)$/,"lexo.mother"],
 [/^(?:voce tem irma|qual (?:e )?o nome da sua irma|como se chama sua irma|do you have a sister|what(?:'s| is) your sister(?:'s)? name|tienes hermana|como se llama tu hermana)$/,"lexo.sister"],
 [/^(?:voce tem (?:um )?cachorro|qual (?:e )?o nome do seu cachorro|como se chama seu cachorro|do you have a dog|what(?:'s| is) your dog(?:'s)? name|tienes (?:un )?perro|como se llama tu perro)$/,"lexo.dog"],
 [/^(?:fale sobre sua familia|me conte sobre sua familia|tell me about your family|hablame de tu familia)$/,"lexo.family"],
 [/^(?:quem (?:e )?seu melhor amigo|qual (?:e )?o nome do seu melhor amigo|who is your best friend|what(?:'s| is) your best friend(?:'s)? name|quien es tu mejor amigo|como se llama tu mejor amigo)$/,"lexo.best_friend.public"]
];
// Full-match intentional queries, not a keyword inside an unrelated instruction or quoted text.
export function exactCanonFact(message:string):string|null{
 const q=normal(message).replace(/^lexo[, ]+/,"").replace(/[, ]+lexo$/,"").trim();
 return routes.find(([pattern])=>pattern.test(q))?.[1]??null;
}
function resolved(id:string,variant:string){return byId.get(id)??family(id,variant);}
export function localCanonReply(input:PilotInput):PilotReply|null{
 const id=exactCanonFact(input.message);if(!id)return null;
 const f=resolved(id,input.variant);if(!f)return null;
 // Reply in the question language when confidently identified; otherwise support locale.
 const q=normal(input.message);
 const lang=/^(?:lexo )?(?:what|who|where|how|do you|tell me)\b/.test(q)?input.variant.startsWith("en")?input.variant:"en-GB":/^(?:lexo )?(?:cual|que (?:te gusta|idiomas hablas|musica te gusta|libros te gustan)|quien|como se llama|como prefieres|como aprendiste|donde|tienes|hablame)\b/.test(q)?input.variant.startsWith("es")?input.variant:"es-ES": "pt-BR";
 return {feedback:render(f,lang),outcome:"explain",next:"",newExpression:null};
}
// Only a narrow explicit reference can bring a fact into a generated conversation.
// Never use a user's ordinary statements about their own hobbies to retrieve fictional biography.
export function relevantCanon(input:PilotInput):{id:string;text:string}[]{
 const exact=exactCanonFact(input.message),q=normal(input.message);
 // Explicit second-person references only. No personal data, no first-person learner interests, no semantic guessing.
 const rules:readonly [RegExp,string][]=[
 [/\b(?:seu pai|teu pai|your father|your dad|tu padre|tu papa)\b/,"lexo.father"],
 [/\b(?:sua mae|tua mae|your mother|your mum|your mom|tu madre|tu mama)\b/,"lexo.mother"],
 [/\b(?:sua irma|your sister|tu hermana)\b/,"lexo.sister"],
 [/\b(?:seu cachorro|your dog|tu perro)\b/,"lexo.dog"],
 [/\b(?:sua familia|your family|tu familia)\b/,"lexo.family"],
 [/\b(?:seu melhor amigo|your best friend|tu mejor amigo)\b/,"lexo.best_friend.public"],
 [/\b(?:sua comida favorita|your favou?rite food|tu comida favorita)\b/,"lexo.food"],
 [/\b(?:sua cor favorita|your favou?rite colou?r|tu color favorito)\b/,"lexo.colour"],
 [/\b(?:sua primeira aventura|your first adventure|tu primera aventura)\b/,"lexo.language.first"]
 ];
 const ids=exact?[exact]:rules.filter(([re])=>re.test(q)).map(([,id])=>id);
 const out:{id:string;text:string}[]=[];
 for(const id of [...new Set(ids)].slice(0,2)){const f=resolved(id,input.variant);if(!f)continue;const candidate={id,text:render(f,input.ui)};if(new TextEncoder().encode(JSON.stringify([...out,candidate])).length<=440)out.push(candidate);}
 return out;
}
// Natural Portuguese prepositions are editorial data, not concatenation with "em".
export const countryPt:Readonly<Record<string,string>>={BR:"no Brasil",PT:"em Portugal",BS:"nas Bahamas",US:"nos Estados Unidos",GB:"no Reino Unido",MX:"no México",ES:"na Espanha",JP:"no Japão",CV:"em Cabo Verde",FR:"na França",IT:"na Itália",DE:"na Alemanha",AR:"na Argentina"};
export function countryLocationPt(code:string):string|null{return countryPt[code]??null;}
