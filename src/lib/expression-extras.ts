import {laterDiscoveryIds,laterDiscoveryItems,laterDiscoveryCatalogue} from "./later-discovery-items.ts";
import {isLexicalItemId} from "./island-lexical.ts";
// Side paths never participate in the mandatory route or CEFR evidence.
export type ExtraLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
type Pair=readonly [string,string];
export type ExtraItem={phrase:string;meaning:Pair;context:Pair;note:Pair};
const item=(phrase:string,pt:string,en:string,ptContext:string,enContext:string,ptNote="",enNote=""):ExtraItem=>({phrase,meaning:[pt,en],context:[ptContext,enContext],note:[ptNote,enNote]});
const goodbye=item("See you!","Até mais!","See you later!","Você acaba de sair de um encontro com um amigo.","You're leaving after meeting a friend.","Despedida informal, sem compromisso de horário.","Informal farewell, no time promised.");
const care=item("Take care!","Se cuida!","Look after yourself!","Um amigo está indo embora depois de uma visita.","A friend is leaving after a visit.","Despedida carinhosa.","Warm farewell.");
const pronto=item("¡Hasta pronto!","Até breve!","See you soon!","Você se despede de alguém que espera rever em breve.","You're saying goodbye to someone you hope to see soon.");
const bien=item("¡Que estés bien!","Fique bem!","Take care!","Você deseja coisas boas a alguém na despedida.","You wish someone well as you part.","Fórmula de despedida; não exige dominar o subjuntivo agora.","A farewell formula; no need to master the subjunctive yet.");
const worries=item("No worries!","Sem problema!","No problem!","Um amigo pede desculpas por um pequeno atraso.","A friend apologises for being a little late.","Informal, também pode responder a um agradecimento.","Informal; can also respond to thanks.");
const pleasure=item("My pleasure!","Com prazer! / De nada!","Glad to help!","Você ajudou alguém e a pessoa agradece.","You've helped someone and they thank you.","Resposta cordial a um agradecimento.","A friendly reply to thanks.");
const pasa=item("No pasa nada","Tudo bem, sem problema.","It's all right, no problem.","Uma pessoa pede desculpas por um pequeno erro.","Someone apologises for a small mistake.");
const gusto=item("Con gusto","Com prazer!","Gladly!","Alguém pede um pequeno favor e você aceita.","Someone asks a small favour and you agree.","Pode responder a pedidos ou agradecimentos, conforme a região e o contexto.","Can reply to requests or thanks, depending on region and context.");
const expressionStages=[
 {id:"island.extra.01",anchor:"island.courtesy",position:{x:340,y:500},title:["A saudação escondida","The hidden greeting"] as Pair,common:{en:[goodbye,care],es:[pronto,bien]},regional:{
 "en-GB":item("Cheers!","Valeu! / Obrigado!","Thanks!","Alguém segura a porta para você.","Someone holds the door for you.","Agradecimento informal britânico; também significa um brinde.","Informal British thanks; also a toast."),
 "en-US":item("Hey there!","Oi!","Hello!","Você encontra um conhecido.","You meet someone you know.","Cumprimento informal.","Informal greeting."),
 "es-ES":item("¡Buenas!","Oi!","Hello!","Você entra numa pequena loja e cumprimenta a pessoa.","You enter a small shop and greet someone.","Cumprimento informal abreviado, não exclusivo da Espanha.","Short informal greeting, not exclusive to Spain."),
 "es-MX":item("¡Qué tal!","E aí? / Como vai?","How's it going?","Você encontra um conhecido no caminho.","You meet an acquaintance on the way.","Cumprimento comum, não exclusivo do México.","Common greeting, not exclusive to Mexico.")}},
 {id:"island.extra.02",anchor:"island.repair",position:{x:650,y:535},title:["A fonte da gentileza","The fountain of kindness"] as Pair,common:{en:[worries,pleasure],es:[pasa,gusto]},regional:{
 "en-GB":item("That's all right","Tudo bem, não tem problema.","It's okay, no problem.","Alguém pede desculpas por esbarrar de leve em você.","Someone apologises for gently bumping into you."),
 "en-US":item("You bet!","Claro! / Com certeza!","Of course!","Um amigo pergunta se você pode ajudar.","A friend asks if you can help.","Informal; também usado em resposta a agradecimento.","Informal; also used in reply to thanks."),
 "es-ES":item("¡Vale!","Tá bom!","OK!","Um amigo sugere encontrar você mais tarde.","A friend suggests meeting you later.","Muito comum na Espanha para concordar.","Very common in Spain to agree."),
 "es-MX":item("¿Mande?","Como? / Pois não?","Pardon? / Yes?","Alguém chama você, mas você não ouviu bem.","Someone calls you, but you didn't hear clearly.","Forma cortês frequente no México; não é ordem literal.","A common polite form in Mexico; not a literal command.")}}
] as const;

