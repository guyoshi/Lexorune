// Explicit patterns illustrated by already authored chunks. Not new graded content.
const families=[
 {ids:["my-name"],en:"My name is + [name]",es:"Me llamo + [nombre]"},
 {ids:["fine","tired","not-well","lost"],en:"I'm + [state]",es:"Estoy + [estado]"},
 {ids:["water","map","ticket"],en:"It's + [thing]",es:"Es + [cosa]"},
 {ids:["have-map"],en:"I have + [thing]",es:"Tengo + [cosa]"},
 {ids:["have-water"],en:"Do you have + [thing]?",es:"¿Tienes + [cosa]?"},
 {ids:["need-water","need-help"],en:"I need + [thing]",es:"Necesito + [cosa]"},
 {ids:["like-water"],en:"I'd like + [thing], please",es:"Quisiera + [cosa], por favor"},
 {ids:["want-map"],en:"I want + [thing]",es:"Quiero + [cosa]"},
 {ids:["need-help-question"],en:"Do you need + [thing]?",es:"¿Necesitas + [cosa]?"},
 {ids:["where-station","where-water"],en:"Where is + [thing/place]?",es:"¿Dónde está + [cosa/lugar]?"}
] as const;
export function chunkPattern(id:string,locale:string){const family=families.find(x=>(x.ids as readonly string[]).includes(id));return family?(locale.startsWith("es")?family.es:family.en):undefined;}
