import {villageSecretExpressions} from "./natural-expressions.ts";
import type {VillageLocale} from "./village-preview";
type Pair=readonly [string,string];
type Entry={text:string;meaning:Pair;note:Pair};
const e=(text:string,pt:string,en:string,ptNote:string,enNote:string):Entry=>({text,meaning:[pt,en],note:[ptNote,enNote]});
const informal=["Informal, entre pessoas conhecidas.","Informal, among people you know."] as const;
const friendly=["Acolhedor; use em convites informais.","Friendly; use for informal invitations."] as const;
function baseVillageExpressions(id:string,locale:VillageLocale):readonly Entry[]{
 const es=locale.startsWith("es");
 if(id==="village.extra.01")return es?[
 e("¿Cómo te va?","Como vão as coisas?","How are things going?",...informal),
 e("¡Cuánto tiempo!","Quanto tempo!","Long time no see!",...informal),
 locale==="es-MX"?e("¿Qué onda?","E aí?","What's up?","Coloquial no México; não use em situações formais.","Colloquial in Mexico; avoid in formal situations."):e("¿Qué tal todo?","Como vai tudo?","How's everything?",...informal)
 ]:[e("How's it going?","Como vão as coisas?","How are things going?",...informal),e("Long time no see!","Quanto tempo!","It's been a long time!",...informal),locale==="en-GB"?e("You all right?","Tudo bem?","Are you all right?","No Reino Unido pode ser uma saudação casual, não necessariamente preocupação.","In Britain it can be a casual greeting, not necessarily concern."):e("What's up?","E aí?","What's happening?",...informal)];
 if(id==="village.extra.02")return es?[
 e("Estás en tu casa.","Sinta-se em casa.","Make yourself at home.",...friendly),e("¡Pasa!","Entre!","Come in!",...friendly),
 locale==="es-MX"?e("¿Vamos por un café?","Vamos tomar um café?","Shall we go for a coffee?",...friendly):e("¿Te apetece tomar algo?","Quer tomar alguma coisa?","Fancy a drink?",...friendly)
 ]:[e("Make yourself at home.","Sinta-se em casa.","Feel comfortable here.",...friendly),e("Come on in!","Pode entrar!","Come in!",...friendly),locale==="en-GB"?e("Fancy a cuppa?","Quer uma xícara de chá?","Would you like a cup of tea?","Cuppa é uma forma britânica informal, normalmente para chá.","Cuppa is informal British English, usually referring to tea."):e("Want to hang out?","Quer passar um tempo juntos?","Would you like to spend time together?",...friendly)];
 return [];
}
export function villageExpressions(id:string,locale:VillageLocale):readonly Entry[]{return [...baseVillageExpressions(id,locale),...villageSecretExpressions(id,locale).map(x=>({text:x.phrase,meaning:x.meaning,note:x.context}))];}
type Postcard={title:Pair;fact:Pair;words:readonly Entry[];source:string};
export function villagePostcard(id:string,locale:VillageLocale):Postcard|undefined{
 const es=locale.startsWith("es"),v=(word:string,pt:string,en:string)=>e(word,pt,en,"Palavra neste contexto.","Word in this context.");
 if(id==="village.postcard.01")return es?{title:["Bairros de Buenos Aires","Neighbourhoods of Buenos Aires"],fact:["Buenos Aires tem 48 bairros. Muitas ruas do bairro de Puerto Madero homenageiam mulheres argentinas.","Buenos Aires has 48 neighbourhoods. Many streets in Puerto Madero are named after Argentine women."],words:[v("barrio","bairro","neighbourhood"),v("calle","rua","street"),v("dirección","endereço","address")],source:"https://turismo.buenosaires.gob.ar/es/node/49775"}:{title:["Ruas de Londres","Streets of London"],fact:["Notting Hill, em Londres, é conhecido pelas ruas coloridas. Cada bairro tem seu próprio caráter.","Notting Hill in London is known for its colourful streets. Each neighbourhood has its own character."],words:[v("street","rua","street"),v(locale==="en-US"?"neighborhood":"neighbourhood","bairro","neighbourhood"),v("address","endereço","address")],source:"https://www.visitlondon.com/things-to-do/london-areas"};
 if(id==="village.postcard.02")return es?{title:["Pátios de Córdoba","Courtyards of Córdoba"],fact:["Em maio, moradores de Córdoba decoram pátios com flores e vasos. A festa valoriza uma tradição de convivência.","In May, residents of Córdoba decorate their courtyards with flowers and pots. The festival celebrates a tradition of living together."],words:[v("patio","pátio","courtyard"),v("vecino","vizinho","neighbour"),v("maceta","vaso de planta","plant pot")],source:"https://patios.cordoba.es/"}:{title:["Portas de Dublin","Doors of Dublin"],fact:["Em Dublin, muitas casas georgianas têm portas de cores diferentes. É possível vê-las em praças como Merrion Square.","In Dublin, many Georgian houses have differently coloured doors. You can see them in squares such as Merrion Square."],words:[v("door","porta","door"),v("home","lar","home"),v(locale==="en-US"?"neighbor":"neighbour","vizinho","neighbour")],source:"https://www.visitdublin.com/guides/georgian-architecture-dublin"};
 return undefined;
}
