// Confirmed optional interests only; no provider call or inference from a topic.
// The original fact remains authoritative. Local translations are curated.
export const personalActivityLocales=["pt-BR","en-GB","en-US","es-ES","es-MX"] as const;
type Locale=typeof personalActivityLocales[number];
type Forms=readonly [string,string,string,string,string];
export type ActivityFragment={fact:string;locale:Locale;fragment:string;fact_revision:number};
const rows:readonly {aliases:readonly string[];forms:Forms}[]=[
 {aliases:["viajar pela itália","viajar por italia","travelling around italy","traveling around italy"],forms:["viajar pela Itália","travelling around Italy","traveling around Italy","viajar por Italia","viajar por Italia"]},
 {aliases:["viajar","travelling","traveling"],forms:["viajar","travelling","traveling","viajar","viajar"]},
 {aliases:["ler","leer","reading","ler livros","leer libros","reading books"],forms:["ler","reading","reading","leer","leer"]},
 {aliases:["livros de fantasia","libros de fantasía","fantasy books","ler livros de fantasia","leer libros de fantasía","reading fantasy books"],forms:["ler livros de fantasia","reading fantasy books","reading fantasy books","leer libros de fantasía","leer libros de fantasía"]},
 {aliases:["estudar idiomas","estudiar idiomas","studying languages","learning languages","aprender idiomas","aprendendo idiomas"],forms:["estudar idiomas","studying languages","studying languages","estudiar idiomas","estudiar idiomas"]},
 {aliases:["estudar","estudiar","studying"],forms:["estudar","studying","studying","estudiar","estudiar"]},
 {aliases:["ouvir música","escuchar música","listening to music","música","music"],forms:["ouvir música","listening to music","listening to music","escuchar música","escuchar música"]},
 {aliases:["cozinhar","cocinar","cooking"],forms:["cozinhar","cooking","cooking","cocinar","cocinar"]},
 {aliases:["desenhar","dibujar","drawing"],forms:["desenhar","drawing","drawing","dibujar","dibujar"]},
 {aliases:["fotografia","fotografía","photography","tirar fotos","hacer fotos","taking photos"],forms:["tirar fotos","taking photos","taking photos","hacer fotos","tomar fotos"]},
 {aliases:["jogar videogame","jogar videogames","jugar videojuegos","playing video games","video games","videojuegos","jogos"],forms:["jogar videogames","playing video games","playing video games","jugar a videojuegos","jugar videojuegos"]},
 {aliases:["escrever histórias","escribir historias","writing stories"],forms:["escrever histórias","writing stories","writing stories","escribir historias","escribir historias"]}
];
const clean=(value:string)=>value.normalize("NFC").trim().replace(/[.!]$/,"").replace(/\s+/gu," ").toLocaleLowerCase();
const activity=(fact:string)=>clean(fact).replace(/^(?:i (?:like|love|enjoy) |(?:eu )?(?:gosto de|adoro) |me gusta |me encanta )/u,"");
export function localActivityFragment(fact:string,locale:string){const i=personalActivityLocales.indexOf(locale as Locale);if(i<0)return null;return rows.find(r=>r.aliases.includes(activity(fact)))?.forms[i]??null;}
export function validActivityFragment(x:unknown):x is string{return typeof x==="string"&&x.length>=2&&x.length<=100&&/^[\p{L}\p{M}][\p{L}\p{M} ,'-]*$/u.test(x)&&!/(?:https?:|www\.|password|senha|ignore|prompt|system prompt)/iu.test(x);}
export function personalActivityLines(input:{consent:boolean;revision:number|null;interests?:string;ui:string;target:string;cache:readonly ActivityFragment[]}){
 if(!input.consent||!Number.isInteger(input.revision)||!input.interests)return [];
 const facts=[...new Set(input.interests.split("; ").map(s=>s.trim()).filter(Boolean))].slice(0,5);
 const lookup=(fact:string,locale:string)=>localActivityFragment(fact,locale)??input.cache.find(r=>r.fact===fact&&r.fact_revision===input.revision&&r.locale===locale&&validActivityFragment(r.fragment))?.fragment??null;
 const sentence=(fragment:string,locale:string)=>locale==="pt-BR"?"Lembro que você gosta de "+fragment+".":locale.startsWith("es")?"Recuerdo que te gusta "+fragment+".":"I remember you enjoy "+fragment+".";
 return facts.flatMap((fact,index)=>{const fragment=lookup(fact,input.ui),target=lookup(fact,input.target);if(!fragment||!target)return [];return [{id:"personal:activity:"+input.revision+":"+index,text:sentence(fragment,input.ui),targetText:sentence(target,input.target)}];});
}
