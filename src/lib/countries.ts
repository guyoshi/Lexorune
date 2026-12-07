// ISO 3166-1 alpha-2 countries and territories. Locale labels use the runtime's CLDR data.
export const countryCodes = ["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"] as readonly string[];
export function countryOptions(locale:string){
 const names=new Intl.DisplayNames([locale],{type:"region"});
 return countryCodes.map(code=>({code,label:names.of(code)??code})).sort((a,b)=>a.label.localeCompare(b.label,locale));
}
export function normaliseCountryQuery(value:string){return value.normalize("NFD").replace(/\p{M}/gu,"").trim().toLocaleLowerCase();}
export function countryCode(value:string){
 if(countryCodes.includes(value))return value;
 const q=normaliseCountryQuery(value);
 if(!q)return "";
 for(const locale of ["pt-BR","en-GB","es-ES"]){const found=countryOptions(locale).find(x=>normaliseCountryQuery(x.label)===q);if(found)return found.code;}
 return value; // Preserve unrecognised legacy text until explicitly changed.
}

export function flag(code:string){return /^[A-Za-z]{2}$/.test(code)?String.fromCodePoint(...[...code.toUpperCase()].map(c=>127397+c.charCodeAt(0))):"";}