// Cultural postcards are authored separately from the two informal-expression encounters.
// Facts and source links are shown only inside the discovered encounter.
const tea=item("tea","chá","a drink made by infusing leaves","Você está numa pausa para beber chá.","You are taking a break for a hot drink.","Na Grã-Bretanha, o afternoon tea é uma tradição de chá acompanhado de comida. Exemplo: Tea, please.","Afternoon tea is a British tradition of tea served with food. Example: Tea, please.");
const cup=item("cup","xícara / chávena","a small vessel for a drink","Você aponta para o recipiente de chá.","You point to the small drinking vessel.","Exemplo: a cup of tea (uma xícara de chá).","Example: a cup of tea.");
const welcome=item("Welcome!","Bem-vindo/a!","a friendly greeting to a visitor","Uma visita chega e você quer recebê-la bem.","A visitor arrives and you greet them warmly.","Exemplo: Welcome!","Example: Welcome!");
const casa=item("casa","casa","a place where someone lives","Você identifica o lugar onde mora.","You identify someone's home.","Exemplo: Mi casa (minha casa).","Example: Mi casa (my home).");
const bienvenido=item("¡Bienvenido!","Bem-vindo!","a friendly greeting to a male visitor","Um visitante chega e você o recebe.","A visitor arrives and you greet him warmly.","Use ¡Bienvenida! para uma visitante. A expressão mi casa es su casa é associada à hospitalidade mexicana, mas não significa que toda família tenha os mesmos costumes.","Use ¡Bienvenida! for a female visitor. Mi casa es su casa is associated with Mexican hospitality; individual customs vary.");
const visita=item("visita","visita","a visit or a visiting person","Alguém vem passar um tempo na sua casa.","Someone comes to spend time at your home.","Exemplo: una visita (uma visita).","Example: una visita (a visit).");
const lighthouse=item("lighthouse","farol","a coastal tower with a navigation light","Você identifica a torre que orienta embarcações.","You identify a tower that guides vessels.","A Trinity House mantém faróis como auxílio à navegação na Grã-Bretanha. Exemplo: a lighthouse.","Trinity House maintains lighthouses as navigation aids in Britain. Example: a lighthouse.");
const sea=item("sea","mar","the large body of salt water","Você aponta para a água salgada junto à costa.","You point at the salt water by the coast.","Exemplo: the sea (o mar).","Example: the sea.");
const light=item("light","luz","illumination that makes things visible","A torre acende uma luz para orientar os barcos.","The tower switches on illumination to guide ships.","Exemplo: a light (uma luz).","Example: a light.");
const faro=item("faro","farol","a lighthouse","Você identifica a torre que orienta embarcações.","You identify the tower that guides vessels.","O farol de Cabo de Palos fica na região de Múrcia, Espanha. Exemplo: el faro (o farol).","Cabo de Palos lighthouse is in the Murcia region of Spain. Example: el faro (the lighthouse).");
const mar=item("mar","mar","the sea","Você aponta para a água salgada junto à costa.","You point at the salt water by the coast.","Exemplo: el mar (o mar).","Example: el mar (the sea).");
const luz=item("luz","luz","illumination","A torre acende uma luz para orientar embarcações.","The tower switches on illumination to guide vessels.","Exemplo: la luz (a luz).","Example: la luz (the light).");
export const postcardStages=[
 {id:"island.postcard.01",anchor:"island.courtesy",position:{x:465,y:585},title:["Postal: Uma visita","Postcard: A visit"] as Pair,common:{en:[tea,cup],es:[casa,bienvenido]},regional:{"en-GB":welcome,"en-US":welcome,"es-ES":visita,"es-MX":visita}},
 {id:"island.postcard.02",anchor:"island.identify",position:{x:570,y:785},title:["Postal: Luz na costa","Postcard: Light on the coast"] as Pair,common:{en:[lighthouse,sea],es:[faro,mar]},regional:{"en-GB":light,"en-US":light,"es-ES":luz,"es-MX":luz}}
] as const;
export const extraStages=[...expressionStages,...postcardStages] as const;
export function isPostcard(id:string){return postcardStages.some(p=>p.id===id);}
export function postcardSource(id:string,locale:string){
 if(id==="island.postcard.01")return locale.startsWith("en")?"https://www.visitbritain.com/en/things-to-do/eat-local-foodie-map-britain":"https://www.gob.mx/cms/uploads/attachment/file/703462/Libro_CD07-Mex-Golfo-completo-baja.pdf";
 if(id==="island.postcard.02")return locale.startsWith("en")?"https://www.trinityhouse.co.uk/about-us/a-to-z-of-trinity-house/navigation":"https://www.spain.info/es/actividades/visita-faro-cabo-de-palos/";
 return undefined;
}

