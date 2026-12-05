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

// Separate contextual assessment prompts (no translation or model on the assessment screen).
const assessment:Record<string,readonly [string,string,string,string]>={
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
 if(mode==="practice")return makeActivities(phase);
 const list=mode==="transfer"?[...phase.chunks].reverse():[...phase.chunks.slice(1),phase.chunks[0]];
 return list.map(chunk=>({id:phase.id+"."+mode+"."+chunk.id,kind:"recall",chunk,options:[]}));
}
export function studyPrompt(activity:EarlyActivity,mode:StudyMode,locale:SupportLocale){
 if(mode==="practice")return support(activity.chunk.context,locale);
 const p=assessment[activity.chunk.id];if(!p)throw Error("missing assessment prompt");
 return p[(mode==="retention"?2:0)+(locale==="en-GB"?1:0)];
}
export function languageNote(phase:string,targetLocale:TargetLocale,ui:SupportLocale){
 const es=targetLocale.startsWith("es"),notes:Record<string,[string,string]> = es?{
 "island.greet":["Em hola, o h não tem som. Buenos días é um cumprimento da manhã.","The h in hola is silent. Buenos días is a morning greeting."],
 "island.courtesy":["Perdón pode pedir licença ou desculpas; disculpe é útil em situações mais formais.","Perdón can attract attention or apologise; disculpe is useful in more formal situations."],
 "island.name":["Me llamo usa um pronome reflexivo. ¿Cómo te llamas? é informal; ¿Cómo se llama usted? é formal.","Me llamo uses a reflexive pronoun. ¿Cómo te llamas? is informal; ¿Cómo se llama usted? is formal."],
 "island.repair":["No vem antes do verbo: no entiendo. Puedes é informal; puede é mais formal.","No precedes the verb: no entiendo. Puedes is informal; puede is more formal."]
 }:{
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
 return prompts[a.chunk.id]?.[loc]??support(a.chunk.context,ui);
}

// Oral practice prompt for the selected phase. No identity or history is exported.
export function phaseConversationPrompt(phase:EarlyPhase,variant:TargetLocale,ui:SupportLocale,context:string){
 const en=ui==="en-GB";
 return [en?"Act as my Lexorune conversation partner.": "Seja meu parceiro de conversação no Lexorune.",en?"Target: "+variant+". Explanations: "+ui+". Situation: "+context+".":"Idioma-alvo: "+variant+". Explicações: "+ui+". Situação: "+context+".",en?"Practise these useful expressions. Use a short original dialogue, one turn at a time; let me answer, give brief feedback and then ask a new question. Use the target language as much as I can understand. Do not collect personal data; use fictional names. Do not claim acoustic pronunciation accuracy from a transcript or certify mastery.":"Pratique estas expressões úteis. Faça um diálogo original e curto, uma interação de cada vez; aguarde minha resposta, dê uma correção breve e faça outra pergunta. Use o idioma-alvo tanto quanto eu consiga compreender. Não recolha dados pessoais; use nomes fictícios. Não certifique domínio nem avalie pronúncia por transcrição.",phase.chunks.map(c=>target(c,variant)).join(" / "),en?"Finish with a brief summary of what to practise again.":"Termine com um resumo breve do que devo praticar de novo."].join("\n\n");
}
