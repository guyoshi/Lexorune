import type {Book,CollectionLocale,Pair,Segment} from "./model.ts";

// Livro 2 (I-085): "Whose Bag Is It?" — Mundo 2. Vocabulário ensinado até o fim da Vila; termos complementares
// (sem phaseId) são apenas clicáveis no glossário e nunca contam como repertório aprendido. ES-MX congelado (I-084).
const root="/collections/books/whose-bag";
const island=["island.greet","island.courtesy","island.name","island.repair","island.state","island.identify","island.have","island.need","island.location","island.help","island.book","island.boss"] as const;
const villageEn=["village.identity","village.alphabet","village.people","village.description","village.objects","village.home","village.ability","village.questions","village.profile"] as const;
const villageEs=["village.identity","village.alphabet","village.people","village.description","village.objects","village.home","village.ability","village.agreement","village.presentforms","village.profile"] as const;
const scenes:readonly Pair[]=[
 ["Oliver encontra uma mochila grande e vermelha na praça.","Oliver finds a big red bag in the square."],
 ["Oliver e Charlie olham a mochila: nenhum dos dois é o dono.","Oliver and Charlie look at the bag: it belongs to neither of them."],
 ["Charlie pergunta se a mochila é da irmã de Oliver; a dela é pequena e azul.","Charlie asks if the bag is Oliver's sister's; hers is small and blue."],
 ["Dentro da mochila há uma chave e um livro.","There is a key and a book in the bag."],
 ["O livro tem um nome: Rosa, de Portugal.","The book has a name: Rosa, from Portugal."],
 ["Oliver pergunta a uma jovem à mesa se ela é Rosa.","Oliver asks a young woman at a table if she is Rosa."],
 ["Rosa reconhece a mochila e a chave e agradece.","Rosa recognises the bag and the key and says thank you."],
 ["Todos se despedem na casa de Rosa, que sabe cozinhar.","Everyone says goodbye at Rosa's house; she can cook."]
];
const g=(term:string,pt:string,en:string,phaseId?:string)=>({term,meaning:[pt,en] as Pair,...(phaseId?{phaseId}:{})});
const questions=[
 {prompt:["O que há dentro da mochila?","What is in the bag?"] as Pair,choices:[{label:["Uma chave e um livro","A key and a book"] as Pair,symbol:"🔑"},{label:["Um telefone","A phone"] as Pair,symbol:"📱"},{label:["Um casaco","A coat"] as Pair,symbol:"🧥"}],answer:0},
 {prompt:["De onde é Rosa?","Where is Rosa from?"] as Pair,choices:[{label:["Do Brasil","From Brazil"] as Pair,symbol:"🌎"},{label:["De Portugal","From Portugal"] as Pair,symbol:"🏘️"},{label:["Da Espanha","From Spain"] as Pair,symbol:"☀"}],answer:1},
 {prompt:["O que Rosa sabe fazer?","What can Rosa do?"] as Pair,choices:[{label:["Cozinhar","Cook"] as Pair,symbol:"🍳"},{label:["Dirigir","Drive"] as Pair,symbol:"🚗"},{label:["Nadar","Swim"] as Pair,symbol:"🏊"}],answer:0}
] as const;
function pages(locale:CollectionLocale):readonly (readonly Segment[])[]{
 const es=locale.startsWith("es");
 return es?[
  [{speaker:"oliver",text:"¡Mira! ¡Una mochila!",glossary:[g("Mira","Olha!","Look!"),g("mochila","mochila","bag","village.objects")]},{speaker:"oliver",text:"¿De quién es esta mochila?",glossary:[g("De quién","De quem","Whose","village.objects"),g("esta","esta","this")]}],
  [{speaker:"charlie",text:"Es grande y roja.",glossary:[g("grande","grande","big","village.description"),g("roja","vermelha","red","village.description")]},{speaker:"oliver",text:"No es mía.",glossary:[g("mía","minha","mine","village.objects")]},{speaker:"charlie",text:"Y no es mía.",glossary:[g("mía","minha","mine","village.objects")]}],
  [{speaker:"charlie",text:"¿Es la mochila de tu hermana?",glossary:[g("hermana","irmã","sister","village.people"),g("de tu","da sua","of your")]},{speaker:"oliver",text:"No. Su mochila es pequeña y azul.",glossary:[g("pequeña","pequena","small","village.description"),g("azul","azul","blue","village.description")]}],
  [{speaker:"oliver",text:"Hay una llave en la mochila.",glossary:[g("Hay","Há","There is","village.home"),g("llave","chave","key","village.objects")]},{speaker:"charlie",text:"Y hay un libro.",glossary:[g("libro","livro","book","village.objects")]}],
  [{speaker:"charlie",text:"¡Mira! El libro dice: Rosa, Portugal.",glossary:[g("Mira","Olha!","Look!"),g("dice","diz","says"),g("Portugal","Portugal","Portugal","village.identity")]},{speaker:"oliver",text:"¡Rosa es de Portugal!",glossary:[g("es de","é de","is from","village.identity")]}],
  [{speaker:"oliver",text:"Disculpa. ¿Eres Rosa?",glossary:[g("Disculpa","Desculpe","Excuse me"),g("Eres","Você é / És","Are you")]},{speaker:"rosa",text:"Sí, soy yo. Soy de Portugal.",glossary:[g("Soy de","Sou de","I am from","village.identity")]}],
  [{speaker:"rosa",text:"¡Esa es mi mochila! La llave es mía.",glossary:[g("Esa","Essa","That","village.objects"),g("mi","minha","my")]},{speaker:"rosa",text:"¡Gracias!",glossary:[g("Gracias","Obrigada","Thank you","island.courtesy")]}],
  [{speaker:"charlie",text:"¡Bienvenida a nuestro pueblo!",glossary:[g("Bienvenida","Bem-vinda","Welcome","village.identity"),g("pueblo","vila","village","village.identity")]},{speaker:"rosa",text:"Sé cocinar. ¡Ven a mi casa!",glossary:[g("Sé cocinar","Sei cozinhar","I can cook","village.ability"),g("Ven","Venha","Come","village.identity"),g("a mi casa","para a minha casa","to my house","village.home")]},{speaker:"oliver",text:"¡Gracias! ¡Adiós!",glossary:[g("Adiós","Tchau","Goodbye","island.greet")]}]
 ]:[
  [{speaker:"oliver",text:"Look! A bag!",glossary:[g("Look","Olha!","Look!"),g("bag","mochila","bag","village.objects")]},{speaker:"oliver",text:"Whose bag is this?",glossary:[g("Whose","De quem","Whose","village.objects")]}],
  [{speaker:"charlie",text:"It is big and red.",glossary:[g("big","grande","big","village.description"),g("red","vermelha","red","village.description")]},{speaker:"oliver",text:"It isn't mine.",glossary:[g("mine","minha","mine","village.objects"),g("isn't","não é","is not")]},{speaker:"charlie",text:"And it isn't mine.",glossary:[g("isn't","não é","is not"),g("mine","minha","mine","village.objects")]}],
  [{speaker:"charlie",text:"Is it your sister's bag?",glossary:[g("sister's","da irmã","sister's (of the sister)"),g("sister","irmã","sister","village.people")]},{speaker:"oliver",text:"No. Her bag is small and blue.",glossary:[g("small","pequena","small","village.description"),g("blue","azul","blue","village.description")]}],
  [{speaker:"oliver",text:"There is a key in the bag.",glossary:[g("There is","Há","There is","village.home"),g("key","chave","key","village.objects")]},{speaker:"charlie",text:"And there is a book.",glossary:[g("book","livro","book","village.objects")]}],
  [{speaker:"charlie",text:"Look! The book says: Rosa, Portugal.",glossary:[g("Look","Olha!","Look!"),g("says","diz","says"),g("Portugal","Portugal","Portugal","village.identity")]},{speaker:"oliver",text:"Rosa is from Portugal!",glossary:[g("is from","é de","is from","village.identity")]}],
  [{speaker:"oliver",text:"Excuse me. Are you Rosa?",glossary:[g("Excuse me","Com licença","Excuse me","island.courtesy"),g("Are you","Você é?","Are you","village.questions")]},{speaker:"rosa",text:"Yes, I am. I'm from Portugal.",glossary:[g("I'm from","Eu sou de","I'm from","village.identity")]}],
  [{speaker:"rosa",text:"That is my bag! The key is mine.",glossary:[g("That","Essa","That","village.objects"),g("my","minha","my")]},{speaker:"rosa",text:"Thank you!",glossary:[g("Thank you","Obrigada","Thank you","island.courtesy")]}],
  [{speaker:"charlie",text:"Welcome to our village!",glossary:[g("Welcome","Bem-vinda","Welcome","village.identity"),g("village","vila","village","village.identity")]},{speaker:"rosa",text:"I can cook. Come to my house!",glossary:[g("I can cook","Sei cozinhar","I can cook","village.ability"),g("Come","Venha","Come","village.identity"),g("house","casa","house","village.home")]},{speaker:"oliver",text:"Thank you! Goodbye!",glossary:[g("Goodbye","Tchau","Goodbye","island.greet")]}]
 ];
}
export const whoseBagBooks:readonly Book[]=(["en-GB","en-US","es-ES"] as const).map(locale=>{
 const es=locale.startsWith("es");
 return {kind:"library",id:"whose-bag-"+locale.toLowerCase(),version:1,locale,title:es?"¿De quién es la mochila?":"Whose Bag Is It?",
  description:["Oliver e Charlie procuram o dono de uma mochila e conhecem uma nova moradora da vila.","Oliver and Charlie look for the owner of a bag and meet a new neighbour."],minutes:2,
  requiredPhases:es?[...island,...villageEs]:[...island,...villageEn],rights:{kind:"original",credit:"© Lexorune",reviewedOn:"2026-12-14"},
  genre:"humour",pages:pages(locale),narration:"device",
  titleGlossary:es?[g("¿De quién","De quem","Whose","village.objects"),g("mochila","mochila","bag","village.objects")]:[g("Whose","De quem","Whose","village.objects"),g("Bag","mochila","bag","village.objects")],
  illustrations:undefined,questions
 };
});
export const whoseBagScenes=scenes;
