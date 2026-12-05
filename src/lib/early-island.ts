// Original, authored teaching material; development lab only, not a release gate.
export type TargetLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
export type SupportLocale="pt-BR"|"en-GB";
type Bilingual={pt:string;en:string};
export type CoreChunk={id:string;en:string;es:string;meaning:Bilingual;context:Bilingual;aliasesEn:readonly string[];aliasesEs:readonly string[]};
export type EarlyPhase={id:string;title:Bilingual;objective:Bilingual;chunks:readonly CoreChunk[]};
const b=(pt:string,en:string):Bilingual=>({pt,en});
const c=(id:string,en:string,es:string,pt:string,gloss:string,situationPt:string,situationEn:string,aliasesEn:string[]=[],aliasesEs:string[]=[]):CoreChunk=>({id,en,es,meaning:b(pt,gloss),context:b(situationPt,situationEn),aliasesEn:[en,...aliasesEn],aliasesEs:[es,...aliasesEs]});
export const earlyPhases:readonly EarlyPhase[]=[
 {id:"island.greet",title:b("Cumprimentos","Greetings"),objective:b("Cumprimentar e despedir-se.","Greet someone and say goodbye."),chunks:[
 c("hello","Hello!","¡Hola!","Olá","A general greeting","Você encontra alguém e diz olá.","You meet someone and say hello.",["Hi"],[]),
 c("morning","Good morning!","¡Buenos días!","Bom dia","A morning greeting","Você entra numa loja pela manhã.","You enter a shop in the morning."),
 c("bye","Goodbye!","¡Adiós!","Até logo","A farewell","Você se despede.","You say farewell.",["Bye","Good bye","Bye bye"],["Hasta luego","Chao","Chau"])]},
 {id:"island.courtesy",title:b("Cortesia","Courtesy"),objective:b("Agradecer, pedir licença e fazer pedidos educados.","Thank someone, get their attention and make polite requests."),chunks:[
 c("thanks","Thank you.","Gracias.","Obrigado/a","Expressing gratitude","Alguém acabou de ajudar você.","Someone has just helped you.",["Thanks","Thank you very much"],["Muchas gracias"]),
 c("please","Please.","Por favor.","Por favor","Making a polite request","Você quer tornar um pedido mais educado.","You want to make a request more polite."),
 c("excuse","Excuse me.","Perdón.","Com licença","Politely attracting attention","Você quer chamar a atenção de alguém que não conhece.","You want to attract a stranger's attention.",[],["Disculpe","Perdone","Con permiso"]),
 c("sorry","I'm sorry.","Lo siento.","Desculpe","Apologising for a mistake","Você esbarrou em alguém sem querer.","You accidentally bump into someone.",["Sorry","I am sorry"],["Perdón","Disculpa"])]},
 {id:"island.name",title:b("Apresentações","Introductions"),objective:b("Dizer e perguntar um nome; conhecer alguém.","Introduce yourself and ask someone's name."),chunks:[
 c("my-name","My name is Ana.","Me llamo Ana.","Meu nome é Ana","Giving your name","Faça o papel de Ana e diga seu nome.","Play Ana and give your name.",["I'm Ana","I am Ana"],["Soy Ana","Mi nombre es Ana"]),
 c("your-name","What's your name?","¿Cómo te llamas?","Como você se chama?","Asking someone's name","Você quer saber o nome de uma pessoa.","You want to know someone's name.",["What is your name"],["Cuál es tu nombre","Cómo se llama usted","Cómo se llama"]),
 c("meet","Nice to meet you.","Mucho gusto.","Prazer em conhecer você","A polite response to an introduction","A pessoa acabou de se apresentar.","The person has just introduced themselves.",["Pleased to meet you"],["Encantado","Encantada","Un placer"]),
 c("and-you","And you?","¿Y tú?","E você?","Returning a question","Você já respondeu e quer devolver a pergunta.","You have answered and want to ask the same question back.",["What about you"],["Y usted"])]},
 {id:"island.repair",title:b("Pedir esclarecimento","Asking for clarification"),objective:b("Continuar uma conversa quando não entender.","Keep a conversation going when you do not understand."),chunks:[
 c("understand","I don't understand.","No entiendo.","Não entendo","Saying you have not understood","Você não entendeu o que a pessoa disse.","You did not understand what someone said.",["I do not understand"],["No comprendo"]),
 c("repeat","Can you repeat that, please?","¿Puedes repetirlo, por favor?","Pode repetir, por favor?","Asking for repetition","Você quer ouvir a mesma frase mais uma vez.","You want to hear the same sentence again.",["Could you repeat that please","Can you repeat please","Could you repeat it please","Can you repeat it please"],["Puede repetirlo por favor","Puedes repetir por favor","Puede repetir por favor"]),
 c("slowly","More slowly, please.","Más despacio, por favor.","Mais devagar, por favor","Requesting slower speech","A pessoa está falando rápido demais.","The person is speaking too quickly.",["Slowly please","Speak more slowly please"],["Más lento por favor","Habla más despacio por favor","Hable más despacio por favor"]),
 c("meaning","What does that mean?","¿Qué significa eso?","O que isso significa?","Asking for the meaning of something","Você ouviu uma palavra nova e quer saber o significado.","You heard a new word and want to know its meaning.",["What does it mean"],["Qué significa","Qué quiere decir eso"])]}
];
export type ActivityKind="discover"|"repeat"|"listen"|"choose"|"recall";
export type EarlyActivity={id:string;kind:ActivityKind;chunk:CoreChunk;options:readonly CoreChunk[]};
export const support=(v:Bilingual,locale:SupportLocale)=>locale==="en-GB"?v.en:v.pt;
export const target=(chunk:CoreChunk,locale:TargetLocale)=>locale.startsWith("es")?chunk.es:chunk.en;
function canonical(s:string){return s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?¡¿,;:]/g,"").replace(/\s+/g," ").trim();}
export function makeActivities(phase:EarlyPhase):EarlyActivity[]{
 const make=(kind:ActivityKind,chunk:CoreChunk,_i:number):EarlyActivity=>{const offset=kind==="listen"?1:phase.chunks.length-1;return {id:phase.id+"."+kind+"."+chunk.id,kind,chunk,options:kind==="listen"||kind==="choose"?[...phase.chunks.slice(offset),...phase.chunks.slice(0,offset)]:[]};};
 return [...phase.chunks.flatMap((x,i)=>[make("discover",x,i),make("repeat",x,i)]),...phase.chunks.map((x,i)=>make("listen",x,i)),...phase.chunks.map((x,i)=>make("choose",x,i)),...phase.chunks.map((x,i)=>make("recall",x,i))];
}
export function gradeActivity(activity:EarlyActivity,locale:TargetLocale,answer:string):"correct"|"incorrect"|"ungraded"{
 if(activity.kind==="discover"||activity.kind==="repeat")return "ungraded";
 if(activity.kind==="listen"||activity.kind==="choose")return activity.options.some(x=>x.id===answer)&&answer===activity.chunk.id?"correct":"incorrect";
 const aliases=locale.startsWith("es")?activity.chunk.aliasesEs:activity.chunk.aliasesEn;
 return aliases.some(x=>canonical(x)===canonical(answer))?"correct":"incorrect";
}
