import type {Bilingual,CoreChunk,EarlyActivity,TargetLocale} from "../../study/core.ts";
import {target} from "../../early-island.ts";
import {referenceLesson} from "./reference-lessons.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
type Confusion={trigger:Bilingual;feedback:Bilingual;retry:Bilingual};
const notes:Record<string,Bilingual>={
 "of-course":b("Aqui você concede permissão com boa vontade; não está pedindo licença.","Here you gladly grant permission; you are not asking for it."),
 "let-me-see":b("Este bloco anuncia que você vai pensar ou verificar algo antes de responder; não é uma ordem de olhar.","This chunk signals thinking or checking before replying; it is not an instruction to look."),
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
export function referenceConfusion(chunk:CoreChunk,_variant:TargetLocale):Confusion{
 const id=chunk.id.replace(/^island-ref-/,"");
 const feedback=notes[id]??b("Observe a intenção da situação: "+chunk.context.pt,"Notice the intended action: "+chunk.context.en);
 return {trigger:b("Confusão de função ou significado: "+chunk.meaning.pt,"Confusion of function or meaning: "+chunk.meaning.en),feedback,retry:b("Compare a expressão com a situação e tente novamente.","Compare the phrase with the situation and try again.")};
}
export function referenceFeedback(a:EarlyActivity,variant:TargetLocale,answer:string,receipt:{result:"correct"|"incorrect"|"ungraded";feedback_note?:string|null;observed_modality?:string;assessment?:{verdict?:string}|null}):Bilingual|undefined{
 if(receipt.feedback_note==="spelling")return b("A expressão foi reconhecida. Confira a grafia e os acentos no modelo.","The phrase was recognised. Check spelling and accents in the model.");
 if(receipt.observed_modality==="reading"&&a.kind==="listen")return b("A alternativa em texto não verifica sua escuta.","The text alternative does not verify your listening.");
 if(receipt.assessment?.verdict==="inconclusive"||receipt.result==="ungraded")return;
 if(receipt.result!=="incorrect")return;
 const note=referenceConfusion(a.chunk,variant).feedback;
 const chosen=a.options.find(o=>o.id===answer&&o.id!==a.chunk.id);
 if(chosen)return b("Você escolheu “"+target(chosen,variant)+"”. "+note.pt,"You chose “"+target(chosen,variant)+"”. "+note.en);
 if(a.kind==="recall")return b("Compare sua resposta com o modelo. "+note.pt,"Compare your answer with the model. "+note.en);
 return note;
}
export function referenceGuide(id:string,stage:"intro"|"apply"|"practiceDone"):Bilingual{
 const lesson=referenceLesson(id);if(!lesson)throw Error("unknown reference lesson");
 if(stage==="intro")return b("Hoje: "+lesson.objective.pt+" Observe a situação, ouça e experimente falar.","Today: "+lesson.objective.en+" Look at the situation, listen and try speaking.");
 if(stage==="apply")return b("Agora use o que acabou de praticar em outra situação.","Now use what you've just practised in another situation.");
 return b("Boa prática! Vamos tentar sem modelo e recuperar expressões anteriores.","Good practice! Let's try without a model and recall earlier phrases.");
}
