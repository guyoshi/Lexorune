import {islandImmersionLines,immersionEntries} from "./lexo-immersion.ts";
import {moreGeneral,moreInterests} from "./lexo-variety.ts";
import {discoveriesFor,discoveryText} from "./lexo-discoveries.ts";
import {calendarOccasion,calendarLines,occasionAlternatives,fixedOccasions,movingOccasions} from "./lexo-calendar.ts";
// Original bilingual lines, no external service required.
export type LineCategory="general"|"interest"|"practice"|"birthday"|"holiday"|"discovery";
export type LexoLine={id:string;category:LineCategory;binding:string;text:string;phrase?:string;region?:string;immersion?:{support:string;translation:string}};
type Pair=readonly [string,string];
const general:readonly Pair[]=[
 [
  "Minha cauda já apontou o próximo destino!",
  "My tail has already pointed towards our next stop!"
 ],
 [
  "Se o mapa fosse de papel, eu já teria mordido uma esquina.",
  "If this map were paper, I'd have chewed a corner by now."
 ],
 [
  "Um pouquinho hoje vale mais do que uma promessa gigante amanhã.",
  "A little today beats a gigantic promise for tomorrow."
 ],
 [
  "O mar está calmo. Meu entusiasmo, nem tanto.",
  "The sea is calm. My enthusiasm, not so much."
 ],
 [
  "Uma palavra de cada vez. Até as raposas aprendem assim.",
  "One word at a time. Even foxes learn that way."
 ],
 [
  "A bússola aponta para a curiosidade. Estranho, né?",
  "The compass points towards curiosity. Odd, isn't it?"
 ],
 [
  "Não precisa correr. O tesouro não sabe nadar.",
  "No need to rush. The treasure can't swim."
 ],
 [
  "Errar também é descobrir onde procurar.",
  "Mistakes show us where to look next."
 ],
 [
  "Já arrumei a mochila. Esqueci só dos biscoitos.",
  "I've packed my bag. Just forgot the biscuits."
 ],
 [
  "Hoje tem aventura do tamanho do seu tempo.",
  "Today's adventure fits the time you've got."
 ],
 [
  "Uma frase pode abrir mais portas que uma chave.",
  "One phrase can open more doors than a key."
 ],
 [
  "Meu plano infalível: aprender, explorar, repetir.",
  "My foolproof plan: learn, explore, repeat."
 ],
 [
  "Não conte as ondas. Escolha um destino.",
  "Don't count the waves. Choose a destination."
 ],
 [
  "Você e eu contra as palavras desconhecidas!",
  "You and me against unfamiliar words!"
 ],
 [
  "O próximo passo não precisa ser enorme.",
  "The next step doesn't have to be enormous."
 ],
 [
  "Meu focinho detectou possibilidades de aprendizado.",
  "My nose has detected learning opportunities."
 ],
 [
  "A aventura está aberta. E eu trouxe toda a minha coragem.",
  "The adventure is open. I've brought all my courage."
 ],
 [
  "Se bater dúvida, podemos relembrar juntos.",
  "If you're unsure, we can practise together."
 ],
 [
  "Acho que esta ilha tem mais segredos que eu tenho pelos.",
  "I think this island has more secrets than I have hairs."
 ],
 [
  "Não existe pressa para descobrir coisas novas.",
  "There's no rush to discover new things."
 ],
 [
  "Uma boa pergunta já é metade de uma descoberta.",
  "A good question is half a discovery."
 ],
 [
  "Pequenas conquistas merecem grandes abanadas de cauda.",
  "Small achievements deserve enormous tail wags."
 ],
 [
  "Bora? Prometo não comer a bússola.",
  "Shall we? I promise not to eat the compass."
 ],
 [
  "Hoje é um bom dia para surpreender a si mesmo.",
  "Today is a good day to surprise yourself."
 ],
 [
  "Meu chapéu imaginário de explorador está a postos.",
  "My imaginary explorer's hat is at the ready."
 ],
 [
  "Descansar faz parte da viagem. Voltar também.",
  "Resting is part of the journey. So is returning."
 ],
 [
  "Eu cuido do mapa. Você cuida da curiosidade.",
  "I'll look after the map. You look after the curiosity."
 ],
 [
  "Quem diria que tantas aventuras caberiam numa frase?",
  "Who knew so many adventures could fit inside a phrase?"
 ],
 [
  "A língua nova não morde. Pelo menos nunca me mordeu.",
  "A new language doesn't bite. At least, it's never bitten me."
 ],
 [
  "Meu nariz encontrou um caminho. Espero que não seja até a cozinha.",
  "My nose found a path. Hopefully not to the kitchen."
 ],
 [
  "Um novo idioma, uma desculpa excelente para explorar.",
  "A new language, an excellent excuse to explore."
 ],
 [
  "Pronto para mais uma descoberta?",
  "Ready for another discovery?"
 ]
];
const interests:Record<string,readonly Pair[]>={
 "games": [
  [
   "Missão secundária: encontrar uma palavra útil para seu próximo jogo.",
   "Side quest: find a useful word for your next game."
  ],
  [
   "Hoje temos exploração sem tela de game over.",
   "Today's exploration has no game-over screen."
  ],
  [
   "Eu seria um ótimo NPC. Falo, falo e ainda ajudo!",
   "I'd make an excellent NPC. I chat, chat and help, too!"
  ],
  [
   "Um bloco de idioma é quase uma habilidade desbloqueada.",
   "A language chunk is almost an unlocked ability."
  ]
 ],
 "films": [
  [
   "Imagine entender uma frase do próximo filme sem legenda.",
   "Imagine understanding a line in your next film without subtitles."
  ],
  [
   "Luzes, câmera, palavras!",
   "Lights, camera, words!"
  ],
  [
   "Nossa aventura merece uma trilha sonora de cinema.",
   "Our adventure deserves a film soundtrack."
  ],
  [
   "A próxima cena começa com uma frase.",
   "The next scene begins with a phrase."
  ]
 ],
 "travel": [
  [
   "Quem aprende palavras úteis já começa a arrumar a mala.",
   "Learning useful words is a bit like packing a suitcase."
  ],
  [
   "Uma expressão pode ser útil em outra viagem.",
   "An expression might be useful on another journey."
  ],
  [
   "Meu passaporte de raposa anda muito vazio. Bora explorar?",
   "My fox passport looks rather empty. Shall we explore?"
  ],
  [
   "Mais um motivo para imaginar um destino diferente.",
   "Another reason to imagine a different destination."
  ]
 ],
 "nature": [
  [
   "As árvores desta ilha são ótimas ouvintes. Eu também tento ser.",
   "The trees on this island are excellent listeners. I try to be, too."
  ],
  [
   "Explorar palavras é como descobrir trilhas novas.",
   "Exploring words is like finding new trails."
  ],
  [
   "A natureza não tem pressa. Nem nosso aprendizado precisa ter.",
   "Nature isn't in a rush. Neither is our learning."
  ],
  [
   "Acho que vi um passarinho curioso por aqui.",
   "I think I spotted a curious little bird nearby."
  ]
 ],
 "food": [
  [
   "Meu prato favorito? Uma porção generosa de palavras novas.",
   "My favourite dish? A generous helping of new words."
  ],
  [
   "Uma expressão útil pode salvar um pedido no restaurante.",
   "A useful expression might save a restaurant order."
  ],
  [
   "Hoje o cardápio tem aventura e uma pitada de curiosidade.",
   "Today's menu includes adventure and a pinch of curiosity."
  ],
  [
   "Será que há uma padaria nesta ilha?",
   "Is there a bakery on this island?"
  ]
 ],
 "sport": [
  [
   "Treino curto também conta. Até a minha cauda precisa aquecer.",
   "Short practice counts, too. Even my tail needs a warm-up."
  ],
  [
   "Uma repetição de cada vez, sem campeonato de velocidade.",
   "One repetition at a time, no speed championship."
  ],
  [
   "Nosso time tem dois jogadores: você e uma raposa.",
   "Our team has two players: you and a fox."
  ],
  [
   "A melhor marca é aquela que você conquista no seu ritmo.",
   "The best personal best is one you reach at your own pace."
  ]
 ],
 "reading": [
  [
   "Toda grande história começa com algumas palavras.",
   "Every great story begins with a few words."
  ],
  [
   "Já pensou em descobrir uma história no idioma novo?",
   "Imagine discovering a story in your new language."
  ],
  [
   "Eu leria um livro sobre raposas exploradoras. Claramente sem viés.",
   "I'd read a book about exploring foxes. Clearly unbiased."
  ],
  [
   "A próxima página da nossa aventura está esperando.",
   "The next page of our adventure is waiting."
  ]
 ]
};
const practice:readonly Pair[]=[
 [
  "Lembra de “{phrase}”? Já passou pela nossa aventura!",
  "Remember ‘{phrase}’? It's already been part of our adventure!"
 ],
 [
  "Hoje podemos reencontrar uma velha conhecida: “{phrase}”.",
  "Today we could meet an old acquaintance: ‘{phrase}’."
 ],
 [
  "Minha memória de raposa guardou “{phrase}”. Quer relembrar?",
  "My fox memory kept ‘{phrase}’. Fancy revisiting it?"
 ],
 [
  "Você já praticou “{phrase}”. Uma ótima expressão para levar na mochila.",
  "You've practised ‘{phrase}’. A lovely expression to keep in your bag."
 ],
 [
  "Uma frase que já encontramos: “{phrase}”. As próximas vão se juntar a ela.",
  "A phrase we've already met: ‘{phrase}’. More will join it."
 ],
 [
  "Que tal lembrar de “{phrase}” antes de explorar?",
  "How about remembering ‘{phrase}’ before exploring?"
 ],
 [
  "“{phrase}”. Olha só uma expressão que você já praticou!",
  "‘{phrase}’. Look, an expression you've already practised!"
 ],
 [
  "As palavras vão formando caminhos. Lembra de “{phrase}”?",
  "Words are forming paths. Remember ‘{phrase}’?"
 ],
 ["Minha cauda lembra de “{phrase}”. E você?","My tail remembers ‘{phrase}’. Do you?"],
 ["Uma expressão saiu da mochila: “{phrase}”. Onde podemos usá-la?","A phrase has popped out of the bag: ‘{phrase}’. Where could we use it?"],
 ["Reencontro de exploradores: você, eu e “{phrase}”!","An explorers' reunion: you, me and ‘{phrase}’!"],
 ["“{phrase}”. Vamos dar uma pequena volta com essa expressão?","‘{phrase}’. Shall we take this phrase for a little walk?"],
 ["Uma velha conhecida apareceu no mapa: “{phrase}”.","An old acquaintance has appeared on the map: ‘{phrase}’."],
 ["Não precisa de bússola para reencontrar “{phrase}”.","No compass needed to find ‘{phrase}’ again."]
];
const birthdays:readonly Pair[]=[
 ["Feliz aniversário! Hoje a missão é especial: descobrir quem comeu a cobertura. Não olhe para o meu focinho.","Happy birthday! Today's special quest: find out who ate the icing. Don't look at my snout."],
 ["Parabéns! Eu trouxe um bolo imaginário e uma cauda muito animada. Pelo menos o bolo não suja a mochila.","Happy birthday! I've brought an imaginary cake and a very excited tail. At least the cake won't make a mess in the bag."],
 ["Feliz aniversário! Queria cantar parabéns, mas as gaivotas pediram para eu ensaiar primeiro.","Happy birthday! I wanted to sing, but the gulls asked me to rehearse first."],
 ["Parabéns! Hoje até a minha bússola aponta para o bolo. Que coincidência.","Happy birthday! Even my compass points towards the cake today. What a coincidence."],
 ["Feliz aniversário! Eu ia acender as velas, mas minhas patas não têm polegares. O bolo fica por sua conta!","Happy birthday! I was going to light the candles, but my paws have no thumbs. The cake is up to you!"],
 ["Parabéns! A missão de hoje é comer bolo. A raposa se voluntaria para ajudar.","Happy birthday! Today's quest is to eat cake. This fox volunteers to help."],
 ["Feliz aniversário! Tentei embrulhar um presente. Acabei embrulhando minha cauda.","Happy birthday! I tried to wrap a present. I ended up wrapping my tail."]
];
const holidays:Record<string,readonly Pair[]>={
 "01-01": [
  [
   "Feliz ano novo! Novas aventuras esperam por nós.",
   "Happy New Year! New adventures await us."
  ],
  [
   "Ano novo, mapa cheio de possibilidades!",
   "New year, a map full of possibilities!"
  ]
 ],
 "12-24": [
  [
   "Uma véspera de Natal cheia de paz e pequenas descobertas!",
   "Wishing you a peaceful Christmas Eve full of little discoveries!"
  ]
 ],
 "12-25": [
  [
   "Feliz Natal! Minha cauda já entrou no clima de festa.",
   "Happy Christmas! My tail is already in a festive mood."
  ],
  [
   "Boas festas! Que seu dia seja cheio de coisas boas.",
   "Season's greetings! May your day be full of good things."
  ]
 ],
 "12-31": [
  [
   "Último dia do ano! Que venham novas aventuras.",
   "Last day of the year! Here's to new adventures."
  ]
 ],
 "10-31": [
  [
   "Buu! Só uma raposa desejando um Halloween divertido.",
   "Boo! Just a fox wishing you a fun Halloween."
  ]
 ],
 "PT:04-25": [
  [
   "Hoje é o Dia da Liberdade em Portugal. Uma ótima ocasião para aprender algo novo.",
   "It's Freedom Day in Portugal. A lovely occasion to learn something new."
  ]
 ],
 "PT:06-10": [
  [
   "Feliz Dia de Portugal! Vamos explorar mais um pouco?",
   "Happy Portugal Day! Shall we explore a little more?"
  ]
 ],
 "BR:09-07": [
  [
   "Feliz Dia da Independência do Brasil! Hoje o mapa tem clima de celebração.",
   "Happy Brazilian Independence Day! Today's map feels festive."
  ]
 ],
 "BR:11-15": [
  [
   "Hoje é a Proclamação da República no Brasil. Boa jornada!",
   "It's Republic Proclamation Day in Brazil. Enjoy your journey!"
  ]
 ]
};
export type PractisedPhrase={id:string;phrase:string;practisedAt?:string};
export type LexoContext={worldId?:string;locale:string;country:string;birthDate?:string|null;interest?:string|null;practised:readonly PractisedPhrase[];completed:number;target?:string;immersionIds?:readonly string[]};
const lang=(locale:string)=>locale==="en-GB"?1:0;
const day=(now:Date)=>[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
export function occasion(ctx:LexoContext,now:Date){const md=day(now).slice(5);const birthday=ctx.birthDate?.slice(5);if(birthday===md||birthday==="02-29"&&md==="02-28"&&new Date(now.getFullYear(),1,29).getMonth()!==1)return "birthday";return holidays[ctx.country+":"+md]?ctx.country+":"+md:calendarOccasion(ctx.country,now)??(holidays[md]?md:null);}
// Authored scene references are scoped to the current world, not the learner level.
const islandScenePattern=/\b(?:ilha|ilhas|island|islands|arquipélago|archipelago|gaivota|gaivotas|gull|gulls|mar|sea|ondas|waves|nadar|swim|beira-mar|seaside)\b/i;
export function lexoWorldScope(...texts:string[]):"island"|undefined{return texts.some(t=>islandScenePattern.test(t))?"island":undefined;}
function matchesWorld(line:LexoLine,worldId?:string){const required=lexoWorldScope(line.text);return !required||required===worldId;}
function lines(category:LineCategory,binding:string,values:readonly Pair[],locale:string):LexoLine[]{return values.map((p,i)=>({id:category+":"+binding+":"+i,category,binding,text:p[lang(locale)]}));}
export function linePool(ctx:LexoContext,now:Date,imported:readonly LexoLine[]=[]):LexoLine[]{
 const special=occasion(ctx,now);if(special==="birthday")return lines("birthday","birthday",birthdays,ctx.locale).filter(x=>matchesWorld(x,ctx.worldId));if(special){const base=holidays[special]??calendarLines(special)??[];return lines("holiday",special,[...base,...occasionAlternatives(special)].slice(0,3),ctx.locale).filter(x=>matchesWorld(x,ctx.worldId));}
 const pool=lines("general","",[...general,...moreGeneral],ctx.locale);
 for(const entry of discoveriesFor(ctx.target??"",ctx.completed))pool.push({id:"discovery:"+entry.id,category:"discovery",binding:entry.id,text:discoveryText(entry,ctx.locale),phrase:entry.phrase,region:entry.region});
 if(ctx.interest&&Object.hasOwn(interests,ctx.interest))pool.push(...lines("interest",ctx.interest,[...interests[ctx.interest],...(moreInterests[ctx.interest]??[])],ctx.locale));
 for(const item of ctx.practised.slice(0,20))pool.push(...lines("practice",item.id,practice,ctx.locale).map(x=>({...x,text:x.text.replace("{phrase}",()=>item.phrase),phrase:item.phrase})));
 pool.push(...islandImmersionLines(ctx.target,ctx.locale,ctx.immersionIds??[]));
 const ids=new Set(ctx.practised.map(x=>x.id));const selected=imported.filter(x=>x.category==="general"||x.category==="interest"&&x.binding===ctx.interest||x.category==="practice"&&ids.has(x.binding)).map(x=>x.category==="practice"?{...x,phrase:ctx.practised.find(p=>p.id===x.binding)?.phrase}:x);const seen=new Set<string>();return [...pool,...selected].filter(x=>{if(!matchesWorld(x,ctx.worldId))return false;const key=x.text.trim().toLowerCase();if(seen.has(key))return false;seen.add(key);return true;});
}
export type LineVisit={day:string;id:string;text:string;category?:LineCategory};
export type LineState={slot:string;id:string;recent:string[];lastPhrase?:string;recentText?:string[];visits?:LineVisit[]};
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
// Every calendar day has a preferred style, including weekends. Fallbacks remain useful without IA or history.
export const weeklyLexoStyles:readonly LineCategory[]=["general","general","practice","discovery","interest","general","practice"];
const phraseKey=(line:LexoLine|undefined)=>line?.phrase?.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,"").trim()||((line?.category==="practice"||line?.category==="discovery")?line.category+":"+line.binding:"");
const textKey=(line:LexoLine)=>hash(line.text.normalize("NFC").trim().toLowerCase()).toString(36);
export function recentLineVisits(now:Date,visits:readonly LineVisit[]){const today=day(now),cutoff=day(new Date(now.getFullYear(),now.getMonth(),now.getDate()-30,12));const map=new Map<string,LineVisit>();for(const v of visits)if(v.day>=cutoff&&v.day<=today)map.set(v.day+":"+v.id+":"+v.text,v);return [...map.values()].sort((a,b)=>a.day.localeCompare(b.day)).slice(-120);}
const generalMood=(line:LexoLine)=>{const index=Number(line.id.split(":").at(-1));return line.category!=="general"?"":([1,3,6,8,15,18,22,24,28,29,33,38,43,47,50,59,65,66,74,78,82,85,89,93,97].includes(index)?"humour":[9,14,19,25,32,36,37,42,45,54,55,60,67,69,75,79,80,83,84,88,94].includes(index)?"rest":"encourage");};
export function recentPracticeIds(items:readonly PractisedPhrase[],now:Date){
 const dayNumber=(d:Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000,today=dayNumber(now);
 return new Set(items.filter(x=>{if(!x.practisedAt)return false;const at=new Date(x.practisedAt);if(!Number.isFinite(at.getTime())||at>now)return false;const age=today-dayNumber(at);return age===2||age===3;}).map(x=>x.id));
}
export function selectLine(ctx:LexoContext,now:Date,scope:string,state:LineState|null,imported:readonly LexoLine[]=[]){
 const special=occasion(ctx,now),slot=day(now)+":"+(special??ctx.completed),pool=linePool(ctx,now,imported);
 const visits=recentLineVisits(now,state?.visits??[]);const visit=(line:LexoLine)=>recentLineVisits(now,[...visits,{day:day(now),id:line.id,text:textKey(line),category:line.category}]);
 const existing=state?.slot===slot?pool.find(x=>x.id===state.id):undefined;if(existing)return {line:existing,state:{...state!,lastPhrase:phraseKey(existing),recentText:[...new Set([...(state?.recentText??[]),textKey(existing)])].slice(-30),visits:visit(existing)}};
 const history=state?.recent??[],textHistory=state?.recentText??[],lastPhrase=state?.lastPhrase||phraseKey(pool.find(x=>x.id===state?.id));
 const distinct=pool.filter(x=>x.id!==state?.id&&(!lastPhrase||phraseKey(x)!==lastPhrase));
 const usedIds=new Set([...history,...visits.map(v=>v.id)]),usedText=new Set([...textHistory,...visits.map(v=>v.text)]);
 const fresh=distinct.filter(x=>!usedIds.has(x.id)&&!usedText.has(textKey(x)));
 const available=fresh.length?fresh:distinct.length?distinct:pool;
 const progressChanged=!!state&&state.slot.slice(0,10)===day(now)&&state.slot.split(":").at(-1)!==String(ctx.completed);
 const recentIds=recentPracticeIds(ctx.practised,now),recentAvailable=fresh.filter(x=>x.category==="practice"&&recentIds.has(x.binding));
 const weekStart=day(new Date(now.getFullYear(),now.getMonth(),now.getDate()-6,12)),practiceDays=new Set(visits.filter(v=>v.day>=weekStart&&v.day<day(now)&&(v.category==="practice"||v.id.startsWith("practice:"))).map(v=>v.day));
 const yesterday=day(new Date(now.getFullYear(),now.getMonth(),now.getDate()-1,12));
 const priorityRecent=!special&&!progressChanged&&recentAvailable.length>0&&practiceDays.size<3&&!practiceDays.has(yesterday);
 const preferred=priorityRecent?"practice":progressChanged?"discovery":weeklyLexoStyles[now.getDay()];
 const preferredGroup=available.filter(x=>x.category===preferred),fallback=available.filter(x=>x.category==="general");
 const group=priorityRecent?recentAvailable:preferredGroup.length?preferredGroup:fallback.length?fallback:available;
 const mood=now.getDay()===1?"humour":now.getDay()===0?"rest":now.getDay()===5?"encourage":null;
 const themed=mood?group.filter(x=>generalMood(x)===mood):[];const themedGroup=themed.length?themed:group;
 const importedText=new Set(imported.map(x=>textKey(x))),suggested=themedGroup.filter(x=>importedText.has(textKey(x))&&(x.category==="interest"||x.category==="practice"));const candidates=suggested.length?suggested:themedGroup;
 const line=candidates[hash(slot+scope+preferred)%candidates.length];
 return {line,state:{slot,id:line.id,lastPhrase:phraseKey(line),recent:[...history.filter(x=>x!==line.id),line.id].slice(-30),recentText:[...textHistory.filter(x=>x!==textKey(line)),textKey(line)].slice(-30),visits:visit(line)}};
}
const storeKey=(scope:string,locale:string)=>"lexorune:lexo-lines:v1:"+scope+":"+locale;
export function parseLineState(v:unknown):LineState|null{if(!v||typeof v!=="object")return null;const x=v as Partial<LineState>;if(typeof x.slot!=="string"||x.slot.length>80||typeof x.id!=="string"||x.id.length>120||!Array.isArray(x.recent))return null;return {slot:x.slot,id:x.id,recent:x.recent.filter((s:unknown)=>typeof s==="string"&&s.length<=120).slice(-30),lastPhrase:typeof x.lastPhrase==="string"&&x.lastPhrase.length<=180?x.lastPhrase:undefined,recentText:Array.isArray(x.recentText)?x.recentText.filter((s:unknown)=>typeof s==="string"&&s.length<=20).slice(-30):[],visits:Array.isArray(x.visits)?x.visits.filter((v):v is LineVisit=>!!v&&typeof v==="object"&&typeof v.day==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v.day)&&typeof v.id==="string"&&v.id.length<=120&&typeof v.text==="string"&&v.text.length<=20).map(v=>({day:v.day,id:v.id,text:v.text,...(["general","interest","practice","birthday","holiday","discovery"].includes(v.category??"")?{category:v.category}:{})})).slice(-120):[]};}
export function readLineState(scope:string,locale:string):LineState|null{try{return parseLineState(JSON.parse(localStorage.getItem(storeKey(scope,locale))??"null"));}catch{return null;}}
export function saveLineState(scope:string,locale:string,state:LineState){try{localStorage.setItem(storeKey(scope,locale),JSON.stringify(state));}catch{}}
const importKey=(scope:string,locale:string)=>storeKey(scope,locale)+":imported";
export function readImportedLines(scope:string,locale:string):LexoLine[]{try{const raw=JSON.parse(localStorage.getItem(importKey(scope,locale))??"[]");return Array.isArray(raw)?raw.filter(validImportedLine).slice(0,60):[];}catch{return [];}}
export function saveImportedLines(scope:string,locale:string,lines:readonly LexoLine[]){try{localStorage.setItem(importKey(scope,locale),JSON.stringify(lines.slice(0,60)));return true;}catch{return false;}}
export function validImportedLine(x:unknown):x is LexoLine{if(!x||typeof x!=="object")return false;const v=x as LexoLine;return typeof v.id==="string"&&typeof v.binding==="string"&&["general","interest","practice"].includes(v.category)&&typeof v.text==="string"&&v.text.trim().length>0&&v.text.length<=160&&!/[<>\u0000-\u001f]|https?:\/\/|www\./i.test(v.text);}
export type SuggestionContext={worldId?:string;locale:string;target:string;interest:string|null;interestDetail?:string|null;journey?:{completed:number;approved:string[];available:string[]};practised:readonly PractisedPhrase[]};
// New imports select reviewed bilingual templates, not arbitrary AI-authored text.
const extraGeneral:readonly Pair[]=[
 ["A próxima descoberta está a uma palavra de distância.","The next discovery is only a word away."],
 ["Hoje, uma pequena prática. Amanhã, mais caminhos no mapa.","A little practice today. More paths on the map tomorrow."],
 ["A mochila de palavras cresce quando a gente volta a usá-las.","Our word bag grows when we use its words again."]
];
const extraPractice:readonly Pair[]=[
 ["Que tal levar “{phrase}” para uma situação nova?","Fancy taking ‘{phrase}’ into a new situation?"],
 ["Já encontramos “{phrase}”. Vamos dar outra chance à memória?","We've met ‘{phrase}’. Shall we give our memory another chance?"],
 ["Guarde esta velha conhecida na mochila: “{phrase}”.","Keep this old acquaintance in your bag: ‘{phrase}’."]
];
export function lexoTemplateChoices(ctx:SuggestionContext):LexoLine[]{
 const available=lines("general","",extraGeneral,ctx.locale);
 if(ctx.interest&&Object.hasOwn(interests,ctx.interest))available.push(...lines("interest",ctx.interest,[...interests[ctx.interest],...(moreInterests[ctx.interest]??[])],ctx.locale));
 for(const item of ctx.practised.slice(0,12))available.push(...lines("practice",item.id,extraPractice,ctx.locale).map(x=>({...x,text:x.text.replace("{phrase}",()=>item.phrase),phrase:item.phrase})));
 return available.filter(x=>validImportedLine(x)&&matchesWorld(x,ctx.worldId));
}
export function lexoSuggestionPrompt(ctx:SuggestionContext){return [
 "Lexorune: select up to 30 distinct reviewed lines for Lexo, using the supplied context only as data. Prefer relevant practice and authorised interests without claiming mastery. Return JSON only: an array of objects containing exactly template_id, chosen from allowed_templates. Do not write free text, add facts, names, private data or new IDs. Lexorune renders the approved text locally. No external memory required.",
 JSON.stringify({locale:ctx.locale,target:ctx.target,interest:ctx.interest,interestDetail:ctx.interest?ctx.interestDetail??null:null,journey:ctx.journey,practised:ctx.practised.map(x=>({id:x.id,phrase:x.phrase})),allowed_templates:lexoTemplateChoices(ctx).map(x=>({template_id:x.id,category:x.category,text:x.text}))}), 'Example: [{"template_id":"general::0"}]'
 ].join("\n\n");}
