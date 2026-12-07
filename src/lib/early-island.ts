// Original authored core: shared within each language, regional display overrides below.
export type TargetLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
export type SupportLocale="pt-BR"|"en-GB";
type Bilingual={pt:string;en:string};
// Convenção: `meaning` é sempre a tradução direta na língua da interface (ex.: "Bom dia" / "Good morning"), nunca uma descrição;
// a explicação de uso fica em `note` (aparece só no botão "?"/"!").
export type CoreChunk={id:string;en:string;es:string;note?:string;meaning:Bilingual;context:Bilingual;aliasesEn:readonly string[];aliasesEs:readonly string[]};
export type EarlyPhase={id:string;title:Bilingual;objective:Bilingual;chunks:readonly CoreChunk[]};
const b=(pt:string,en:string):Bilingual=>({pt,en});
const c=(id:string,en:string,es:string,pt:string,gloss:string,situationPt:string,situationEn:string,aliasesEn:string[]=[],aliasesEs:string[]=[]):CoreChunk=>({id,en,es,note:gloss,meaning:b(pt,en.replace(/[.!?]+$/,"")),context:b(situationPt,situationEn),aliasesEn:[en,...aliasesEn],aliasesEs:[es,...aliasesEs]});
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
 c("meaning","What does that mean?","¿Qué significa eso?","O que isso significa?","Asking for the meaning of something","Você ouviu uma palavra nova e quer saber o significado.","You heard a new word and want to know its meaning.",["What does it mean"],["Qué significa","Qué quiere decir eso"])]},
 {id:"island.state",title:b("Como você está?","How are you?"),objective:b("Perguntar e dizer como se sente.","Ask and say how you feel."),chunks:[
 c("how","How are you?","¿Cómo estás?","Como você está?","Asking how someone is","Pergunte como a pessoa está.","Ask how someone is.",["How are you doing"],["Cómo está usted","Cómo está"]),
 c("fine","I'm fine.","Estoy bien.","Estou bem","Saying you are fine","Diga que você está bem.","Say you are fine.",["I am fine","I'm well","I'm good","I am well","I am good"],["Me encuentro bien"]),
 c("tired","I'm tired.","Estoy cansado.","Estou cansado/a","Saying you are tired","Diga que está cansado/a.","Say you are tired.",["I am tired"],["Estoy cansada","Me siento cansado","Me siento cansada"]),
 c("not-well","I'm not well.","No estoy bien.","Não estou bem","Saying you are not well","Diga que não está bem.","Say you are not well.",["I am not well","I'm not fine","I am not fine","I'm not feeling well"],["No me encuentro bien","No me siento bien"])]},
 {id:"island.identify",title:b("Identificar objetos","Identifying objects"),objective:b("Perguntar o que é algo e identificar objetos úteis.","Ask what something is and identify useful objects."),chunks:[
 c("what-this","What's this?","¿Qué es esto?","O que é isto?","Asking what something is","Aponte um objeto desconhecido e pergunte o que é.","Point at an unfamiliar object and ask what it is.",["What is this"],["Qué es esto"]),
 c("water","It's water.","Es agua.","É água","Identifying water","Identifique a água.","Identify water.",["It is water","This is water","That's water","That is water"],["Esto es agua","Eso es agua"]),
 c("map","It's a map.","Es un mapa.","É um mapa","Identifying a map","Identifique o mapa.","Identify the map.",["It is a map","This is a map","That's a map","That is a map"],["Esto es un mapa","Eso es un mapa"]),
 c("ticket","It's a ticket.","Es un billete.","É uma passagem/bilhete","Identifying a travel ticket","Identifique uma passagem de transporte.","Identify a travel ticket.",["It is a ticket","This is a ticket","That's a ticket"],["Es un boleto","Es un pasaje","Esto es un billete","Esto es un boleto"])]},
 {id:"island.have",title:b("Ter e não ter","Having things"),objective:b("Dizer o que tem e perguntar sobre posse.","Say what you have and ask about possession."),chunks:[
 c("have-map","I have a map.","Tengo un mapa.","Tenho um mapa","Saying you have a map","Diga que tem um mapa.","Say you have a map.",["I've got a map","I have got a map"],["Yo tengo un mapa"]),
 c("have-water","Do you have water?","¿Tienes agua?","Você tem água?","Asking whether someone has water","Pergunte se a pessoa tem água.","Ask whether someone has water.",["Do you have any water","Have you got water","Have you got any water"],["Tiene agua","Tú tienes agua","Usted tiene agua"]),
 c("yes-have","Yes, I do.","Sí.","Sim (tenho)","Answering a possession question positively","Perguntam se você tem água. Responda que sim.","Someone asks if you have water. Answer yes.",["Yes I have","Yes I have water","Yes","I do","Yes I've got water"],["Sí tengo","Sí tengo agua"]),
 c("no-have","No, I don't.","No.","Não (não tenho)","Answering a possession question negatively","Perguntam se você tem água. Responda que não.","Someone asks if you have water. Answer no.",["No I do not","No I haven't","No","I don't","No I don't have water"],["No tengo","No tengo agua"])]},
 {id:"island.need",title:b("Precisar, querer e pedir","Needs and requests"),objective:b("Expressar necessidade, vontade e pedido educado.","Express needs, wants and polite requests."),chunks:[
 c("need-water","I need water.","Necesito agua.","Preciso de água","Expressing a need for water","Diga que precisa de água.","Say you need water.",["I need some water"],["Yo necesito agua"]),
 c("like-water","I'd like water, please.","Quisiera agua, por favor.","Gostaria de água, por favor","Ordering water politely","Faça um pedido educado de água.","Politely order water.",["I would like water please","I'd like some water please","I would like some water please","Can I have water please","Could I have some water please"],["Me gustaría agua por favor","Querría agua por favor","Agua por favor","Quisiera un poco de agua por favor"]),
 c("want-map","I want a map.","Quiero un mapa.","Quero um mapa","Expressing a desire for a map","Diga que quer um mapa.","Say you want a map.",[],["Yo quiero un mapa"]),
 c("need-help-question","Do you need help?","¿Necesitas ayuda?","Você precisa de ajuda?","Offering help by asking if it is needed","Pergunte se alguém precisa de ajuda.","Ask whether someone needs help.",[],["Necesita ayuda","Tú necesitas ayuda","Usted necesita ayuda"])]},
 {id:"island.location",title:b("Localização","Location"),objective:b("Perguntar onde fica algo e indicar localização.","Ask where things are and indicate location."),chunks:[
 c("where-station","Where is the station?","¿Dónde está la estación?","Onde fica a estação?","Asking where the station is","Pergunte onde fica a estação.","Ask where the station is.",["Where's the station","Where is the train station","Where's the train station"],["Dónde queda la estación","Dónde está la estación de tren"]),
 c("here","Here.","Aquí.","Aqui","Indicating a nearby place","Aponte para o lugar onde você está. Diga que é aqui.","Point to where you are. Say it is here.",["It's here","It is here","Right here"],["Acá","Está aquí","Está acá"]),
 c("there","There.","Allí.","Ali","Indicating another place","Indique um lugar afastado de você. Diga que é ali.","Point to a place away from you. Say it is there.",["Over there","It's there","It is there"],["Ahí","Allá","Está allí","Está allá","Está ahí"]),
 c("where-water","Where is the water?","¿Dónde está el agua?","Onde está a água?","Asking where the water is","Pergunte onde está a água.","Ask where the water is.",["Where's the water"],["Dónde queda el agua"])]},
 {id:"island.help",title:b("Pedir ajuda","Asking for help"),objective:b("Pedir ajuda, comunicar um problema e agradecer.","Ask for help, communicate a problem and give thanks."),chunks:[
 c("can-help","Can you help me?","¿Puedes ayudarme?","Pode me ajudar?","Asking someone to help you","Peça ajuda diretamente a alguém.","Ask someone directly for help.",["Could you help me","Can you help me please","Could you help me please"],["Puede ayudarme","Me puedes ayudar","Me puede ayudar","Puedes ayudarme por favor"]),
 c("need-help","I need help.","Necesito ayuda.","Preciso de ajuda","Stating that you need help","Diga que precisa de ajuda.","Say you need help.",["I need some help"],["Yo necesito ayuda"]),
 c("lost","I'm lost.","Estoy perdido.","Estou perdido/a","Saying you are lost","Diga que está perdido/a.","Say you are lost.",["I am lost"],["Estoy perdida","Me he perdido","Me perdí"]),
 c("help-thanks","Thank you very much.","Muchas gracias.","Muito obrigado/a","Thanking someone warmly","A pessoa ajudou. Agradeça muito.","Someone helped you. Thank them warmly.",["Thanks very much","Thanks a lot","Thank you so much"],["Muchísimas gracias","Mil gracias"])]},
 {id:"island.book",title:b("Leitura da Ilha","Island reading"),objective:b("Compreender bilhetes curtos sem tradução.","Understand short notes without translation."),chunks:[]},
 {id:"island.boss",title:b("Guardião do Porto","Harbour Guardian"),objective:b("Aplicar o que aprendeu em situações novas.","Apply what you learnt in new situations."),chunks:[]}
];
export type ActivityKind="discover"|"repeat"|"listen"|"choose"|"recall";
export type EarlyActivity={id:string;kind:ActivityKind;chunk:CoreChunk;options:readonly CoreChunk[];passage?:{en:string;es:string};question?:{en:string;es:string};skill?:string};
export const support=(v:Bilingual,locale:SupportLocale)=>locale==="en-GB"?v.en:v.pt;
export const variantOverrides:Partial<Record<TargetLocale,Record<string,string>>>={"en-GB":{"have-water":"Have you got water?","yes-have":"Yes, I have.","no-have":"No, I haven't."},"es-MX":{"ticket":"Es un boleto."}};
export const target=(chunk:CoreChunk,locale:TargetLocale)=>variantOverrides[locale]?.[chunk.id]??(locale.startsWith("es")?chunk.es:chunk.en);
function canonical(s:string){return s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?¡¿,;:]/g,"").replace(/\s+/g," ").trim();}
export function makeActivities(phase:EarlyPhase):EarlyActivity[]{
 if(specialStudy[phase.id])return specialActivities(phase.id,"practice");
 const make=(kind:ActivityKind,chunk:CoreChunk,_i:number):EarlyActivity=>{const offset=kind==="listen"?1:phase.chunks.length-1;return {id:phase.id+"."+kind+"."+chunk.id,kind,chunk,options:kind==="listen"||kind==="choose"?[...phase.chunks.slice(offset),...phase.chunks.slice(0,offset)]:[]};};
 return [...phase.chunks.flatMap((x,i)=>[make("discover",x,i),make("repeat",x,i)]),...phase.chunks.map((x,i)=>make("listen",x,i)),...phase.chunks.map((x,i)=>make("choose",x,i)),...phase.chunks.map((x,i)=>make("recall",x,i))];
}
export function gradeActivity(activity:EarlyActivity,locale:TargetLocale,answer:string):"correct"|"incorrect"|"ungraded"{
 if(activity.kind==="discover"||activity.kind==="repeat")return "ungraded";
 if(activity.kind==="listen"||activity.kind==="choose")return activity.options.some(x=>x.id===answer)&&answer===activity.chunk.id?"correct":"incorrect";
 const aliases=locale.startsWith("es")?activity.chunk.aliasesEs:activity.chunk.aliasesEn;
 return aliases.some(x=>canonical(x)===canonical(answer))?"correct":"incorrect";
}

