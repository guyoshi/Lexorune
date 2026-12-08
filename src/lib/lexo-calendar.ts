// Dates are cultural occasions, not a legal calendar of business closures.
type Pair=readonly [string,string];
export const fixedOccasions:Record<string,readonly Pair[]>={
 "US:07-04": [
  [
   "Feliz Dia da Independência dos Estados Unidos!",
   "Happy Independence Day in the United States!"
  ],
  [
   "Hoje tem estrelas, histórias e novas palavras.",
   "Today brings stars, stories and new words."
  ]
 ],
 "CA:07-01": [
  [
   "Feliz Dia do Canadá! Que tal explorar mais uma expressão?",
   "Happy Canada Day! Fancy exploring another phrase?"
  ]
 ],
 "ES:10-12": [
  [
   "Hoje é a Festa Nacional da Espanha. Boa aventura!",
   "It's Spain's National Day. Enjoy your adventure!"
  ]
 ],
 "ES:01-06": [
  [
   "Hoje é Dia de Reis na Espanha. Boas descobertas!",
   "It's Three Kings' Day in Spain. Happy discoveries!"
  ]
 ],
 "MX:09-16": [
  [
   "Feliz Dia da Independência do México!",
   "Happy Mexican Independence Day!"
  ]
 ],
 "MX:11-02": [
  [
   "Hoje é Dia de Muertos no México, um dia de memória e tradição.",
   "It's Día de Muertos in Mexico, a day of remembrance and tradition."
  ]
 ],
 "GB:12-26": [
  [
   "Boas festas neste Boxing Day!",
   "Happy Boxing Day!"
  ]
 ],
 "IE:03-17": [
  [
   "Feliz Dia de São Patrício! Um toque de verde na nossa aventura.",
   "Happy St Patrick's Day! A little green in our adventure."
  ]
 ],
 "FR:07-14": [
  [
   "Hoje é a Festa Nacional da França. Boa jornada!",
   "It's France's National Day. Enjoy your journey!"
  ]
 ],
 "DE:10-03": [
  [
   "Hoje é o Dia da Unidade Alemã. Boas descobertas!",
   "It's German Unity Day. Happy discoveries!"
  ]
 ],
 "IT:06-02": [
  [
   "Hoje é a Festa da República Italiana. Boa aventura!",
   "It's Italian Republic Day. Enjoy your adventure!"
  ]
 ],
 "PT:10-05": [
  [
   "Hoje é o Dia da Implantação da República em Portugal.",
   "It's Republic Day in Portugal."
  ]
 ],
 "BR:06-24": [
  [
   "Hoje é São João! Minha cauda já quer entrar na quadrilha.",
   "It's São João! My tail is ready for the festival."
  ]
 ]
};
export const movingOccasions:Record<string,readonly Pair[]>={
 "easter": [
  [
   "Boa Páscoa para quem celebra! Que seu dia traga paz e descobertas.",
   "Happy Easter to those celebrating! Wishing you peace and discoveries."
  ],
  [
   "Hoje a aventura tem um toque de primavera e renovação. Boa Páscoa!",
   "Today's adventure has a touch of renewal. Happy Easter!"
  ]
 ],
 "good-friday": [
  [
   "Uma Sexta-feira Santa tranquila para quem a observa.",
   "Wishing a peaceful Good Friday to those observing it."
  ]
 ],
 "carnival": [
  [
   "Feliz Carnaval! Hoje minha cauda está em ritmo de festa.",
   "Happy Carnival! My tail is in a festive mood."
  ],
  [
   "A aventura ganhou uma dose de confete! Bom Carnaval.",
   "A sprinkle of confetti for our adventure! Enjoy Carnival."
  ]
 ],
 "corpus-christi": [
  [
   "Um dia de Corpus Christi tranquilo para quem celebra.",
   "Wishing a peaceful Corpus Christi to those observing it."
  ]
 ],
 "us-thanksgiving": [
  [
   "Feliz Thanksgiving! Hoje é uma ótima ocasião para agradecer.",
   "Happy Thanksgiving! A lovely occasion to give thanks."
  ]
 ],
 "ca-thanksgiving": [
  [
   "Feliz Dia de Ação de Graças no Canadá!",
   "Happy Canadian Thanksgiving!"
  ]
 ]
};
// Gregorian computus (Meeus/Jones/Butcher). Local noon avoids UTC or DST date shifts.
export function westernEaster(year:number){const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;return new Date(year,month-1,day,12);}
const md=(d:Date)=>String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function offset(d:Date,n:number){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);}
export function nthWeekday(year:number,month:number,weekday:number,n:number){const d=new Date(year,month-1,1,12);return 1+(weekday-d.getDay()+7)%7+(n-1)*7;}
const christianCultural=new Set(["PT","BR","GB","IE","US","CA","ES","MX","FR","DE","IT"]);
export function calendarOccasion(country:string,now:Date):string|null{
 const date=md(now),y=now.getFullYear(),e=westernEaster(y);
 const fixed=country+":"+date;if(Object.hasOwn(fixedOccasions,fixed))return fixed;
 if(country==="US"&&now.getMonth()===10&&now.getDate()===nthWeekday(y,11,4,4))return "us-thanksgiving";
 if(country==="CA"&&now.getMonth()===9&&now.getDate()===nthWeekday(y,10,1,2))return "ca-thanksgiving";
 if((country==="BR"||country==="PT")&&date===md(offset(e,-47)))return "carnival";
 if((country==="BR"||country==="PT")&&date===md(offset(e,60)))return "corpus-christi";
 if(christianCultural.has(country)&&date===md(e))return "easter";
 if(christianCultural.has(country)&&date===md(offset(e,-2)))return "good-friday";
 return null;
}
export function calendarLines(key:string){return fixedOccasions[key]??movingOccasions[key];}

 // Respectful, original alternatives, preserving the original index of existing messages.
 const alternatives:Record<string,readonly Pair[]>={
 "01-01":[["Feliz ano novo! Minha bússola está pronta para mais aventuras.","Happy New Year! My compass is ready for more adventures."]],
 "12-24":[["Boa véspera de Natal! Que a noite traga tranquilidade e bons encontros.","Happy Christmas Eve! May the evening bring peace and good company."],["Uma noite de Natal tranquila, com espaço para descansar e descobrir.","A peaceful Christmas Eve, with time to rest and discover."]],
 "12-25":[["Feliz Natal! Deixei uma meia para o Papai Noel. Com quatro patas, fiquei na dúvida.","Happy Christmas! I've left a stocking for Father Christmas. With four paws, I wasn't sure which one."]],
 "12-31":[["Boa passagem de ano! O mapa de amanhã está cheio de possibilidades.","Happy New Year's Eve! Tomorrow's map is full of possibilities."],["Última aventura do ano? Minha cauda já está pronta para a contagem regressiva.","Last adventure of the year? My tail is ready for the countdown."]],
 "10-31":[["Feliz Halloween! Minha fantasia é de raposa. Muito convincente, né?","Happy Halloween! My costume is a fox. Rather convincing, isn't it?"],["Doçuras ou palavras? Hoje aceito os dois.","Treats or words? Today I'll take both."]],
 "PT:04-25":[["Um feliz 25 de Abril, com respeito à história e novas descobertas.","Happy 25 April, with respect for history and new discoveries."],["Hoje Portugal celebra a liberdade. Desejo uma boa jornada!","Portugal celebrates freedom today. Wishing you a lovely journey!"]],
 "PT:06-10":[["Dia de Portugal! Que tal celebrar com uma pequena descoberta?","Portugal Day! Fancy celebrating with a little discovery?"],["Feliz 10 de Junho! Hoje celebramos Portugal e as suas comunidades.","Happy 10 June! Today we celebrate Portugal and its communities."]],
 "BR:09-07":[["Feliz 7 de Setembro! Que o dia traga bons encontros.","Happy 7 September! May the day bring good company."],["Hoje é dia de celebrar a história do Brasil. Boa jornada!","Today is a day to celebrate Brazilian history. Enjoy your journey!"]],
 "BR:11-15":[["Um bom 15 de Novembro! Hoje o Brasil relembra a Proclamação da República.","Happy 15 November! Brazil marks the Proclamation of the Republic today."],["Boa jornada neste feriado brasileiro, com tempo para aprender ou descansar.","Enjoy this Brazilian holiday, with time to learn or rest."]],
 "US:07-04":[["Feliz 4 de Julho! Minha cauda prefere as estrelas aos fogos barulhentos.","Happy Fourth of July! My tail prefers stars to noisy fireworks."]],
 "CA:07-01":[["Feliz Dia do Canadá! Que a aventura tenha boas descobertas.","Happy Canada Day! May your adventure bring lovely discoveries."],["Um bom 1 de Julho para quem celebra no Canadá.","A lovely 1 July to those celebrating in Canada."]],
 "ES:10-12":[["Boa Festa Nacional da Espanha! Que seja um dia de boas descobertas.","Happy Spanish National Day! May it bring good discoveries."],["Hoje a Espanha celebra sua Festa Nacional. Boa jornada!","Spain celebrates its National Day today. Enjoy your journey!"]],
 "ES:01-06":[["Feliz Dia de Reis! Minha mochila não caberia numa coroa.","Happy Three Kings' Day! My backpack wouldn't fit in a crown."],["Que o Dia de Reis traga alegria a quem celebra.","May Three Kings' Day bring joy to those celebrating."]],
 "MX:09-16":[["Feliz 16 de Setembro! Hoje celebramos a independência do México.","Happy 16 September! Today we celebrate Mexico's independence."],["Uma boa jornada neste Dia da Independência do México.","Enjoy your journey on Mexican Independence Day."]],
 "MX:11-02":[["Um Día de Muertos cheio de carinho para quem lembra seus entes queridos.","A Día de Muertos full of affection for those remembering loved ones."],["Hoje é dia de memória e tradição no México. Que seja um dia tranquilo.","Today marks remembrance and tradition in Mexico. Wishing you a peaceful day."]],
 "GB:12-26":[["Feliz Boxing Day! A única caixa que procuro é a dos biscoitos.","Happy Boxing Day! The only box I'm looking for is the biscuit tin."],["Um Boxing Day tranquilo, com tempo para descansar.","A peaceful Boxing Day, with time to rest."]],
 "IE:03-17":[["Feliz São Patrício! Um dos meus olhos já está vestido de verde.","Happy St Patrick's Day! One of my eyes is already wearing green."],["Boa celebração de São Patrício a quem comemora.","Enjoy St Patrick's Day if you're celebrating."]],
 "FR:07-14":[["Feliz 14 de Julho! Boa aventura neste dia de celebração na França.","Happy 14 July! Enjoy your adventure on France's national day."],["Um bom Dia Nacional da França, com curiosidade e bons encontros.","A lovely French National Day, with curiosity and good company."]],
 "DE:10-03":[["Feliz Dia da Unidade Alemã! Que seja uma boa jornada.","Happy German Unity Day! Wishing you a good journey."],["Hoje a Alemanha celebra a unidade. Boas descobertas!","Germany celebrates unity today. Happy discoveries!"]],
 "IT:06-02":[["Feliz Festa da República Italiana! Boa jornada.","Happy Italian Republic Day! Enjoy your journey."],["Um bom 2 de Junho a quem celebra na Itália.","A lovely 2 June to those celebrating in Italy."]],
 "PT:10-05":[["Um feliz 5 de Outubro, dia da República em Portugal.","Happy 5 October, Portugal's Republic Day."],["Boa jornada neste dia de celebração da história portuguesa.","Enjoy your journey on this day marking Portuguese history."]],
 "BR:06-24":[["Feliz São João! Minhas patas ainda estão ensaiando a quadrilha.","Happy São João! My paws are still rehearsing the festival dance."],["Hoje tem clima de São João. Minha mochila não esqueceu a pipoca.","It's São João today. My bag hasn't forgotten the popcorn."]],
 "easter":[["Boa Páscoa a quem celebra! Que o dia tenha encontros felizes.","Happy Easter to those celebrating! May the day bring happy reunions."]],
 "good-friday":[["Uma Sexta-feira Santa de paz para quem observa a data.","Wishing peace on Good Friday to those observing the day."],["Que hoje seja um dia tranquilo, com espaço para reflexão.","May today be peaceful, with room for reflection."]],
 "carnival":[["Bom Carnaval! Minha fantasia de raposa ficou pronta sem esforço.","Happy Carnival! My fox costume took no effort at all."]],
 "corpus-christi":[["Uma celebração tranquila de Corpus Christi para quem celebra.","A peaceful Corpus Christi celebration to those observing it."],["Que este dia traga paz a quem observa Corpus Christi.","May this day bring peace to those observing Corpus Christi."]],
 "us-thanksgiving":[["Feliz Thanksgiving! Obrigado por compartilhar esta aventura comigo.","Happy Thanksgiving! Thank you for sharing this adventure with me."],["Um bom Dia de Ação de Graças a quem celebra.","A lovely Thanksgiving to those celebrating."]],
 "ca-thanksgiving":[["Feliz Thanksgiving no Canadá! Que o dia tenha bons encontros.","Happy Canadian Thanksgiving! May the day bring good company."],["Hoje é uma boa ocasião para agradecer. Feliz Thanksgiving!","Today is a lovely occasion to give thanks. Happy Thanksgiving!"]]
 };
 export function occasionAlternatives(key:string){return alternatives[key]??[];}