export type ExtraStage=(typeof extraStages)[number];
export function extraItems(stage:ExtraStage,locale:string):ExtraItem[]{if(!["en-GB","en-US","es-ES","es-MX"].includes(locale))return [];return [...stage.common[locale.startsWith("en")?"en":"es"],stage.regional[locale as ExtraLocale]];}
export function eligibleExtras(route:readonly {id:string;state:string}[],pack:boolean){return pack?extraStages.filter(s=>route.some(p=>p.id===s.anchor&&p.state==="approved")):[];}
export function extraKey(a:{id:string;target_locale:string}){return "lexorune:extras:v1:"+a.id+":"+a.target_locale;}
export function readExtraVisits(a:{id:string;target_locale:string}):string[]{try{const v:unknown=JSON.parse(localStorage.getItem(extraKey(a))??"[]");return Array.isArray(v)?extraStages.map(s=>s.id).filter(id=>v.includes(id)):[];}catch{return [];}}
export function markExtraVisited(a:{id:string;target_locale:string},id:string){if(!extraStages.some(s=>s.id===id))return false;try{localStorage.setItem(extraKey(a),JSON.stringify([...new Set([...readExtraVisits(a),id])]));return true;}catch{return false;}}

// Revelation is distinct from completion. Previously visited encounters remain discovered.
export function extraRevealKey(a:{id:string;target_locale:string}){return extraKey(a)+":revealed";}
export function revealedExtraIds(revealed:unknown,visited:readonly string[]=[]):string[]{const ids=new Set([...(Array.isArray(revealed)?revealed:[]),...visited]);return extraStages.map(s=>s.id).filter(id=>ids.has(id));}
export function readExtraReveals(a:{id:string;target_locale:string}):string[]{let value:unknown=[];try{value=JSON.parse(localStorage.getItem(extraRevealKey(a))??"[]");}catch{}return revealedExtraIds(value,readExtraVisits(a));}
export function markExtraRevealed(a:{id:string;target_locale:string},id:string){if(!extraStages.some(s=>s.id===id))return false;try{localStorage.setItem(extraRevealKey(a),JSON.stringify(revealedExtraIds([...readExtraReveals(a),id])));return true;}catch{return false;}}

