import type {VillageLocale} from "./village-preview";
// Forest optional discoveries: 2 expression extras, 2 cultural postcards, 1 phonetic secret.
// Active varieties only (es-MX frozen, I-084). Only phrases with dictionary evidence in
// curriculum/worlds/03-forest/expression-research.json are taught; regional extras stay pending.
type Pair=readonly [string,string];
export type ForestEntry={text:string;meaning:Pair;note:Pair};
const e=(text:string,pt:string,en:string,ptNote:string,enNote:string):ForestEntry=>({text,meaning:[pt,en],note:[ptNote,enNote]});
const informal=["Informal, entre pessoas conhecidas.","Informal, among people you know."] as const;
const neutral=["Uso comum no dia a dia.","Common in everyday speech."] as const;
export const forestDiscoveryIds=["forest.extra.01","forest.extra.02","forest.postcard.01","forest.postcard.02","forest.secret.phonetics.01"] as const;
export const forestDiscoveryTitle=(id:string):Pair=>({"forest.extra.01":["O relógio atrasado","The late clock"],"forest.extra.02":["O dia corrido","The rushed day"],"forest.postcard.01":["Postal: parques","Postcard: parks"],"forest.postcard.02":["Postal: caminhadas","Postcard: walks"],"forest.secret.phonetics.01":["O relógio de madeira (sons)","The wooden clock (sounds)"]} as Record<string,Pair>)[id]??["Descoberta","Discovery"];
export function forestExpressions(id:string,locale:VillageLocale):readonly ForestEntry[]{
 if(locale==="es-MX")return [];
 const es=locale.startsWith("es");
 if(id==="forest.extra.01")return es?[e("Un momentito.","Só um instante.","Just a moment.",...informal),e("Enseguida.","Já vou. / Agora mesmo.","Right away.",...neutral)]:[e("Hang on a sec.","Espere um instante.","Wait a moment.",...informal),locale==="en-US"?e("Hold on a sec.","Espere um instante.","Wait a moment.",...informal):e("Hang on a minute.","Espere um minuto.","Wait a minute.",...informal)];
 if(id==="forest.extra.02")return es?[e("Tengo prisa.","Estou com pressa.","I'm in a hurry.",...neutral),e("Se me hace tarde.","Está ficando tarde para mim.","It's getting late for me.","Documentada em dicionário; uso na Espanha ainda em validação.","Documented in a dictionary; use in Spain is still being validated.")]:[e("I'm in a hurry.","Estou com pressa.","I need to go quickly.",...neutral),e("I'm running late.","Estou atrasado.","I'm behind schedule.",...neutral)];
 if(id==="forest.secret.phonetics.01")return es?[
  e("Me gusta la música.","Ouça o acento em mú-si-ca.","Hear the stress in mú-si-ca.","A sílaba forte é a antepenúltima, por isso a palavra tem til.","The stressed syllable is the third from the end, so it has an accent mark."),
  e("A veces estudiamos el sábado.","Ouça o acento em sá-ba-do.","Hear the stress in sá-ba-do.","Em espanhol as vogais não reduzem: cada uma soa inteira.","In Spanish, vowels do not reduce: each one is fully pronounced."),
  e("Después de comer, camino.","Ouça des-pués: a vogal ué é um ditongo.","Hear des-pués: ué is a diphthong.","As duas vogais formam uma só sílaba.","The two vowels form a single syllable."),
  e("¡A mí también!","Ouça tam-bién: o acento cai em bién.","Hear tam-bién: the stress falls on bién.","O acento escrito marca a sílaba forte.","The written accent marks the stressed syllable.")
 ]:[
  e("I'm thirteen, not thirty.","Treze: a sílaba forte é a última (thir-TEEN). Trinta: a primeira (THIR-ty).","Thirteen: stress the last syllable (thir-TEEN). Thirty: the first (THIR-ty).","Em -teen o som é longo; em -ty o final é curto e fraco.","In -teen the vowel is long; in -ty the ending is short and weak."),
  e("It costs fifteen, not fifty.","Mesmo contraste: fif-TEEN e FIF-ty.","Same contrast: fif-TEEN and FIF-ty.","Ouça qual sílaba soa mais forte.","Listen for which syllable sounds stronger."),
  e("It's a quarter to nine.","Em a quarter to, o a e o to são fracos (schwa).","In a quarter to, a and to are weak (schwa).","Palavras pequenas encurtam: quase \"a-QUAR-ter-ta\".","Small words shorten: roughly \"a-QUAR-ter-ta\".")
 ];
 return [];
}
type Postcard={title:Pair;fact:Pair;words:readonly ForestEntry[];source:string};
export function forestPostcard(id:string,locale:VillageLocale):Postcard|undefined{
 if(locale==="es-MX")return undefined;
 const es=locale.startsWith("es"),v=(word:string,pt:string,en:string)=>e(word,pt,en,"Palavra neste contexto.","Word in this context.");
 if(id==="forest.postcard.01")return es?{title:["Chapultepec, na Cidade do México","Chapultepec, in Mexico City"],fact:["O Bosque de Chapultepec é um dos parques urbanos mais antigos das Américas, segundo a Secretaria do Meio Ambiente da Cidade do México.","Chapultepec Forest is one of the oldest urban parks in the Americas, according to Mexico City's environment department."],words:[v("parque","parque","park"),v("pasear","passear","to stroll"),v("árbol","árvore","tree")],source:"https://www.sedema.cdmx.gob.mx/storage/app/media/suplemento_BCH_digital_.pdf"}:{title:["Parques de Londres","Parks of London"],fact:["Londres tem oito Royal Parks, com cerca de 5.000 acres de parques históricos, abertos ao público.","London has eight Royal Parks, with about 5,000 acres of historic parkland open to the public."],words:[v("park","parque","park"),v("walk","caminhada","walk"),v("bench","banco","bench")],source:"https://www.royalparks.org.uk/about-us"};
 if(id==="forest.postcard.02")return es?{title:["Patagônia e suas trilhas","Patagonia and its trails"],fact:["O Parque Nacional Los Glaciares, na Patagônia argentina, é Patrimônio Mundial da UNESCO e tem trilhas até o Cerro Fitz Roy (3.405 m).","Los Glaciares National Park in Argentine Patagonia is a UNESCO World Heritage Site with trails to Cerro Fitz Roy (3,405 m)."],words:[v("viento","vento","wind"),v("montaña","montanha","mountain"),v("sendero","trilha","trail")],source:"https://argentina.gob.ar/sites/default/files/2019/06/folleto_senderos_zona_norte_pnlg_ingles_2024.pdf"}:{title:["Lake District e caminhadas","Lake District and walking"],fact:["Em 2017, a UNESCO reconheceu o Lake District, no noroeste da Inglaterra, como paisagem cultural; caminhar pelas colinas faz parte da sua tradição.","In 2017 UNESCO recognised the Lake District in north-west England as a cultural landscape; walking the fells is part of its tradition."],words:[v("hill","colina","hill"),v("rain","chuva","rain"),v("trail","trilha","trail")],source:"https://whc.unesco.org/en/decisions/6902"};
 return undefined;
}

// Playable catalogue of the Forest's optional discoveries. Each space opens only after its parent phase is approved
// in a valid world pack (same rule as the Village). The learner map reads this list; the audit checks it.
export const forestSpaces=[
 {id:"forest.extra.01",parent:"forest.time",kind:"expression"},
 {id:"forest.extra.02",parent:"forest.schedule",kind:"expression"},
 {id:"forest.postcard.01",parent:"forest.routine",kind:"postcard"},
 {id:"forest.postcard.02",parent:"forest.weather",kind:"postcard"},
 {id:"forest.secret.phonetics.01",parent:"forest.time",kind:"sound"}
] as const;
export function forestEligible(parent:string,completed:readonly string[],validPack:boolean){return validPack&&completed.includes(parent);}
/** Items a space teaches in this variant (postcard words, expressions or sound examples). */
export function forestSpaceItems(id:string,locale:VillageLocale):readonly ForestEntry[]{return forestPostcard(id,locale)?.words??forestExpressions(id,locale);}
export {forestPostcard as forestSpacePostcard};