// Separate contextual assessment prompts (no translation or model on the assessment screen).
const assessment:Record<string,readonly [string,string,string,string]>={
 "where-station":["Você chega de viagem e procura a estação. Pergunte onde fica.","You arrive on a trip and need the station. Ask where it is.","Você precisa pegar um trem. Pergunte a localização da estação.","You need to catch a train. Ask where the station is."],
 "here":["A pessoa procura a mochila que está ao seu lado. Indique que está aqui.","Someone is looking for a bag beside you. Say it is here.","O mapa está junto de você. Indique que está aqui.","The map is next to you. Indicate it is here."],
 "there":["A estação está do outro lado da rua. Indique que é ali.","The station is across the street. Say it is there.","Aponte um objeto longe de você. Diga que está ali.","Point to an object far from you. Say it is there."],
 "where-water":["Você precisa beber água e não a encontra. Pergunte onde está.","You need water and cannot find it. Ask where it is.","Você vê copos, mas não vê água. Pergunte onde está a água.","You see cups but no water. Ask where the water is."],
 "can-help":["Você não sabe usar a máquina de bilhetes. Peça ajuda a alguém.","You cannot use the ticket machine. Ask someone for help.","Você não encontra a entrada. Peça a uma pessoa que ajude você.","You cannot find the entrance. Ask someone to help you."],
 "need-help":["Você não consegue resolver o problema sozinho. Diga que precisa de ajuda.","You cannot solve the problem alone. Say you need help.","Você está com dificuldade. Informe que precisa de ajuda.","You are having difficulty. Say you need help."],
 "lost":["Você não sabe onde está. Diga que está perdido/a.","You do not know where you are. Say you are lost.","Você não consegue achar o caminho. Diga que está perdido/a.","You cannot find your way. Say you are lost."],
 "help-thanks":["Uma pessoa encontra o caminho para você. Agradeça muito.","Someone finds the way for you. Thank them warmly.","Alguém acabou de resolver seu problema. Agradeça muito.","Someone has just solved your problem. Thank them warmly."],
 "how":["Você reencontra uma colega. Pergunte como ela está.","You meet a colleague again. Ask how she is.","Um amigo chega. Pergunte como ele está.","A friend arrives. Ask how he is."],
 "fine":["Você está bem e responde à pergunta sobre seu estado.","You feel fine; answer the question about how you are.","Uma pessoa pergunta como você está; diga que está bem.","Someone asks how you are; say you are fine."],
 "tired":["Após um dia de caminhada, diga que está cansado/a.","After a day of walking, say you are tired.","Você trabalhou o dia inteiro. Diga que está cansado/a.","You worked all day. Say you are tired."],
 "not-well":["Uma pessoa pergunta como você se sente. Você não está bem.","Someone asks how you feel. You are not well.","Você não se sente bem. Diga isso a um amigo.","You do not feel well. Tell a friend."],
 "what-this":["Você encontra um objeto que não reconhece. Pergunte o que é.","You find an unfamiliar object. Ask what it is.","Mostram um objeto desconhecido. Pergunte o que é.","Someone shows you an unfamiliar object. Ask what it is."],
 "water":["Perguntam o que há no copo. É água.","Someone asks what is in the glass. It is water.","Você mostra o líquido de uma garrafa. Diga que é água.","You show the liquid in a bottle. Say it is water."],
 "map":["Uma pessoa aponta um mapa de papel. Identifique-o.","Someone points to a paper map. Identify it.","Mostre um mapa a um amigo e diga o que é.","Show a friend a map and say what it is."],
 "ticket":["Você mostra uma passagem de trem. Diga o que é.","You show a train ticket. Say what it is.","Uma pessoa aponta sua passagem de ônibus. Identifique-a.","Someone points to your bus ticket. Identify it."],
 "have-map":["Você tem um mapa na mochila. Diga isso.","There is a map in your bag. Say you have one.","Antes de sair, diga que tem um mapa.","Before leaving, say you have a map."],
 "have-water":["Antes de uma caminhada, pergunte se a pessoa tem água.","Before a walk, ask whether someone has water.","Você está com um amigo. Pergunte se ele tem água.","You are with a friend. Ask whether he has water."],
 "yes-have":["Perguntam se você tem um mapa. Responda afirmativamente sem nomear outro objeto.","Someone asks if you have a map. Answer yes without naming another object.","Perguntam se tem água. Dê uma resposta afirmativa curta.","Someone asks if you have water. Give a short positive answer."],
 "no-have":["Perguntam se você tem um mapa. Responda negativamente de forma curta.","Someone asks if you have a map. Give a short negative answer.","Perguntam se você tem água. Responda que não tem.","Someone asks if you have water. Say you do not have any."],
 "need-water":["Você ficou sem água e precisa dela. Diga isso.","You have run out of water and need some. Say so.","Você está com sede. Diga que precisa de água.","You are thirsty. Say you need water."],
 "like-water":["No café, peça água educadamente.","At a café, order water politely.","No restaurante, faça um pedido educado de água.","At a restaurant, order water politely."],
 "want-map":["Você quer explorar o bairro e deseja um mapa. Diga o que quer.","You want to explore the neighbourhood and want a map. Say what you want.","Você vê mapas no balcão. Diga que quer um.","You see maps on the counter. Say you want one."],
 "need-help-question":["Uma pessoa parece perdida. Pergunte se precisa de ajuda.","Someone looks lost. Ask if they need help.","Um visitante parece confuso. Pergunte se precisa de ajuda.","A visitor looks confused. Ask if they need help."],
 "hello":["Uma pessoa acabou de chegar à recepção. Cumprimente sem indicar horário.","Someone arrives at reception. Greet them without mentioning the time.","Você encontra uma nova vizinha. Cumprimente-a.","You meet a new neighbour. Greet her."],
 "morning":["São 8h e você entra no trabalho. Cumprimente.","It is 8 am and you arrive at work. Greet someone.","Você chega à padaria às 9h. Cumprimente.","You arrive at the bakery at 9 am. Greet someone."],
 "bye":["A conversa terminou e você vai embora.","The conversation is over and you are leaving.","Você deixa a recepção. Despeça-se.","You leave reception. Say goodbye."],
 "thanks":["Uma pessoa encontra sua bolsa e devolve a você.","Someone finds and returns your bag.","O atendente entrega o que pediu. Agradeça.","The assistant gives you what you asked for. Thank them."],
 "please":["Acrescente uma expressão curta de cortesia a um pedido.","Add a short polite word to a request.","Você pede um favor. Qual expressão deixa o pedido educado?","You ask a favour. Which phrase makes the request polite?"],
 "excuse":["Chame educadamente alguém que está de costas.","Politely get the attention of someone facing away.","Você precisa passar por alguém no corredor. Peça licença.","You need to pass someone in the corridor. Excuse yourself."],
 "sorry":["Você derrubou algo de outra pessoa por acidente. Peça desculpas.","You accidentally drop someone's belongings. Apologise.","Você chega atrasado e quer se desculpar.","You arrive late and want to apologise."],
 "my-name":["Num encontro novo, represente Ana e apresente-se pelo nome.","At a new meeting, play Ana and introduce yourself by name.","No balcão, represente Ana e diga seu nome.","At the desk, play Ana and give your name."],
 "your-name":["A pessoa se aproximou, mas não se apresentou. Pergunte o nome.","Someone approaches but has not introduced themselves. Ask their name.","Você conhece uma colega nova. Pergunte como ela se chama.","You meet a new colleague. Ask their name."],
 "meet":["A colega se apresenta. Responda com uma expressão de prazer.","A colleague introduces herself. Respond politely.","Você acaba de conhecer alguém. Diga que é um prazer.","You have just met someone. Say that it is a pleasure."],
 "and-you":["Você disse como se chama. Devolva a pergunta sem repeti-la toda.","You have said your name. Ask the same question back briefly.","Você respondeu a uma pergunta. Agora devolva a pergunta de forma curta.","You answered a question. Briefly ask the other person in return."],
 "understand":["O atendente explicou algo, mas você não compreendeu. Diga isso.","The assistant explained something you did not understand. Say so.","Uma colega diz algo que você não compreende. Explique.","A colleague says something you do not understand. Explain."],
 "repeat":["Você perdeu parte de uma instrução. Peça que diga novamente.","You missed part of an instruction. Ask them to say it again.","Você não ouviu direito uma frase. Peça repetição.","You did not catch a sentence. Ask for repetition."],
 "slowly":["O anúncio foi rápido; peça que falem mais devagar.","The announcement was fast; ask for slower speech.","A pessoa fala depressa demais. Solicite uma velocidade menor.","Someone speaks too fast. Ask for slower speech."],
 "meaning":["Você vê uma expressão desconhecida. Pergunte o significado.","You see an unfamiliar expression. Ask its meaning.","Uma palavra nova apareceu na conversa. Pergunte o que significa.","A new word came up in conversation. Ask what it means."]
};
export type StudyMode="practice"|"transfer"|"retention";
export function studyActivities(phase:EarlyPhase,mode:StudyMode):EarlyActivity[]{
 if(specialStudy[phase.id])return specialActivities(phase.id,mode);
 if(mode==="practice")return makeActivities(phase);
 const list=mode==="transfer"?[...phase.chunks].reverse():[...phase.chunks.slice(1),phase.chunks[0]];
 return list.map(chunk=>({id:phase.id+"."+mode+"."+chunk.id,kind:"recall",chunk,options:[]}));
}
export function studyPrompt(activity:EarlyActivity,mode:StudyMode,locale:SupportLocale){
 if(mode==="practice"||activity.skill)return support(activity.chunk.context,locale);
 const p=assessment[activity.chunk.id];if(!p)throw Error("missing assessment prompt");
 return p[(mode==="retention"?2:0)+(locale==="en-GB"?1:0)];
}
export function languageNote(phase:string,targetLocale:TargetLocale,ui:SupportLocale){
 const es=targetLocale.startsWith("es"),notes:Record<string,[string,string]> = es?{
 "island.location":["Use ¿Dónde está…? para localização. Aquí indica perto; allí/allá indica outro lugar.","Use ¿Dónde está…? for location. Aquí means near you; allí/allá indicates another place."],
 "island.help":["Puedes + infinitivo: puedes ayudarme. Me indica a pessoa ajudada; ¿Puede ayudarme? é formal.","Puedes + infinitive: puedes ayudarme. Me indicates the person receiving help; ¿Puede ayudarme? is formal."],
 "island.book":["Leia o bilhete inteiro; identifique nome, posse e necessidade.","Read the whole note; identify name, possession and need."],
 "island.boss":["Use o que aprendeu; peça esclarecimento se não entender. A avaliação é escrita.","Use what you learnt; ask for clarification if needed. This is a written assessment."],
 "island.state":["Para estado, use estar: estoy bien, estoy cansado/cansada. Não confunda ser com estar.","Use estar for a state: estoy bien, estoy cansado/cansada. Distinguish ser from estar."],
 "island.identify":["Use ser para identificar: es. Mapa é masculino (un mapa), água é agua; aqui sem artigo. Billete e boleto variam por região.","Use ser to identify: es. Mapa is masculine (un mapa); agua here has no article. Billete and boleto vary by region."],
 "island.have":["Tengo = eu tenho; tienes = você tem (informal). Para negar: no tengo. O sujeito pode ficar implícito.","Tengo = I have; tienes = you have (informal). Use no tengo to negate. The subject can be omitted."],
 "island.need":["Necesito = preciso; quiero = quero; quisiera é uma forma educada de pedir. ¿Necesitas…? é informal.","Necesito = I need; quiero = I want; quisiera is a polite request. ¿Necesitas…? is informal."],
 "island.greet":["Em hola, o h não tem som. Buenos días é um cumprimento da manhã.","The h in hola is silent. Buenos días is a morning greeting."],
 "island.courtesy":["Perdón pode pedir licença ou desculpas; disculpe é útil em situações mais formais.","Perdón can attract attention or apologise; disculpe is useful in more formal situations."],
 "island.name":["Me llamo usa um pronome reflexivo. ¿Cómo te llamas? é informal; ¿Cómo se llama usted? é formal.","Me llamo uses a reflexive pronoun. ¿Cómo te llamas? is informal; ¿Cómo se llama usted? is formal."],
 "island.repair":["No vem antes do verbo: no entiendo. Puedes é informal; puede é mais formal.","No precedes the verb: no entiendo. Puedes is informal; puede is more formal."]
 }:{
 "island.location":["Where is…? pergunta localização. Here indica perto de você; there indica outro lugar.","Where is…? asks for a location. Here means near you; there indicates another place."],
 "island.help":["Can you help me? é pedido direto e educado. I need help diz a necessidade; thank you responde à ajuda.","Can you help me? is a direct polite request. I need help expresses the need; thank you acknowledges help."],
 "island.book":["Leia o bilhete inteiro; identifique nome, posse e necessidade.","Read the whole note; identify name, possession and need."],
 "island.boss":["Use o que aprendeu; peça esclarecimento se não entender. A avaliação é escrita.","Use what you learnt; ask for clarification if needed. This is a written assessment."],
 "island.state":["I am → I'm; para perguntar, inverta you are: Are you…? Use not para negar.","I am → I'm; invert you are in questions: Are you…? Use not to make a negative."],
 "island.identify":["What's = what is; it's = it is. Use a antes de map/ticket e não antes de water.","What's = what is; it's = it is. Use a before map/ticket, but not before water."],
 "island.have":["Have indica posse. Do you have…? pergunta; Yes, I do / No, I don't responde. Have you got…? também é natural, especialmente no inglês britânico.","Have expresses possession. Do you have…? asks; Yes, I do / No, I don't answers. Have you got…? is also natural, especially in British English."],
 "island.need":["Need indica necessidade; want, vontade; I'd like é um pedido educado (I would like). Use do em Do you need…?","Need expresses necessity; want expresses desire; I'd like is a polite request (I would like). Use do in Do you need…?"],
 "island.greet":["Em hello, pronuncie o h. Good morning indica a manhã.","Pronounce the h in hello. Good morning is used in the morning."],
 "island.courtesy":["Please deixa pedidos mais educados. Excuse me chama atenção; sorry pede desculpas.","Please softens requests. Excuse me attracts attention; sorry apologises."],
 "island.name":["O sujeito I normalmente aparece. I'm é a contração de I am; what's = what is.","The subject I is normally present. I'm contracts I am; what's contracts what is."],
 "island.repair":["Don't = do not. Use Can you…? para pedir algo; Could you…? é outra forma educada.","Don't contracts do not. Use Can you…? to make a request; Could you…? is another polite form."]
 };
 return notes[phase]?.[ui==="en-GB"?1:0]??"";
}