// Stable, variant-scoped review IDs. Never register optional items in the core route.
export const extraLocales=["en-GB","en-US","es-ES","es-MX"] as const;
export function extraItemId(stage:ExtraStage,locale:string,index:number){return "extra-"+locale.toLowerCase()+"-"+(stage.id==="island.postcard.01"?"03":stage.id==="island.postcard.02"?"04":stage.id.split(".").at(-1))+"-"+(index+1);}
export function extraCatalogue(locale:string){return [...extraStages.flatMap(stage=>extraItems(stage,locale).map((entry,index)=>({id:extraItemId(stage,locale,index),stageId:stage.id as string,entry}))),...laterDiscoveryCatalogue(locale)];}
export function isExtraItemId(id:string){return /^extra-(en-gb|en-us|es-es|es-mx)-0[1-4]-[1-3]$/.test(id)||/^extra-(en-gb|en-us|es-es)-(village|forest)-(extra|postcard)-0[12]-[1-9][0-9]*$/.test(id)||isLexicalItemId(id);}
export function completedExtraStages(known:readonly string[],locale:string){const ids=new Set(known);return [...extraStages.filter(stage=>{const items=extraItems(stage,locale);return items.length>0&&items.every((_,i)=>ids.has(extraItemId(stage,locale,i)));}).map(stage=>stage.id),...laterDiscoveryIds.filter(id=>{const items=laterDiscoveryItems(id,locale);return items.length>0&&items.every(x=>ids.has(x.id));})];}
export function extraReviewReadyAt(events:readonly {item_id:string;modality:string;result:string;created_at:string}[],now:Date){const first=new Map<string,number>();for(const e of events){const at=Date.parse(e.created_at);if(isExtraItemId(e.item_id)&&e.modality==="recognition"&&e.result==="correct"&&Number.isFinite(at)&&at<=now.getTime())first.set(e.item_id,Math.min(first.get(e.item_id)??Infinity,at));}return new Map([...first].map(([id,at])=>[id,at+86400000]));}
export function firstExtraRecallPending(id:string,events:readonly {item_id:string;modality:string;result:string;created_at:string}[],readyAt:number,now:Date){return isExtraItemId(id)&&Number.isFinite(readyAt)&&readyAt<=now.getTime()&&!events.some(e=>e.item_id===id&&Date.parse(e.created_at)>=readyAt&&Date.parse(e.created_at)<=now.getTime());}

export function studiedExtraStages(known:readonly string[],locale:string){const ids=new Set(known);return [...extraStages.filter(stage=>extraItems(stage,locale).some((_,i)=>ids.has(extraItemId(stage,locale,i)))).map(stage=>stage.id),...laterDiscoveryIds.filter(id=>laterDiscoveryItems(id,locale).some(x=>ids.has(x.id)))];}

// Meaning-based alternatives, tailored to the encounter. No new target-language words are needed to answer.
const contrast:Record<string,readonly [Pair,Pair]> = {
 "island.extra.01:0":[["Cumprimentar alguém que está chegando.","Greet someone who is arriving."],["Pedir que alguém espere.","Ask someone to wait."]],
 "island.extra.01:1":[["Pedir um favor.","Ask for a favour."],["Perguntar como alguém está.","Ask how someone is."]],
 "island.extra.01:2":[["Pedir desculpas por um atraso.","Apologise for being late."],["Pedir licença para passar.","Ask to pass politely."]],
 "island.extra.02:0":[["Pedir que a pessoa se desculpe.","Ask the person to apologise."],["Dizer que não entendeu.","Say you did not understand."]],
 "island.extra.02:1":[["Recusar um pedido de ajuda.","Decline a request for help."],["Pedir que alguém repita.","Ask someone to repeat."]],
 "island.extra.02:2":[["Despedir-se de alguém.","Say goodbye to someone."],["Dizer que precisa de água.","Say that you need water."]]
 };
 export function extraChoiceSet(stage:ExtraStage,index:number,locale:string){const items=extraItems(stage,locale),entry=items[index],other=isPostcard(stage.id)?items.filter((_,i)=>i!==index).map(x=>x.meaning):contrast[stage.id+":"+index];if(!entry||!other)return [];return [{id:"meaning",text:entry.meaning,correct:true},...other.map((text,i)=>({id:"contrast-"+i,text,correct:false}))];}
