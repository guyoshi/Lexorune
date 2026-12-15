// Village contextual practice: curated situations over existing taught IDs.
// No new lexical unit, production receipt, audio asset or gate.
import type {DialogueTurn} from "../island/reference-dialogues.ts";
import type {Bilingual} from "../../study/core.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
const s=(audio:string[],answers:string[],pt:string,en:string):DialogueTurn=>({kind:"speak",audio,answers,cue:b(pt,en)});
const l=(audio:string[],choices:string[],correct:number,pt:string,en:string):DialogueTurn=>({kind:"listen",audio,choices,correct,cue:b(pt,en)});
export const villageDialogues:Record<string,DialogueTurn[]>={
 "village.identity":[s(["v-origin-q"],["v-origin"],"Recepção: represente um visitante brasileiro.","Reception: role-play a Brazilian visitor."),s(["v-age-q"],["v-age"],"Sua personagem tem 20 anos.","Your character is 20."),s([],["v-job-q"],"Agora pergunte se o vizinho é professor.","Now ask whether the neighbour is a teacher.")],
 "village.alphabet":[s(["v-spell"],["v-name-letters"],"No correio, represente Ana.","At the post office, role-play Ana."),l(["v-code"],["295","259","529"],1,"Confirme o código ditado.","Confirm the dictated code."),s([],["v-your-email","v-contact"],"Peça um contato fictício.","Ask for fictional contact details.")],
 "village.people":[l(["v-dog"],["Leo","Ana","Tom"],1,"A quem pertence o cachorro?","Who owns the dog?"),s([],["v-sister"],"Apresente sua irmã em uma foto fictícia.","Introduce your sister in a fictional photograph."),s([],["v-brother"],"Conte que tem um irmão.","Say that you have a brother.")],
 "village.description":[l(["v-two-children"],["1","2","3"],1,"Quantas crianças estão na praça?","How many children are in the square?"),s([],["v-hair"],"Identifique Ana pelo cabelo castanho.","Identify Ana by her brown hair."),s([],["v-kind"],"Ana sempre ajuda: descreva sua personalidade.","Ana always helps: describe her personality.")],
 "village.objects":[s(["v-whose"],["v-yours"],"O livro pertence à pessoa que perguntou.","The book belongs to the person asking."),l(["v-red-phone"],["🔴","🔵","🟢"],0,"De que cor é o telefone?","What colour is the phone?"),s([],["v-your-bag"],"Na recepção, confirme se esta mochila pertence ao visitante.","At reception, check whether this bag belongs to the visitor.")],
 "village.home":[s(["v-shops"],["v-no-shops"],"Não há lojas neste lugar.","There are no shops here."),l(["v-rooms"],["1","2","3"],1,"Quantos quartos há?","How many rooms are there?"),s([],["v-on"],"Um visitante procura o livro: ele está em cima da mesa.","A visitor is looking for the book: it is on the table.")],
 "village.ability":[s(["v-cook"],["v-yes-can","v-no-can"],"Combine quem vai cozinhar. Responda sobre sua personagem.","Arrange who will cook. Answer for your character."),s([],["v-drive"],"Sua personagem não sabe dirigir.","Your character cannot drive."),s([],["v-can-help"],"Ofereça ajuda a um vizinho.","Offer to help a neighbour.")],
 "village.questions":[s(["v-what-do"],["v-job"],"Ana é professora.","Ana is a teacher."),s(["v-where-live"],["v-live"],"Você e sua família moram aqui.","You and your family live here."),s([],["v-do-speak"],"No intercâmbio, pergunte se a pessoa fala espanhol.","At the language exchange, ask if the person speaks Spanish.")],
 "village.agreement":[s(["v-formal"],["fine","tired","happy"],"Na recepção, responda como se sente.","At reception, reply with how you feel."),l(["v-ser-origin"],["🇲🇽","🇪🇸","🇧🇷"],0,"De onde vem a pessoa?","Where is the person from?"),s([],["v-informal"],"Agora pergunte a um amigo como está.","Now ask a friend how they are.")],
 "village.presentforms":[s(["v-you-work"],["v-i-work"],"Você trabalha aqui.","You work here."),s(["v-plural-q"],["v-we-speak"],"Você e seus amigos falam espanhol.","You and your friends speak Spanish."),s([],["v-she-lives"],"Apresente Ana: ela mora em Madri.","Introduce Ana: she lives in Madrid.")],
 "village.profile":[s(["v-cook"],["v-profile-help","v-yes-can"],"Sua personagem cozinha, mas não dirige.","Your character cooks but cannot drive."),s([],["v-profile-name"],"Apresente Leo em primeira pessoa.","Introduce Leo in the first person."),s([],["v-welcome"],"Dê boas-vindas a um novo morador.","Welcome a new male resident.")]
};
type Composition={cue:Bilingual;first:string[];second:string[];distinct?:boolean};
const c=(pt:string,en:string,first:string[],second:string[]):Composition=>({cue:b(pt,en),first,second});
export const villageCompositions:Record<string,Composition>={
 "village.identity":c("Declare sua origem brasileira e pergunte a origem do interlocutor.","State your Brazilian origin and ask where the other person is from.",["v-origin"],["v-origin-q"]),
 "village.alphabet":c("Peça a soletração do nome e responda como Ana.","Ask for the spelling of the name and reply as Ana.",["v-spell"],["v-name-letters"]),
 "village.people":c("Apresente sua irmã e diga que tem um irmão.","Introduce your sister and say you have a brother.",["v-sister"],["v-brother"]),
 "village.description":c("Descreva Ana: cabelo castanho e gentil.","Describe Ana: brown hair and kind.",["v-hair"],["v-kind"]),
 "village.objects":c("Pergunte de quem é este livro e responda no papel do dono que ele é do interlocutor.","Ask who owns this book and, in reply, say it belongs to the person asking.",["v-whose"],["v-yours"]),
 "village.home":c("Pergunte se há lojas perto e responda que não há lojas aqui.","Ask if there are shops nearby and reply there are none here.",["v-shops"],["v-no-shops"]),
 "village.ability":c("Pergunte se a pessoa sabe cozinhar e responda sim ou não no papel dela.","Ask if the person can cook and reply yes or no in their role.",["v-cook"],["v-yes-can","v-no-can"]),
 "village.questions":c("Pergunte onde a pessoa mora e responda por sua família: moramos aqui.","Ask where the person lives and reply for your family: we live here.",["v-where-live"],["v-live"]),
 "village.agreement":c("Declare origem mexicana; depois diga que está em casa.","State Mexican origin; then say you are at home.",["v-ser-origin"],["v-estar-place"]),
 "village.presentforms":c("Pergunte se a pessoa trabalha aqui e responda que trabalha aqui.","Ask if the person works here and reply that you work here.",["v-you-work"],["v-i-work"]),
 "village.profile":c("Como Leo, apresente-se e diga que mora e trabalha aqui.","As Leo, introduce yourself and say that you live and work here.",["v-profile-name"],["v-profile-home"])
};
