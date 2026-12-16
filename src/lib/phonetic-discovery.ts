// Optional Island phonetics pilot. No curriculum or guardian approval authority.
export const islandPhoneticSlot={id:"island.secret.phonetics.01",anchor:"island.courtesy",position:{x:260,y:735},title:["A concha dos sons","The shell of sounds"] as const} as const;
export type PhoneticLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
type Pair=readonly [string,string];
type Contrast={id:string;words:Pair;meaning:Pair;tip:Pair;phrase:string};
const en:readonly Contrast[]=[
 {id:"theta",words:["thin","tin"],meaning:["fino / lata","thin / tin"],tip:["Para /θ/, aproxime a língua dos dentes e solte ar continuamente. Para /t/, bloqueie e solte o ar.","For /θ/, bring your tongue near your teeth and let air flow. For /t/, stop and release the air."],phrase:"Thank you"},
 {id:"eth",words:["then","den"],meaning:["então / toca","then / den"],tip:["/ð/ tem vibração da voz e ar contínuo; /d/ começa com bloqueio. Ouça a diferença, sem forçar a língua.","/ð/ has voicing and continuous airflow; /d/ starts with a stop. Listen without forcing your tongue."],phrase:"This is a map"},
 {id:"kit-fleece",words:["ship","sheep"],meaning:["navio / ovelha","ship / sheep"],tip:["/ɪ/ e /iː/ mudam de qualidade e geralmente de duração. Não basta esticar a mesma vogal.","/ɪ/ and /iː/ differ in quality and usually length. Do not merely stretch the same vowel."],phrase:"ship"}
];
const es:readonly Contrast[]=[
 {id:"a-o",words:["casa","cosa"],meaning:["casa / coisa","house / thing"],tip:["Mantenha a diferença entre /a/ e /o/. Em hola, o h não tem som.","Keep /a/ and /o/ distinct. The h in hola is silent."],phrase:"Hola"},
 {id:"e-i",words:["peso","piso"],meaning:["peso / piso","weight / floor"],tip:["/e/ e /i/ são vogais diferentes. Não transforme automaticamente o e final em i.","/e/ and /i/ are different vowels. Do not automatically turn final e into i."],phrase:"peso"},
 {id:"a-e",words:["pasa","pesa"],meaning:["passa / pesa","passes / weighs"],tip:["As cinco vogais do espanhol mantêm contrastes importantes. Seseo e distinción são variantes legítimas.","Spanish's five vowels keep important contrasts. Seseo and distinción are legitimate varieties."],phrase:"pasa"}
];
export function phoneticContrasts(locale:string):readonly Contrast[]{return locale==="en-GB"||locale==="en-US"?en:locale==="es-ES"||locale==="es-MX"?es:[];}
type Scope={id:string;target_locale:string};
// Voluntary sound reviews stay out of graded word cards and Guardian evidence.
const transfer:Record<string,Pair>={theta:["thank","tank"],eth:["they","day"],"kit-fleece":["sit","seat"]};
export function dueSounds(locale:string,profile:PhoneticProfile,now=Date.now()):Contrast[]{
 if(!profile.revealed)return [];
 return phoneticContrasts(locale).flatMap(c=>{
  const events=profile.perception.filter(o=>o.skill===c.id&&o.result!=="unavailable"&&Date.parse(o.at)<=now)
    .sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
  if(!events.length)return [];
  const miss=events.findIndex(o=>o.result==="incorrect");
  const streak=miss<0?events.length:miss;
  const wait=[1,1,3,7,14,30][Math.min(5,streak)]*86400000;
  if(now-Date.parse(events[0].at)<wait)return [];
  const pair=locale.startsWith("en")&&streak%2===1?transfer[c.id]:null;
  return [pair?{...c,words:pair}:c];
 });
}
export function phoneticKey(a:Scope){return "lexorune:phonetics:v1:"+a.id+":"+a.target_locale;}
export function phoneticEligible(route:readonly {id:string;state:string}[],pack:boolean,locale:string){return pack&&phoneticContrasts(locale).length>0&&route.some(p=>p.id===islandPhoneticSlot.anchor&&p.state==="approved");}
export type Perception="correct"|"incorrect"|"unavailable";
export type Observation={skill:string;result:Perception;at:string;id?:string;synced?:boolean};
export type PhoneticProfile={revealed:boolean;perception:Observation[]};
type Profile=PhoneticProfile;
export function readPhoneticProfile(a:Scope):Profile{
 try{const x=JSON.parse(localStorage.getItem(phoneticKey(a))??"null");if(!x||typeof x!=="object")return {revealed:false,perception:[]};
 const skills=phoneticContrasts(a.target_locale).map(c=>c.id);
 return {revealed:x.revealed===true,perception:Array.isArray(x.perception)?x.perception.filter((v:Observation)=>v&&skills.includes(v.skill)&&["correct","incorrect","unavailable"].includes(v.result)&&typeof v.at==="string"&&Number.isFinite(Date.parse(v.at))).slice(-30):[]};}catch{return {revealed:false,perception:[]};}
}
export function mergePhoneticProfile(local:PhoneticProfile,remote:PhoneticProfile):PhoneticProfile{
 const observations=new Map<string,Observation>();
 for(const o of [...local.perception,...remote.perception]){const k=o.id??[o.skill,o.result,o.at].join(":");observations.set(k,o);}
 return {revealed:local.revealed||remote.revealed,perception:[...observations.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)).slice(-30)};
}
export function writePhoneticProfile(a:Scope,p:PhoneticProfile){try{localStorage.setItem(phoneticKey(a),JSON.stringify(p));return true;}catch{return false;}}
export function revealPhonetics(a:Scope){try{localStorage.setItem(phoneticKey(a),JSON.stringify({...readPhoneticProfile(a),revealed:true}));return true;}catch{return false;}}
export function savePerception(a:Scope,skill:string,result:Perception){if(!phoneticContrasts(a.target_locale).some(c=>c.id===skill)||!["correct","incorrect","unavailable"].includes(result))return false;try{const p=readPhoneticProfile(a);localStorage.setItem(phoneticKey(a),JSON.stringify({revealed:p.revealed,perception:[...p.perception,{skill,result,at:new Date().toISOString(),...(typeof crypto!=="undefined"&&crypto.randomUUID?{id:crypto.randomUUID()}:{}),synced:false}].slice(-30)}));return true;}catch{return false;}}
// A correct perception probe can abbreviate explanation, never establish production or mastery.
export function phoneticRoute(results:readonly Perception[],count:number){return count>0&&results.length===count&&results.every(r=>r==="correct")?"brief":"guided";}