// Approved context changes the real exercise prompt, not merely a decorative badge.
export function contextualPracticePrompt(a:EarlyActivity,context:string,ui:SupportLocale){
 const places:Record<string,[string,string]>={travel:["na recepção de um hotel","at hotel reception"],work:["no trabalho","at work"],study:["na escola","at school"],daily_life:["numa loja","in a shop"],culture:["num museu","in a museum"],community:["num centro comunitário","at a community centre"]};
 const place=places[context]??places.community,loc=ui==="en-GB"?1:0;
 const prompts:Record<string,[string,string]>={
 "hello":[`Você chega ${place[0]}. Cumprimente sem indicar horário.`,`You arrive ${place[1]}. Greet someone without mentioning the time.`],
 "morning":[`São 9h. Você chega ${place[0]}. Cumprimente.`,`It is 9 am. You arrive ${place[1]}. Greet someone.`],
 "bye":[`Você terminou uma conversa ${place[0]} e vai embora. Despeça-se.`,`Your conversation ${place[1]} is over. Say goodbye.`],
 "thanks":[`Alguém ${place[0]} ajuda você. Agradeça.`,`Someone ${place[1]} helps you. Thank them.`],
 "please":[`Você quer fazer um pedido educado ${place[0]}. Qual expressão usa?`,`You want to make a polite request ${place[1]}. Which expression do you use?`],
 "excuse":[`Você precisa chamar a atenção de alguém ${place[0]}. Peça licença.`,`You need to get someone's attention ${place[1]}. Excuse yourself.`],
 "sorry":[`Você esbarra sem querer em alguém ${place[0]}. Peça desculpas.`,`You accidentally bump into someone ${place[1]}. Apologise.`],
 "my-name":[`Você está ${place[0]}. Represente Ana e diga seu nome.`,`You are ${place[1]}. Play Ana and introduce yourself by name.`],
 "your-name":[`Você conhece alguém ${place[0]}. Pergunte o nome.`,`You meet someone ${place[1]}. Ask their name.`],
 "meet":[`Uma pessoa ${place[0]} acaba de se apresentar. Responda com prazer.`,`Someone ${place[1]} has just introduced themselves. Respond politely.`],
 "and-you":[`Durante uma apresentação ${place[0]}, você já respondeu. Devolva a pergunta.`,`During an introduction ${place[1]}, you have answered. Ask the same question back.`],
 "understand":[`Você não entendeu uma explicação ${place[0]}. Diga isso.`,`You did not understand an explanation ${place[1]}. Say so.`],
 "repeat":[`Você perdeu parte de uma instrução ${place[0]}. Peça repetição.`,`You missed part of an instruction ${place[1]}. Ask for repetition.`],
 "slowly":[`Uma pessoa fala rápido demais ${place[0]}. Peça que fale mais devagar.`,`Someone speaks too fast ${place[1]}. Ask them to speak more slowly.`],
 "meaning":[`Você ouviu uma expressão nova ${place[0]}. Pergunte seu significado.`,`You heard a new expression ${place[1]}. Ask its meaning.`]
 };
 return prompts[a.chunk.id]?.[loc]??(ui==="en-GB"?"Imagine you are "+place[1]+". ":"Imagine que está "+place[0]+". ")+support(a.chunk.context,ui);
}

