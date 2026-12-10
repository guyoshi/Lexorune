// Only lightweight ISO index and verified, localized response records belong on this runtime path.
// The 195 editorial drafts must NEVER be imported by the Edge function.
import type {PilotInput,PilotReply} from "./protocol.ts";
import {countryLocationPt} from "./canon.ts";
const countryCodes=["AD","AE","AF","AG","AL","AM","AO","AR","AT","AU","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BN","BO","BR","BS","BT","BW","BY","BZ","CA","CD","CF","CG","CH","CI","CL","CM","CN","CO","CR","CU","CV","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","ER","ES","ET","FI","FJ","FM","FR","GA","GB","GD","GE","GH","GM","GN","GQ","GR","GT","GW","GY","HN","HR","HT","HU","ID","IE","IL","IN","IQ","IR","IS","IT","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MG","MH","MK","ML","MM","MN","MR","MT","MU","MV","MW","MX","MY","MZ","NA","NE","NG","NI","NL","NO","NP","NR","NZ","OM","PA","PE","PG","PH","PK","PL","PS","PT","PW","PY","QA","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SI","SK","SL","SM","SN","SO","SR","SS","ST","SV","SY","SZ","TD","TG","TH","TJ","TL","TM","TN","TO","TR","TT","TV","TZ","UA","UG","US","UY","UZ","VA","VC","VE","VN","VU","WS","YE","ZA","ZM","ZW"] as const;
type TravelLocale="pt-BR"|"en-GB"|"en-US"|"es-ES"|"es-MX";
type TravelField="place"|"food"|"artist"|"adventure"|"cultural_hook"|"humor";
export type VerifiedTravelFact={id:string;code:string;field:TravelField;locale:TravelLocale;version:number;status:"verified";source:string;reviewedOn:string;text:string};
export type TravelIndex=Readonly<Record<string,VerifiedTravelFact>>;
// Empty until individual fields, sources, localization and family-friendly editorial review pass.
// Store complete localized utterances; no runtime translations or combining unreviewed fields.
export const verifiedTravelFacts:TravelIndex={};
export function getTravelFact(index:TravelIndex,code:string,field:TravelField,locale:TravelLocale):VerifiedTravelFact|null{
 const id="lexo.travel."+code+"."+field+"."+locale;
 if(!(countryCodes as readonly string[]).includes(code))return null;
 const f=index[id];
 return f&&f.id===id&&f.code===code&&f.field===field&&f.locale===locale&&f.status==="verified"&&Number.isSafeInteger(f.version)&&f.version>0&&/^https:\/\//.test(f.source)&&/^\d{4}-\d{2}-\d{2}$/.test(f.reviewedOn)&&!!f.text.trim()&&new TextEncoder().encode(f.text).length<=360?f:null;
}
const normalize=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[¿?¡!.,]/g,"").replace(/\s+/g," ").trim();
let aliases:Map<string,string>|undefined;
function countryAlias(s:string){
 if(!aliases){
  aliases=new Map();
  for(const locale of ["pt-BR","en-GB","es-ES"]){const names=new Intl.DisplayNames([locale],{type:"region"});for(const code of countryCodes){const name=names.of(code);if(name)aliases.set(normalize(name),code);}}
  for(const [name,code] of [["eua","US"],["usa","US"],["uk","GB"],["reino unido","GB"],["united kingdom","GB"],["bahamas","BS"],["the bahamas","BS"],["estados unidos","US"],["united states of america","US"]])aliases.set(name,code);
 }
 const q=normalize(s);return aliases.get(q)??aliases.get(q.replace(/^(?:o|a|os|as|the|el|la|los|las) /,""))??null;
}
type RegionRequest={code:string;field:TravelField|"visited";locale:TravelLocale};
const requests:readonly [RegExp,TravelField|"visited","pt"|"en"|"es"][]=[
 [/^(?:voce )?(?:ja )?(?:foi|viajou) (?:a|ao|aos|as|para|para o|para a|para os|para as) (.+)$/,"visited","pt"],
 [/^(?:voce )?(?:ja )?visitou (.+)$/,"visited","pt"],
 [/^(?:have you (?:ever )?(?:been to|visited)|did you visit) (.+)$/,"visited","en"],
 [/^(?:has (?:estado en|visitado)|visitaste) (.+)$/,"visited","es"],
 [/^qual (?:e )?(?:a )?sua comida favorita (?:em|no|na|nos|nas|de|do|da|dos|das) (.+)$/,"food","pt"],
 [/^what(?:'s| is) your favou?rite food (?:in|from) (.+)$/,"food","en"],
 [/^cual es tu comida favorita (?:en|de) (.+)$/,"food","es"],
 [/^qual (?:e )?(?:o )?seu artista favorito (?:em|no|na|nos|nas|de|do|da|dos|das) (.+)$/,"artist","pt"],
 [/^what(?:'s| is) your favou?rite (?:artist|singer) (?:in|from) (.+)$/,"artist","en"],
 [/^cual es tu (?:artista|cantante) favorito (?:en|de) (.+)$/,"artist","es"],
 [/^(?:me conte|conte|me conta) (?:uma|a) (?:historia|aventura) (?:em|no|na|nos|nas|de|do|da|dos|das) (.+)$/,"adventure","pt"],
 [/^tell me (?:a story|an adventure) (?:in|from|about your trip to) (.+)$/,"adventure","en"],
 [/^cuentame (?:una historia|una aventura) (?:en|de) (.+)$/,"adventure","es"]
];
export function regionalRequest(input:PilotInput):RegionRequest|null{
 const q=normalize(input.message).replace(/^lexo +/,"").replace(/ +lexo$/,"");
 for(const [re,field,language] of requests){const m=q.match(re);if(!m)continue;const code=countryAlias(m[1]);if(!code)return null;
  const locale:TravelLocale=language==="pt"?"pt-BR":language==="en"?(input.variant==="en-US"?"en-US":"en-GB"):(input.variant==="es-MX"?"es-MX":"es-ES");
  return {code,field,locale};
 }return null;
}
// No personal profile lookup, no guessing country from language/IP. For future optional defaults,
// a country is usable only with consent and one unambiguous explicitly selected profile code.
export function unambiguousCountry(origin:string,residence:string,consent:boolean):string|null{
 if(!consent)return null;
 const selected=[...new Set([origin,residence].filter(x=>(countryCodes as readonly string[]).includes(x)))];
 return selected.length===1?selected[0]:null;
}
export function localTravelReply(input:PilotInput,index:TravelIndex=verifiedTravelFacts):PilotReply|null{
 const q=regionalRequest(input);if(!q)return null;
 const f=q.field==="visited"?getTravelFact(index,q.code,"adventure",q.locale):getTravelFact(index,q.code,q.field,q.locale);
 const pt=q.locale==="pt-BR",es=q.locale.startsWith("es"),location=countryLocationPt(q.code);
 const fallback=q.field==="visited"?(pt?"Na minha história, já estive "+(location??"nesse país")+"! Ainda tenho essa aventura no meu caderno.":es?"¡En mi historia he visitado ese país! Todavía guardo esa aventura en mi cuaderno.":"In my story, I've visited that country! I still have that adventure in my notebook."):q.field==="food"?(pt?"Ainda não contei qual foi meu prato favorito nessa viagem. Meu favorito de sempre são panquecas com mel!":es?"Todavía no he contado qué plato fue mi favorito en ese viaje. ¡Me encantan las tortitas con miel!":"I haven't shared my favourite dish from that trip yet. My all-time favourite is pancakes with honey!"):q.field==="artist"?(pt?"Ainda não contei qual artista mais gostei nessa viagem. Adoro música instrumental!":es?"Todavía no he contado qué artista me gustó más en ese viaje. ¡Me encanta la música instrumental!":"I haven't shared my favourite artist from that trip yet. I love instrumental music!"):(pt?"Essa aventura ainda está no meu caderno!":es?"¡Esa aventura todavía está en mi cuaderno!":"That adventure is still in my notebook!");
 return {feedback:f?.text??fallback,outcome:"explain",next:"",newExpression:null};
}
