import type {Bilingual,CoreChunk,EarlyActivity,TargetLocale} from "../../study/core.ts";
import {target} from "../../early-island.ts";
import {lexoVoice} from "../../lexo-voice.ts";
import {referenceLesson} from "./reference-lessons.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
type Confusion={trigger:Bilingual;feedback:Bilingual;retry:Bilingual};
const notes:Record<string,Bilingual>={
 thanks:b("Agradeça por algo recebido; para responder ao agradecimento, use a expressão de resposta.","Thank someone for something received; responding to thanks is a different function."),
 welcome:b("Você recebeu um agradecimento, não um pedido. Responda à gratidão.","You received thanks, not a request. Respond to the thanks."),
 excuse:b("Você quer chamar a atenção ou pedir licença, não pedir desculpas por um acidente.","You want to attract attention or ask permission, not apologise for an accident."),
 sorry:b("Aqui houve um engano ou acidente. A intenção é pedir desculpas.","A mistake or accident happened here. The intention is to apologise."),
 please:b("Use a fórmula de cortesia para tornar um pedido educado, não para agradecer.","Use the polite formula to soften a request, not to thank someone."),
 favour:b("Você está pedindo ajuda com um favor, não apenas um instante.","You are asking someone for a favour, not simply for a moment."),
 moment:b("Peça um instante; não é uma ordem para sair.","Ask for a moment; this is not an instruction to leave."),
 wait:b("Peça que a pessoa espere, não que lhe dê passagem.","Ask the person to wait, not to let you pass."),
 pass:b("Peça permissão para passar fisicamente, não para esperar.","Ask permission to pass physically, not to wait."),
 "no-problem":b("Tranquilize quem pediu desculpas; não é preciso desculpar-se novamente.","Reassure the person who apologised; you need not apologise again."),
 "my-name":b("Dê o seu nome no papel da personagem; não pergunte o nome do outro.","Give your name in the role; don't ask for the other person's name."),
 "your-name":b("Você quer descobrir o nome do interlocutor, não dizer o seu.","You want to find out the speaker's name, not give your own."),
 "who-name":b("A pergunta é sobre outra pessoa, não sobre quem está falando com você.","The question concerns another person, not the person speaking to you."),
 "where-from":b("Pergunte a origem da pessoa; não confunda origem com localização atual.","Ask where the person is from; origin is not their current location."),
 from:b("Diga a origem da personagem, não onde ela está agora.","State the character's origin, not where they are now."),
 understand:b("Diga que não compreendeu. Pedir repetição é uma ação relacionada, mas diferente.","Say you did not understand. Asking for repetition is related but different."),
 repeat:b("Peça a mesma fala novamente; falar devagar e falar alto são pedidos diferentes.","Ask to hear the same utterance again; slower and louder speech are different requests."),
 slowly:b("O problema é a velocidade, não o volume da voz.","The problem is speed, not the volume of the voice."),
 "slow-down":b("Peça um ritmo de fala mais lento, não maior volume.","Ask for slower speech, not greater volume."),
 "speak-up":b("O volume é baixo; peça uma voz mais alta, não necessariamente mais lenta.","The volume is low; ask for louder speech, not necessarily slower speech."),
 question:b("Uma pergunta pede informação; uma resposta fornece informação.","A question asks for information; an answer provides it."),
 answer:b("Uma resposta fornece informação à pergunta anterior.","An answer supplies information in response to a question."),
 sentence:b("Uma frase é uma unidade de fala ou escrita, não necessariamente uma única palavra.","A sentence is an utterance, not necessarily a single word."),
 word:b("O alvo é uma palavra, não a frase completa.","The target is a word, not the whole sentence."),
 hungry:b("Fome é necessidade de comer; sede é necessidade de beber.","Hunger is needing food; thirst is needing a drink."),
 thirsty:b("Sede é necessidade de beber, não de comer.","Thirst is needing a drink, not food."),
 hot:b("Aqui a sensação é de calor, não frio.","Here the feeling is hot, not cold."),
 cold:b("Aqui a sensação é de frio, não calor.","Here the feeling is cold, not hot."),
 "very-tired":b("A expressão intensifica o cansaço, não muda para outra emoção.","The phrase intensifies tiredness; it does not change to another emotion."),
 whose:b("Pergunte quem é o dono; identificar o objeto não responde sobre posse.","Ask who owns it; identifying the object does not establish ownership."),
 "this-mine":b("Responda que o objeto lhe pertence; não repita a pergunta.","Say the object is yours; do not repeat the question."),
 "have-map":b("Diga o que possui, não apenas o nome do objeto.","State what you have, not just the object's name."),
 "no-ticket":b("A situação exige ausência de passagem; preserve a negação.","The situation calls for not having a ticket; keep the negative."),
 "need-water":b("Declare uma necessidade; pedir educadamente e identificar água têm outras funções.","State a need; politely ordering and identifying water have different functions."),
 "like-water":b("Faça um pedido cortês de água, não apenas uma afirmação de necessidade.","Make a polite request for water, not merely a statement of need."),
 "only-water":b("Peça somente água, não água adicional.","Ask for water only, not additional water."),
 "more-water":b("Peça água adicional; não restrinja o pedido a somente água.","Ask for more water; don't restrict the order to water only."),
 price:b("Pergunte o valor do produto; pedir a conta e escolher pagamento são passos distintos.","Ask the price of the item; asking for the bill and choosing payment are different steps."),
 bill:b("Peça a conta depois do consumo; não pergunte apenas o preço de um produto.","Ask for the bill after consuming; do not merely ask the price of one item."),
 card:b("Pergunte se o pagamento por cartão é possível, não o preço.","Ask whether card payment is possible, not the price."),
 "where-station":b("O serviço procurado é a estação; mantenha a pergunta de localização.","The place you need is the station; keep the location question."),
 here:b("Aqui aponta para onde você está; ali indica outro local.","Here points to where you are; there indicates another place."),
 there:b("Ali aponta para outro lugar; aqui indica onde você está.","There points to another place; here indicates where you are."),
 left:b("Esquerda e direita são opostas; observe o sentido da seta.","Left and right are opposites; notice the arrow's direction."),
 right:b("Direita e esquerda são opostas; observe o sentido da seta.","Right and left are opposites; notice the arrow's direction."),
 straight:b("Siga em frente sem virar; esquerda e direita mudam o caminho.","Go straight without turning; left and right change the route."),
 near:b("Perto indica pouca distância; longe indica maior distância.","Near indicates a short distance; far indicates a greater distance."),
 far:b("Longe indica maior distância, não proximidade.","Far indicates a greater distance, not proximity."),
 "go-back":b("Volte pelo caminho, em vez de continuar em frente.","Go back along the route rather than continuing forwards."),
 "can-help":b("Peça ajuda diretamente ao interlocutor; declarar necessidade não é a mesma pergunta.","Ask the speaker directly for help; stating a need is not the same question."),
 "need-help":b("Declare que precisa de ajuda; não confunda com estar perdido ou apenas agradecer.","State that you need help; distinguish this from being lost or thanking someone."),
 lost:b("Explique que não sabe o caminho, não apenas que precisa de ajuda.","Explain that you do not know the way, not just that you need help."),
 doctor:b("Peça um médico, não a polícia; observe a necessidade médica da situação.","Ask for a doctor, not the police; notice the medical need."),
 ambulance:b("Peça uma ambulância; um médico e um veículo de emergência não são a mesma coisa.","Ask for an ambulance; a doctor and an emergency vehicle are not the same."),
 "call-now":b("Peça uma chamada imediata; a expressão indica urgência de tempo.","Ask for an immediate call; the phrase indicates urgency."),
 "come-in":b("Convide a entrar; não peça que a pessoa se sente ou se levante.","Invite someone in; do not ask them to sit or stand."),
 "come-on":b("Incentive a seguir; não é o mesmo convite que entrar.","Encourage someone to get going; it is not the same as inviting them inside."),
 "look-out":b("É um aviso de perigo próximo, não uma instrução de direção.","This warns of nearby danger, not a direction."),
 "sit-down":b("A pessoa deve sentar; levantar é o movimento inverso.","The person should sit; standing is the opposite movement."),
 "stand-up":b("A pessoa deve levantar; sentar é o movimento inverso.","The person should stand; sitting is the opposite movement.")
};
// Targeted notes for the previously generic portions of the Island bank.
const addedNotes:Record<string,Bilingual>={
 "water-please":b("Você está pedindo água, não identificando o líquido. Use a fórmula de cortesia.","You are requesting water, not identifying the liquid. Use the polite request."),
 "okay":b("Aceite o pedido ou confirme que entendeu; não é necessário agradecer ou se desculpar.","Accept the request or confirm understanding; no need to thank or apologise."),
 "meet":b("Use esta fórmula no primeiro encontro; não é a pergunta do nome.","Use this formula at the first meeting; it is not asking for a name."),
 "and-you":b("Devolva a mesma pergunta ao interlocutor sem repeti-la por inteiro.","Return the same question to the speaker without repeating it in full."),
 "are-ana":b("Confirme se a pessoa é Ana; não pergunte seu nome livremente.","Check whether the person is Ana rather than asking their name openly."),
 "yes-ana":b("A resposta confirma sua identidade em primeira pessoa.","The reply confirms your identity in the first person."),
 "meaning":b("Peça o significado da expressão; pedir repetição não esclarece necessariamente o sentido.","Ask what the expression means; repetition alone may not clarify meaning."),
 "again":b("Peça outra repetição, não uma explicação nem mudança de assunto.","Ask to hear it once more, not for an explanation or change of subject."),
 "help-please":b("Você precisa de auxílio; não está oferecendo ajuda.","You need assistance; you are not offering it."),
 "speak":b("Explique que ainda não fala bem o idioma; não diga que não entendeu uma fala específica.","Explain that you do not yet speak the language well, rather than that you missed one utterance."),
 "listen":b("Peça que a outra pessoa ouça você; não peça que ela fale mais alto.","Ask the other person to listen to you, not to speak louder."),
 "speak-question":b("Pergunte se o interlocutor fala o idioma, não como determinada palavra se diz.","Ask whether the interlocutor speaks the language, not how to say a particular word."),
 "say":b("Pergunte como se diz algo, não o que uma expressão significa.","Ask how to say something, rather than what an expression means."),
 "how":b("Pergunte como a pessoa está, não quem ela é ou de onde vem.","Ask how the person is, not who they are or where they come from."),
 "fine":b("Expresse bem-estar, sem confundir com felicidade intensa ou cansaço.","Express being well, rather than strong happiness or tiredness."),
 "tired":b("Cansaço é diferente de tristeza, fome ou sede.","Tiredness differs from sadness, hunger and thirst."),
 "not-well":b("Negue o bem-estar; não é necessário especificar uma doença.","Say you are not well; you need not name an illness."),
 "happy":b("Expresse alegria, não apenas ausência de problema.","Express happiness, not merely the absence of a problem."),
 "sad":b("Expresse tristeza, não cansaço físico.","Express sadness rather than physical tiredness."),
 "are-tired":b("Pergunte sobre o cansaço da outra pessoa; não descreva o seu.","Ask about the other person's tiredness, not your own."),
 "what-this":b("Pergunte o que é o objeto; não pergunte a quem pertence.","Ask what the object is, not who owns it."),
 "water":b("Identifique o líquido; para fazer um pedido use a fórmula de cortesia.","Identify the liquid; use a polite request when ordering."),
 "map":b("Identifique o mapa; um bilhete é usado para a viagem, não para mostrar o caminho.","Identify the map; a ticket is for travel, not showing the route."),
 "ticket":b("Identifique o bilhete de viagem, não o mapa.","Identify the travel ticket, not the map."),
 "phone":b("Identifique o aparelho; ainda não precisa explicar como usá-lo.","Identify the device; you need not explain how to use it."),
 "bag":b("Identifique a bolsa, não seu conteúdo nem dono.","Identify the bag rather than its contents or owner."),
 "book":b("Identifique um livro, não um mapa ou bilhete.","Identify a book rather than a map or ticket."),
 "key":b("Identifique a chave, o objeto usado para abrir uma fechadura.","Identify the key, the object used to open a lock."),
 "have-water":b("Pergunte se a pessoa tem água, não se quer água.","Ask whether the person has water, not whether they want it."),
 "yes-have":b("Confirme a posse de forma breve; não repita necessariamente o objeto.","Confirm possession briefly; you need not repeat the object."),
 "no-have":b("Negue a posse. A resposta precisa manter a negação.","Deny possession. The reply must keep the negative."),
 "what-have":b("Pergunte o que ela tem, não o que ela precisa.","Ask what she has, not what she needs."),
 "want-map":b("Desejo não é o mesmo que necessidade ou posse. Diga o que quer.","Wanting is different from needing or having. Say what you want."),
 "need-help-question":b("Pergunte se a outra pessoa precisa de ajuda; não faça um pedido para si.","Ask if the other person needs help, rather than requesting help for yourself."),
 "coffee":b("Faça um pedido de um café, com cortesia; não use o plural para um só.","Politely order one coffee; don't use the plural for just one."),
 "what-need":b("Pergunte a necessidade dela, não o que ela já possui.","Ask what she needs, not what she already has."),
 "bread":b("Peça pão; a expressão indica uma quantidade não especificada.","Order bread; the phrase indicates an unspecified amount."),
 "food":b("Declare uma necessidade de comida, não peça um alimento específico.","State a need for food, rather than ordering a specific item."),
 "two-coffees":b("São duas unidades de café: observe o número e o plural.","Order two coffees: pay attention to the number and plural."),
 "apple-please":b("Peça uma maçã; a quantidade é uma, com cortesia.","Politely ask for one apple."),
 "carrot-please":b("Peça uma cenoura, não uma maçã nem uma instrução de cozinha.","Ask for a carrot, not an apple or a cooking instruction."),
 "egg-please":b("Peça um ovo, não vários nem uma instrução de fritura.","Order one egg, not several or a frying instruction."),
 "milk-please":b("Peça leite sem especificar uma unidade; use a fórmula de pedido.","Order milk without specifying a unit; use the request formula."),
 "chop":b("A ação é cortar em pedaços, não fritar.","The action is chopping, not frying."),
 "fry":b("A ação é fritar o ovo, não cortar ou guardar.","The action is frying the egg, not cutting or putting it away."),
 "fridge":b("A instrução é pôr o item no frigorífico/geladeira, não prepará-lo.","The instruction is to put the item in the fridge, not prepare it."),
 "buy":b("Declare que deseja comprar este item; não pergunte o preço.","State that you want to buy the item, rather than asking the price."),
 "takeaway":b("Peça para levar, não consumir no local.","Ask to take it away, rather than eat in."),
 "two-euros":b("O preço é dois euros; confira a quantidade, não a forma de pagamento.","The price is two euros; check the amount, not the payment method."),
 "five-euros":b("O preço é cinco euros; confira a quantidade, não a forma de pagamento.","The price is five euros; check the amount, not the payment method."),
 "where-water":b("Pergunte a localização da água, não peça uma quantidade.","Ask where the water is, rather than requesting an amount."),
 "hotel":b("Pergunte onde fica o hotel, não a estação.","Ask where the hotel is, rather than the station."),
 "toilet":b("Pergunte onde fica o banheiro; a intenção é localizar um serviço.","Ask where the toilet is; the intention is finding a facility."),
 "street":b("Reconheça a rua como lugar; não confunda com uma ordem de direção.","Recognise the street as a place, not a directional instruction."),
 "look-for":b("Diga o que está procurando; não responda indicando uma direção.","Say what you are looking for, rather than giving a direction."),
 "help-thanks":b("A ajuda já foi prestada; agradeça em vez de pedir novamente.","Help has already been given; thank the person rather than repeating the request."),
 "police":b("Solicite contato com a polícia; não confunda com atendimento médico.","Request the police rather than medical assistance."),
 "emergency":b("Comunique a urgência da situação, sem especificar um serviço errado.","Communicate the emergency without specifying the wrong service.")
};