// Oral practice prompt for the selected phase. No identity or history is exported.
export function phaseConversationPrompt(phase:EarlyPhase,variant:TargetLocale,ui:SupportLocale,context:string){
 const en=ui==="en-GB";
 return [en?"Act as my Lexorune conversation partner.": "Seja meu parceiro de conversação no Lexorune.",en?"Target: "+variant+". Explanations: "+ui+". Situation: "+context+".":"Idioma-alvo: "+variant+". Explicações: "+ui+". Situação: "+context+".",en?"Practise these useful expressions. Use a short original dialogue, one turn at a time; let me answer, give brief feedback and then ask a new question. Use the target language as much as I can understand. Do not collect personal data; use fictional names. Do not claim acoustic pronunciation accuracy from a transcript or certify mastery.":"Pratique estas expressões úteis. Faça um diálogo original e curto, uma interação de cada vez; aguarde minha resposta, dê uma correção breve e faça outra pergunta. Use o idioma-alvo tanto quanto eu consiga compreender. Não recolha dados pessoais; use nomes fictícios. Não certifique domínio nem avalie pronúncia por transcrição.",(specialStudy[phase.id]?specialActivities(phase.id,"practice").map(a=>a.passage?readingText(a,variant):target(a.chunk,variant)):phase.chunks.map(c=>target(c,variant))).filter((v,i,a)=>a.indexOf(v)===i).join(" / "),en?"Finish with a brief summary of what to practise again.":"Termine com um resumo breve do que devo praticar de novo."].join("\n\n");
}

