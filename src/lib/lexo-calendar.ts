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