// Authored per-lesson catalogue data in the common format. Any lesson may
// declare confusions, guide lines, achievement groups and a feedback
// profile here; no lesson owns a separate feedback module or format.
type AuthoredConfusion=Confusion&{feedbackEs?:Bilingual};
const authoredRetry=b("Observe a situação na próxima tentativa.","Notice the situation on your next attempt.");
const authoredConfusions:Record<string,AuthoredConfusion>={
 hello:{trigger:b("Cumprimento geral e horário.","General and time-specific greetings."),feedback:b("Para um cumprimento geral, não é preciso indicar o horário.","A general greeting need not refer to the time."),retry:authoredRetry},
 morning:{trigger:b("Chegada de manhã e desejo de bom dia.","Morning arrival and wishing someone a good day."),feedback:b("Na chegada de manhã, cumprimente pelo horário. Ao sair, você pode desejar um bom dia.","On arrival in the morning, greet for the time. On leaving, you can wish someone a good day."),retry:authoredRetry},
 "greet-afternoon":{trigger:b("Manhã e tarde.","Morning and afternoon."),feedback:b("Observe o horário: aqui é tarde, não manhã.","Notice the time: it is afternoon, not morning."),retry:authoredRetry},
 "greet-evening":{trigger:b("Chegada e despedida à noite.","Arrival and departure at night."),feedback:b("Good evening é para a chegada; good night normalmente é despedida.","Good evening is for arrival; good night is normally a farewell."),retry:authoredRetry},
 "greet-night":{trigger:b("Chegada e despedida à noite.","Arrival and departure at night."),feedback:b("Good night normalmente é despedida, não cumprimento na chegada.","Good night is normally a farewell, not an arrival greeting."),feedbackEs:b("Buenas noches funciona na chegada e na despedida à noite.","Buenas noches works for both arrival and departure at night."),retry:authoredRetry},
 bye:{trigger:b("Cumprimento e despedida.","Greeting and farewell."),feedback:b("Aqui a conversa terminou: use uma despedida geral.","The conversation has ended: use a general farewell."),retry:authoredRetry},
 "greet-day":{trigger:b("Cumprimento de manhã e desejo de bom dia.","Morning greeting and wishing someone a good day."),feedback:b("Ao sair, você quer desejar que a pessoa tenha um bom dia.","On leaving, you want to wish the person a good day."),retry:authoredRetry}
};
export function authoredConfusion(chunkId:string,variant:TargetLocale):Confusion|undefined{
 const c=Object.hasOwn(authoredConfusions,chunkId)?authoredConfusions[chunkId]:undefined;if(!c)return;
 return c.feedbackEs&&variant.startsWith("es")?{trigger:c.trigger,feedback:c.feedbackEs,retry:c.retry}:{trigger:c.trigger,feedback:c.feedback,retry:c.retry};
}
export type GuideStage="intro"|"apply"|"practiceDone"|"verified"|"partial"|"preview";
type FeedbackProfile={inconclusive?:Bilingual;spelling:Bilingual;readingListen:{text:Bilingual;onlyCorrect:boolean};chosenPrefix:boolean;recall?:Bilingual;noteKinds:"all"|"choose-listen"};
const defaultFeedbackProfile:FeedbackProfile={spelling:b("A expressão foi reconhecida. Confira a grafia e os acentos no modelo.","The phrase was recognised. Check spelling and accents in the model."),readingListen:{text:b("A alternativa em texto não verifica sua escuta.","The text alternative does not verify your listening."),onlyCorrect:false},chosenPrefix:true,noteKinds:"all"};
export type AuthoredLessonGuide={fixedLinePrefix?:string;lines:Partial<Record<GuideStage,Bilingual>>;achievementGroups?:readonly (readonly string[])[];feedback?:FeedbackProfile};
export const authoredLessonGuides:Record<string,AuthoredLessonGuide>={
 "island.greet":{fixedLinePrefix:"lesson:greet",achievementGroups:[["hello","morning","greet-afternoon","greet-evening"],["bye","greet-day"]],
  lines:{
   intro:b(lexoVoice("meet","pt-BR").say+" Primeiro, observe e ouça; depois, experimente falar.",lexoVoice("meet","en-GB").say+" First, look and listen; then try speaking."),
   apply:b("Agora vamos usar essas expressões numa conversa.","Now let's use these phrases in a conversation."),
   practiceDone:b("Boa! Você praticou cumprimentos e despedidas. Agora é com você.","Nice! You've practised greetings and farewells. Now it's your turn."),
   verified:b("Você já consegue cumprimentar e se despedir sozinho!","You can now greet people and say goodbye on your own!"),
   partial:b("Cada tentativa ajuda. Continue praticando o que ainda falta verificar.","Every attempt helps. Keep practising what still needs checking."),
   preview:b("Este teste mostra o percurso, não comprova domínio real.","This preview shows the journey; it does not establish real mastery.")
  },
  feedback:{inconclusive:b("Não deu para conferir esta resposta. Isso não significa que você errou: compare com o exemplo.","We could not check this answer. Compare it with the example and carry on."),spelling:b("A expressão foi reconhecida. Observe a grafia e os acentos no modelo.","The phrase was recognised. Notice the spelling and accents in the model."),readingListen:{text:b("Você reconheceu pelo texto; a escuta ainda não foi verificada.","You recognised the text; listening has not been checked."),onlyCorrect:true},chosenPrefix:false,recall:b("Não foi possível confirmar esta forma. Compare com o modelo e a situação.","This form could not be confirmed. Compare it with the model and the situation."),noteKinds:"choose-listen"}}
};
export function referenceConfusion(chunk:CoreChunk,variant:TargetLocale):Confusion{
 const id=chunk.id.replace(/^island-ref-/,"");
 const authored=authoredConfusion(id,variant);if(authored)return authored;
 const feedback=notes[id]??(variant==="es-MX"?undefined:addedNotes[id])??(variant!=="es-MX"&&/^(one|two|three|four|five|six|seven|eight|nine|ten)$/.test(id)?b("Observe o valor ou a sequência solicitada; não troque por um número vizinho.","Check the requested value or sequence; do not substitute a neighbouring number."):undefined)??b("Observe a intenção da situação: "+chunk.context.pt,"Notice the intended action: "+chunk.context.en);
 return {trigger:b("Confusão de função ou significado: "+chunk.meaning.pt,"Confusion of function or meaning: "+chunk.meaning.en),feedback,retry:b("Compare a expressão com a situação e tente novamente.","Compare the phrase with the situation and try again.")};
}
// Receipt is authoritative. Select explanation only, never re-grade.
export function referenceFeedback(a:EarlyActivity,variant:TargetLocale,answer:string,receipt:{result:"correct"|"incorrect"|"ungraded";feedback_note?:string|null;observed_modality?:string;assessment?:{verdict?:string}|null},lessonId?:string):Bilingual|undefined{
 const profile=(lessonId&&Object.hasOwn(authoredLessonGuides,lessonId)?authoredLessonGuides[lessonId].feedback:undefined)??defaultFeedbackProfile;
 if(receipt.assessment?.verdict==="inconclusive"&&profile.inconclusive)return profile.inconclusive;
 if(receipt.feedback_note==="spelling")return profile.spelling;
 if(receipt.observed_modality==="reading"&&a.kind==="listen"&&(!profile.readingListen.onlyCorrect||receipt.result==="correct"))return profile.readingListen.text;
 if(receipt.assessment?.verdict==="inconclusive"||receipt.result==="ungraded")return;
 if(receipt.result!=="incorrect")return;
 const note=referenceConfusion(a.chunk,variant).feedback;
 const chosen=a.options.find(o=>o.id===answer&&o.id!==a.chunk.id);
 if(profile.chosenPrefix&&chosen)return b("Você escolheu “"+target(chosen,variant)+"”. "+note.pt,"You chose “"+target(chosen,variant)+"”. "+note.en);
 if(a.kind==="recall")return profile.recall??b("Compare sua resposta com o modelo. "+note.pt,"Compare your answer with the model. "+note.en);
 if(chosen&&(profile.noteKinds==="all"||a.kind==="choose"||a.kind==="listen"))return note;
 if(profile.noteKinds==="all")return note;
}
export function referenceGuide(id:string,stage:GuideStage):Bilingual{
 const authored=Object.hasOwn(authoredLessonGuides,id)?authoredLessonGuides[id].lines[stage]:undefined;if(authored)return authored;
 if(stage==="verified")return b("Conquista depende de evidência independente.","Achievement requires independent evidence.");
 if(stage==="partial")return b("Cada tentativa ajuda. Continue praticando o que ainda falta verificar.","Every attempt helps. Keep practising what still needs checking.");
 if(stage==="preview")return b("Este teste mostra o percurso, não comprova domínio real.","This preview shows the journey; it does not establish real mastery.");
 const lesson=referenceLesson(id);if(!lesson)throw Error("unknown reference lesson");
 if(stage==="intro")return b("Hoje: "+lesson.objective.pt+" Observe a situação, ouça e experimente falar.","Today: "+lesson.objective.en+" Look at the situation, listen and try speaking.");
 if(stage==="apply")return b("Agora use o que acabou de praticar em outra situação.","Now use what you've just practised in another situation.");
 return b("Boa prática! Agora vamos recuperar expressões anteriores.","Good practice! Now let's recall earlier phrases.");
}
type Observation={result:string;observed_modality?:string;chunkId:string;matched:boolean};
export function referenceAchievement(lessonId:string,observations:readonly Observation[],authority:"official"|"practice"|"preview"):Bilingual{
 if(authority==="preview")return referenceGuide(lessonId,"preview");
 if(authority!=="official")return referenceGuide(lessonId,"partial");
 const groups=Object.hasOwn(authoredLessonGuides,lessonId)?authoredLessonGuides[lessonId].achievementGroups:undefined;
 const verified=observations.filter(o=>o.matched&&o.result==="correct"&&o.observed_modality==="speaking");
 return groups?.length&&groups.every(group=>verified.some(o=>group.includes(o.chunkId)))?referenceGuide(lessonId,"verified"):referenceGuide(lessonId,"partial");
}