// Initial instruction exposure. Translation remains visible; not an adaptive mastery signal.
export function studyCommand(kind:ActivityKind,variant:TargetLocale,reading=false){const es=variant.startsWith("es");const words:Record<ActivityKind,[string,string]>={discover:["Look.","Mira."],repeat:["Listen and repeat.","Escucha y repite."],listen:reading?["Read and choose.","Lee y elige."]:["Listen and choose.","Escucha y elige."],choose:["Choose.","Elige."],recall:["Write.","Escribe."]};return words[kind][es?1:0];}
// Authoring prerequisites for this increment. Evidence-based immersion is not yet enabled.
export const phaseTeachingRequirements={
  "island.state": {
    "prerequisitePhases": [
      "island.name",
      "island.repair"
    ],
    "grammar": [
      "en.be.present",
      "es.estar.present",
      "es.adjective.agreement"
    ],
    "commands": [
      "look",
      "listen",
      "repeat",
      "choose",
      "read",
      "write"
    ],
    "newChunkIds": [
      "how",
      "fine",
      "tired",
      "not-well"
    ]
  },
  "island.identify": {
    "prerequisitePhases": [
      "island.courtesy"
    ],
    "grammar": [
      "en.be.identify",
      "en.article.a",
      "es.ser.identify",
      "es.article.gender"
    ],
    "commands": [
      "look",
      "listen",
      "repeat",
      "choose",
      "read",
      "write"
    ],
    "newChunkIds": [
      "what-this",
      "water",
      "map",
      "ticket"
    ]
  },
  "island.have": {
    "prerequisitePhases": [
      "island.identify"
    ],
    "grammar": [
      "en.have.present",
      "en.do.question",
      "es.tener.present",
      "es.no.negation"
    ],
    "commands": [
      "look",
      "listen",
      "repeat",
      "choose",
      "read",
      "write"
    ],
    "newChunkIds": [
      "have-map",
      "have-water",
      "yes-have",
      "no-have"
    ]
  },
  "island.need": {
    "prerequisitePhases": [
      "island.have",
      "island.courtesy"
    ],
    "grammar": [
      "en.need.want.present",
      "en.would.like.chunk",
      "es.necesitar.querer.present",
      "es.quisiera.chunk"
    ],
    "commands": [
      "look",
      "listen",
      "repeat",
      "choose",
      "read",
      "write"
    ],
    "newChunkIds": [
      "need-water",
      "like-water",
      "want-map",
      "need-help-question"
    ]
  }
} as const;