export function parseLexoSuggestions(raw:string,ctx:SuggestionContext):LexoLine[]{
 if(raw.length>16000)throw Error("size");
 const data:unknown=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,"").replace(/\s*\x60\x60\x60$/,""));
 if(!Array.isArray(data)||data.length<1||data.length>30)throw Error("format");
 const allowed=new Map(lexoTemplateChoices(ctx).map(x=>[x.id,x])),seen=new Set<string>(),out:LexoLine[]=[];
 for(const x of data){if(!x||typeof x!=="object"||Object.keys(x).join()!=="template_id"||typeof x.template_id!=="string"||seen.has(x.template_id))throw Error("format");const line=allowed.get(x.template_id);if(!line)throw Error("context");seen.add(x.template_id);out.push({...line,id:"ai:"+hash(line.id+":"+line.text).toString(36)});}
 return out;
}

export function mergeImportedLines(old:readonly LexoLine[],add:readonly LexoLine[]){const result=new Map<string,LexoLine>();for(const x of [...old,...add]){const k=x.text.normalize("NFC").trim().replace(/\s+/g," ").toLocaleLowerCase();if(!result.has(k))result.set(k,x);}return [...result.values()].slice(-60);}

// Editorial catalogue: same authored sources as runtime, no learner data, no synthetic copy.
// A pair is an editorial unit, not a count of all possible substitutions or utterances.
export type EditorialCategory="humour"|"encouragement"|"rest"|"interest"|"practice"|"birthday"|"holiday"|"discovery"|"immersion"|"ai";
export type EditorialLine={worldId?:string;id:string;category:EditorialCategory;binding:string;pt:string;en:string;target?:string;phrase?:string;minimum?:number;translation?:Pair;alternatePhrase?:string};
export function lexoEditorialCatalogue():EditorialLine[]{
 const out:EditorialLine[]=[];
 const add=(category:EditorialCategory,binding:string,values:readonly Pair[],prefix:string=category)=>values.forEach(([pt,en],i)=>out.push({id:prefix+":"+binding+":"+i,category,binding,pt,en}));
 [...general,...moreGeneral].forEach(([pt,en],i)=>{const mood=generalMood({id:"general::"+i,category:"general",binding:"",text:pt});out.push({id:"general::"+i,category:mood==="humour"?"humour":mood==="rest"?"rest":"encouragement",binding:"",pt,en});});
 for(const [key,value] of Object.entries(interests))add("interest",key,[...value,...(moreInterests[key]??[])]);
 add("practice","{item_id}",practice);add("birthday","birthday",birthdays);
 for(const key of new Set([...Object.keys(holidays),...Object.keys(fixedOccasions),...Object.keys(movingOccasions)])){
  add("holiday",key,[...(holidays[key]??calendarLines(key)??[]),...occasionAlternatives(key)].slice(0,3));
 }
 const seen=new Set<string>();
 for(const variant of ["en-GB","en-US","es-ES","es-MX"])for(const d of discoveriesFor(variant,Number.MAX_SAFE_INTEGER)){
  if(seen.has(d.id))continue;seen.add(d.id);out.push({id:"discovery:"+d.id,category:"discovery",binding:d.id,pt:discoveryText(d,"pt-BR"),en:discoveryText(d,"en-GB"),target:d.region,phrase:d.phrase,minimum:d.min});
 }
 for(const x of immersionEntries)out.push({id:"immersion:"+x.id,category:"immersion",binding:x.id,pt:x.support[0],en:x.support[1],target:"en / es",phrase:x.en,alternatePhrase:x.es,translation:x.meaning});
 add("ai","general",extraGeneral,"ai-general");add("ai","practice",extraPractice,"ai-practice");
 return out.map(x=>({...x,worldId:lexoWorldScope(x.pt,x.en)}));
}