// Fixed original graded notes and cumulative challenge; assessment prompts and answer keys vary by mode.
type SpecialTask=CoreChunk&{passage:{en:string;es:string}|null;question:{en:string;es:string}|null;skill:string};
const specialStudy:Record<string,Record<StudyMode,SpecialTask[]>>={
  "island.book": {
    "practice": [
      {
        "id": "name",
        "en": "Ana",
        "es": "Ana",
        "meaning": {
          "pt": "Nome",
          "en": "Name"
        },
        "context": {
          "pt": "Qual é o nome?",
          "en": "What is the name?"
        },
        "aliasesEn": [
          "Ana"
        ],
        "aliasesEs": [
          "Ana"
        ],
        "passage": {
          "en": "Hello. My name is Ana. I have a map. I need water. Where is the station?",
          "es": "Hola. Me llamo Ana. Tengo un mapa. Necesito agua. ¿Dónde está la estación?"
        },
        "question": {
          "en": "What's the name?",
          "es": "¿Cómo se llama?"
        },
        "skill": "reading"
      },
      {
        "id": "item",
        "en": "a map",
        "es": "un mapa",
        "meaning": {
          "pt": "Objeto",
          "en": "Item"
        },
        "context": {
          "pt": "O que a pessoa tem?",
          "en": "What does the person have?"
        },
        "aliasesEn": [
          "a map",
          "map"
        ],
        "aliasesEs": [
          "un mapa",
          "mapa"
        ],
        "passage": {
          "en": "Hello. My name is Ana. I have a map. I need water. Where is the station?",
          "es": "Hola. Me llamo Ana. Tengo un mapa. Necesito agua. ¿Dónde está la estación?"
        },
        "question": {
          "en": "What does the person have?",
          "es": "¿Qué tiene?"
        },
        "skill": "reading"
      },
      {
        "id": "need",
        "en": "water",
        "es": "agua",
        "meaning": {
          "pt": "Necessidade",
          "en": "Need"
        },
        "context": {
          "pt": "Do que a pessoa precisa?",
          "en": "What does the person need?"
        },
        "aliasesEn": [
          "water",
          "water"
        ],
        "aliasesEs": [
          "agua",
          "agua"
        ],
        "passage": {
          "en": "Hello. My name is Ana. I have a map. I need water. Where is the station?",
          "es": "Hola. Me llamo Ana. Tengo un mapa. Necesito agua. ¿Dónde está la estación?"
        },
        "question": {
          "en": "What does the person need?",
          "es": "¿Qué necesita?"
        },
        "skill": "reading"
      }
    ],
    "transfer": [
      {
        "id": "name",
        "en": "Leo",
        "es": "Leo",
        "meaning": {
          "pt": "Nome",
          "en": "Name"
        },
        "context": {
          "pt": "Qual é o nome?",
          "en": "What is the name?"
        },
        "aliasesEn": [
          "Leo"
        ],
        "aliasesEs": [
          "Leo"
        ],
        "passage": {
          "en": "Good morning! My name is Leo. I have water. I need a map. I'm tired.",
          "es": "¡Buenos días! Me llamo Leo. Tengo agua. Necesito un mapa. Estoy cansado."
        },
        "question": {
          "en": "What's the name?",
          "es": "¿Cómo se llama?"
        },
        "skill": "reading"
      },
      {
        "id": "item",
        "en": "water",
        "es": "agua",
        "meaning": {
          "pt": "Objeto",
          "en": "Item"
        },
        "context": {
          "pt": "O que a pessoa tem?",
          "en": "What does the person have?"
        },
        "aliasesEn": [
          "water",
          "water"
        ],
        "aliasesEs": [
          "agua",
          "agua"
        ],
        "passage": {
          "en": "Good morning! My name is Leo. I have water. I need a map. I'm tired.",
          "es": "¡Buenos días! Me llamo Leo. Tengo agua. Necesito un mapa. Estoy cansado."
        },
        "question": {
          "en": "What does the person have?",
          "es": "¿Qué tiene?"
        },
        "skill": "reading"
      },
      {
        "id": "need",
        "en": "a map",
        "es": "un mapa",
        "meaning": {
          "pt": "Necessidade",
          "en": "Need"
        },
        "context": {
          "pt": "Do que a pessoa precisa?",
          "en": "What does the person need?"
        },
        "aliasesEn": [
          "a map",
          "map"
        ],
        "aliasesEs": [
          "un mapa",
          "mapa"
        ],
        "passage": {
          "en": "Good morning! My name is Leo. I have water. I need a map. I'm tired.",
          "es": "¡Buenos días! Me llamo Leo. Tengo agua. Necesito un mapa. Estoy cansado."
        },
        "question": {
          "en": "What does the person need?",
          "es": "¿Qué necesita?"
        },
        "skill": "reading"
      }
    ],
    "retention": [
      {
        "id": "name",
        "en": "Eva",
        "es": "Eva",
        "meaning": {
          "pt": "Nome",
          "en": "Name"
        },
        "context": {
          "pt": "Qual é o nome?",
          "en": "What is the name?"
        },
        "aliasesEn": [
          "Eva"
        ],
        "aliasesEs": [
          "Eva"
        ],
        "passage": {
          "en": "Hello! I'm Eva. I have a ticket. I need water. I'm fine.",
          "es": "¡Hola! Soy Eva. Tengo un billete. Necesito agua. Estoy bien."
        },
        "question": {
          "en": "What's the name?",
          "es": "¿Cómo se llama?"
        },
        "skill": "reading"
      },
      {
        "id": "item",
        "en": "a ticket",
        "es": "un billete",
        "meaning": {
          "pt": "Objeto",
          "en": "Item"
        },
        "context": {
          "pt": "O que a pessoa tem?",
          "en": "What does the person have?"
        },
        "aliasesEn": [
          "a ticket",
          "ticket"
        ],
        "aliasesEs": [
          "un billete",
          "billete",
          "un boleto",
          "boleto",
          "billete",
          "pasaje",
          "un pasaje"
        ],
        "passage": {
          "en": "Hello! I'm Eva. I have a ticket. I need water. I'm fine.",
          "es": "¡Hola! Soy Eva. Tengo un billete. Necesito agua. Estoy bien."
        },
        "question": {
          "en": "What does the person have?",
          "es": "¿Qué tiene?"
        },
        "skill": "reading"
      },
      {
        "id": "need",
        "en": "water",
        "es": "agua",
        "meaning": {
          "pt": "Necessidade",
          "en": "Need"
        },
        "context": {
          "pt": "Do que a pessoa precisa?",
          "en": "What does the person need?"
        },
        "aliasesEn": [
          "water",
          "water"
        ],
        "aliasesEs": [
          "agua",
          "agua"
        ],
        "passage": {
          "en": "Hello! I'm Eva. I have a ticket. I need water. I'm fine.",
          "es": "¡Hola! Soy Eva. Tengo un billete. Necesito agua. Estoy bien."
        },
        "question": {
          "en": "What does the person need?",
          "es": "¿Qué necesita?"
        },
        "skill": "reading"
      }
    ]
  },
  "island.boss": {
    "practice": [
      {
        "id": "greeting",
        "en": "Hello!",
        "es": "¡Hola!",
        "meaning": {
          "pt": "Cumprimento",
          "en": "Greeting"
        },
        "context": {
          "pt": "Cumprimente a pessoa sem mencionar horário.",
          "en": "Greet the person without mentioning the time."
        },
        "aliasesEn": [
          "Hello!",
          "Hi"
        ],
        "aliasesEs": [
          "¡Hola!"
        ],
        "passage": null,
        "question": null,
        "skill": "greeting"
      },
      {
        "id": "introduce",
        "en": "My name is Ana.",
        "es": "Me llamo Ana.",
        "meaning": {
          "pt": "Apresentação",
          "en": "Introduction"
        },
        "context": {
          "pt": "Represente Ana e apresente-se.",
          "en": "Play Ana and introduce yourself."
        },
        "aliasesEn": [
          "My name is Ana.",
          "I'm Ana",
          "I am Ana"
        ],
        "aliasesEs": [
          "Me llamo Ana.",
          "Soy Ana",
          "Mi nombre es Ana"
        ],
        "passage": null,
        "question": null,
        "skill": "introduction"
      },
      {
        "id": "request",
        "en": "I need water.",
        "es": "Necesito agua.",
        "meaning": {
          "pt": "Necessidade",
          "en": "Need"
        },
        "context": {
          "pt": "Você precisa de água. Diga isso.",
          "en": "You need water. Say so."
        },
        "aliasesEn": [
          "I need water.",
          "I need some water"
        ],
        "aliasesEs": [
          "Necesito agua.",
          "Yo necesito agua"
        ],
        "passage": null,
        "question": null,
        "skill": "needs"
      },
      {
        "id": "location",
        "en": "Where is the station?",
        "es": "¿Dónde está la estación?",
        "meaning": {
          "pt": "Localização",
          "en": "Location"
        },
        "context": {
          "pt": "Pergunte onde fica a estação.",
          "en": "Ask where the station is."
        },
        "aliasesEn": [
          "Where is the station?",
          "Where's the station",
          "Where is the train station"
        ],
        "aliasesEs": [
          "¿Dónde está la estación?",
          "Dónde queda la estación"
        ],
        "passage": null,
        "question": null,
        "skill": "location"
      },
      {
        "id": "repair",
        "en": "Can you repeat that, please?",
        "es": "¿Puedes repetirlo, por favor?",
        "meaning": {
          "pt": "Esclarecimento",
          "en": "Clarification"
        },
        "context": {
          "pt": "Não ouviu bem. Peça repetição educadamente.",
          "en": "You missed what was said. Politely ask for repetition."
        },
        "aliasesEn": [
          "Can you repeat that, please?",
          "Could you repeat that please",
          "Can you repeat please",
          "Can you repeat it please"
        ],
        "aliasesEs": [
          "¿Puedes repetirlo, por favor?",
          "Puede repetirlo por favor",
          "Puedes repetir por favor",
          "Puede repetir por favor"
        ],
        "passage": null,
        "question": null,
        "skill": "repair"
      },
      {
        "id": "help",
        "en": "Can you help me?",
        "es": "¿Puedes ayudarme?",
        "meaning": {
          "pt": "Ajuda",
          "en": "Help"
        },
        "context": {
          "pt": "Peça ajuda ao atendente.",
          "en": "Ask the assistant to help you."
        },
        "aliasesEn": [
          "Can you help me?",
          "Could you help me",
          "Can you help me please"
        ],
        "aliasesEs": [
          "¿Puedes ayudarme?",
          "Puede ayudarme",
          "Me puedes ayudar",
          "Me puede ayudar"
        ],
        "passage": null,
        "question": null,
        "skill": "help"
      },
      {
        "id": "read",
        "en": "a map",
        "es": "un mapa",
        "meaning": {
          "pt": "Compreensão",
          "en": "Reading"
        },
        "context": {
          "pt": "Do que a pessoa do bilhete precisa?",
          "en": "What does the person in the note need?"
        },
        "aliasesEn": [
          "a map",
          "map"
        ],
        "aliasesEs": [
          "un mapa",
          "mapa"
        ],
        "passage": {
          "en": "Hello. I'm Eva. I have water. I need a map.",
          "es": "Hola. Soy Eva. Tengo agua. Necesito un mapa."
        },
        "question": {
          "en": "What does the person need?",
          "es": "¿Qué necesita?"
        },
        "skill": "reading"
      }
    ],
    "transfer": [
      {
        "id": "greeting",
        "en": "Good morning!",
        "es": "¡Buenos días!",
        "meaning": {
          "pt": "Cumprimento",
          "en": "Greeting"
        },
        "context": {
          "pt": "São 8h. Cumprimente o Guardião da manhã.",
          "en": "It is 8 am. Greet the Guardian for the morning."
        },
        "aliasesEn": [
          "Good morning!"
        ],
        "aliasesEs": [
          "¡Buenos días!"
        ],
        "passage": null,
        "question": null,
        "skill": "greeting"
      },
      {
        "id": "introduce",
        "en": "My name is Leo.",
        "es": "Me llamo Leo.",
        "meaning": {
          "pt": "Apresentação",
          "en": "Introduction"
        },
        "context": {
          "pt": "Represente Leo e apresente-se.",
          "en": "Play Leo and introduce yourself."
        },
        "aliasesEn": [
          "My name is Leo.",
          "I'm Leo",
          "I am Leo"
        ],
        "aliasesEs": [
          "Me llamo Leo.",
          "Soy Leo",
          "Mi nombre es Leo"
        ],
        "passage": null,
        "question": null,
        "skill": "introduction"
      },
      {
        "id": "request",
        "en": "I need a map.",
        "es": "Necesito un mapa.",
        "meaning": {
          "pt": "Necessidade",
          "en": "Need"
        },
        "context": {
          "pt": "Você precisa de um mapa. Diga isso.",
          "en": "You need a map. Say so."
        },
        "aliasesEn": [
          "I need a map."
        ],
        "aliasesEs": [
          "Necesito un mapa.",
          "Yo necesito un mapa"
        ],
        "passage": null,
        "question": null,
        "skill": "needs"
      },
      {
        "id": "location",
        "en": "Where is the station?",
        "es": "¿Dónde está la estación?",
        "meaning": {
          "pt": "Localização",
          "en": "Location"
        },
        "context": {
          "pt": "Pergunte onde fica a estação.",
          "en": "Ask where the station is."
        },
        "aliasesEn": [
          "Where is the station?",
          "Where's the station",
          "Where is the train station"
        ],
        "aliasesEs": [
          "¿Dónde está la estación?",
          "Dónde queda la estación"
        ],
        "passage": null,
        "question": null,
        "skill": "location"
      },
      {
        "id": "repair",
        "en": "Can you repeat that, please?",
        "es": "¿Puedes repetirlo, por favor?",
        "meaning": {
          "pt": "Esclarecimento",
          "en": "Clarification"
        },
        "context": {
          "pt": "Não ouviu bem. Peça repetição educadamente.",
          "en": "You missed what was said. Politely ask for repetition."
        },
        "aliasesEn": [
          "Can you repeat that, please?",
          "Could you repeat that please",
          "Can you repeat please",
          "Can you repeat it please"
        ],
        "aliasesEs": [
          "¿Puedes repetirlo, por favor?",
          "Puede repetirlo por favor",
          "Puedes repetir por favor",
          "Puede repetir por favor"
        ],
        "passage": null,
        "question": null,
        "skill": "repair"
      },
      {
        "id": "help",
        "en": "Can you help me?",
        "es": "¿Puedes ayudarme?",
        "meaning": {
          "pt": "Ajuda",
          "en": "Help"
        },
        "context": {
          "pt": "Peça ajuda ao atendente.",
          "en": "Ask the assistant to help you."
        },
        "aliasesEn": [
          "Can you help me?",
          "Could you help me",
          "Can you help me please"
        ],
        "aliasesEs": [
          "¿Puedes ayudarme?",
          "Puede ayudarme",
          "Me puedes ayudar",
          "Me puede ayudar"
        ],
        "passage": null,
        "question": null,
        "skill": "help"
      },
      {
        "id": "read",
        "en": "water",
        "es": "agua",
        "meaning": {
          "pt": "Compreensão",
          "en": "Reading"
        },
        "context": {
          "pt": "Do que a pessoa do bilhete precisa?",
          "en": "What does the person in the note need?"
        },
        "aliasesEn": [
          "water"
        ],
        "aliasesEs": [
          "agua"
        ],
        "passage": {
          "en": "Good morning. I'm Ana. I have a map. I need water.",
          "es": "Buenos días. Soy Ana. Tengo un mapa. Necesito agua."
        },
        "question": {
          "en": "What does the person need?",
          "es": "¿Qué necesita?"
        },
        "skill": "reading"
      }
    ],
    "retention": [
      {
        "id": "greeting",
        "en": "Hello!",
        "es": "¡Hola!",
        "meaning": {
          "pt": "Cumprimento",
          "en": "Greeting"
        },
        "context": {
          "pt": "Cumprimente a pessoa sem mencionar horário.",
          "en": "Greet the person without mentioning the time."
        },
        "aliasesEn": [
          "Hello!",
          "Hi"
        ],
        "aliasesEs": [
          "¡Hola!"
        ],
        "passage": null,
        "question": null,
        "skill": "greeting"
      },
      {
        "id": "introduce",
        "en": "My name is Eva.",
        "es": "Me llamo Eva.",
        "meaning": {
          "pt": "Apresentação",
          "en": "Introduction"
        },
        "context": {
          "pt": "Represente Eva e apresente-se.",
          "en": "Play Eva and introduce yourself."
        },
        "aliasesEn": [
          "My name is Eva.",
          "I'm Eva",
          "I am Eva"
        ],
        "aliasesEs": [
          "Me llamo Eva.",
          "Soy Eva",
          "Mi nombre es Eva"
        ],
        "passage": null,
        "question": null,
        "skill": "introduction"
      },
      {
        "id": "request",
        "en": "I need water.",
        "es": "Necesito agua.",
        "meaning": {
          "pt": "Necessidade",
          "en": "Need"
        },
        "context": {
          "pt": "Você precisa de água. Diga isso.",
          "en": "You need water. Say so."
        },
        "aliasesEn": [
          "I need water.",
          "I need some water"
        ],
        "aliasesEs": [
          "Necesito agua.",
          "Yo necesito agua"
        ],
        "passage": null,
        "question": null,
        "skill": "needs"
      },
      {
        "id": "location",
        "en": "Where is the station?",
        "es": "¿Dónde está la estación?",
        "meaning": {
          "pt": "Localização",
          "en": "Location"
        },
        "context": {
          "pt": "Você quer chegar de trem. Pergunte onde fica a estação.",
          "en": "You want to take a train. Ask where the station is."
        },
        "aliasesEn": [
          "Where is the station?",
          "Where's the station",
          "Where is the train station"
        ],
        "aliasesEs": [
          "¿Dónde está la estación?",
          "Dónde queda la estación"
        ],
        "passage": null,
        "question": null,
        "skill": "location"
      },
      {
        "id": "repair",
        "en": "I don't understand.",
        "es": "No entiendo.",
        "meaning": {
          "pt": "Esclarecimento",
          "en": "Clarification"
        },
        "context": {
          "pt": "Não compreendeu o que foi dito. Diga isso.",
          "en": "You did not understand. Say so."
        },
        "aliasesEn": [
          "I don't understand.",
          "I do not understand"
        ],
        "aliasesEs": [
          "No entiendo.",
          "No comprendo"
        ],
        "passage": null,
        "question": null,
        "skill": "repair"
      },
      {
        "id": "help",
        "en": "Can you help me?",
        "es": "¿Puedes ayudarme?",
        "meaning": {
          "pt": "Ajuda",
          "en": "Help"
        },
        "context": {
          "pt": "Peça ajuda ao atendente.",
          "en": "Ask the assistant to help you."
        },
        "aliasesEn": [
          "Can you help me?",
          "Could you help me",
          "Can you help me please"
        ],
        "aliasesEs": [
          "¿Puedes ayudarme?",
          "Puede ayudarme",
          "Me puedes ayudar",
          "Me puede ayudar"
        ],
        "passage": null,
        "question": null,
        "skill": "help"
      },
      {
        "id": "read",
        "en": "a map",
        "es": "un mapa",
        "meaning": {
          "pt": "Compreensão",
          "en": "Reading"
        },
        "context": {
          "pt": "Do que a pessoa do bilhete precisa?",
          "en": "What does the person in the note need?"
        },
        "aliasesEn": [
          "a map",
          "map"
        ],
        "aliasesEs": [
          "un mapa",
          "mapa"
        ],
        "passage": {
          "en": "Hello. I'm Leo. I have a ticket. I need a map.",
          "es": "Hola. Soy Leo. Tengo un billete. Necesito un mapa."
        },
        "question": {
          "en": "What does the person need?",
          "es": "¿Qué necesita?"
        },
        "skill": "reading"
      }
    ]
  }
};
function specialActivities(id:string,mode:StudyMode):EarlyActivity[]{return specialStudy[id][mode].map(x=>({id:id+"."+mode+"."+x.id,kind:"recall",chunk:x,options:[],passage:x.passage??undefined,question:x.question??undefined,skill:x.skill}));}
export function readingText(a:EarlyActivity,locale:TargetLocale){return a.passage?(locale.startsWith("es")?a.passage.es:a.passage.en):"";}
export function readingQuestion(a:EarlyActivity,locale:TargetLocale){return a.question?(locale.startsWith("es")?a.question.es:a.question.en):"";}
export function skillLabel(skill:string,ui:SupportLocale){const labels:Record<string,[string,string]>={reading:["Compreensão de leitura","Reading comprehension"],greeting:["Cumprimentos","Greetings"],introduction:["Apresentação","Introduction"],needs:["Necessidades","Needs"],location:["Localização","Location"],repair:["Esclarecimento","Clarification"],help:["Pedir ajuda","Asking for help"]};return labels[skill]?.[ui==="en-GB"?1:0]??skill;}
export const finalTeachingRequirements={
  "island.location": {
    "prerequisitePhases": [
      "island.identify",
      "island.need"
    ],
    "grammar": [
      "en.where.be",
      "es.donde.estar",
      "en.es.location.adverbs"
    ],
    "commands": [
      "look",
      "listen",
      "repeat",
      "choose",
      "read",
      "write"
    ],
    "newChunkIds": [
      "where-station",
      "here",
      "there",
      "where-water"
    ]
  },
  "island.help": {
    "prerequisitePhases": [
      "island.repair",
      "island.need",
      "island.location"
    ],
    "grammar": [
      "en.can.request",
      "es.poder.infinitive",
      "es.object.me"
    ],
    "commands": [
      "look",
      "listen",
      "repeat",
      "choose",
      "read",
      "write"
    ],
    "newChunkIds": [
      "can-help",
      "need-help",
      "lost",
      "help-thanks"
    ]
  }
} as const;
