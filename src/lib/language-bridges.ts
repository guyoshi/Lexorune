import {parseKnown} from "./onboarding.ts";
// Declared proficiency is a teaching preference, never evidence of a particular known word.
export function bridgeLanguages(raw:readonly string[],target:string){return parseKnown(raw).filter(x=>x.code!==target.split("-")[0]);}
export function bridgePrompt(raw:readonly string[],target:string,ui:string){
 const languages=bridgeLanguages(raw,target);
 if(!languages.length)return "";
 const en=ui==="en-GB";
 return (en?"Optional language bridges (self-reported, not tested): ":"Pontes linguísticas opcionais (autodeclaradas, não avaliadas): ")+JSON.stringify(languages)+(en?". Basic: only everyday transparent words and short familiar formulas. Intermediate: simple structural parallels and false friends. Advanced/native: nuanced contrasts when useful. Explain every comparison in the interface language; never require it to solve a task or assume a specific word is known. Keep the same objectives, target locale and output schema.":". Básico: apenas palavras cotidianas transparentes e fórmulas curtas. Intermediário: paralelos estruturais simples e falsos cognatos. Avançado/nativo: contrastes mais finos quando úteis. Explique toda comparação no idioma da interface; nunca exija a comparação para resolver a atividade nem presuma que uma palavra específica é conhecida. Mantenha objetivos, variante-alvo e schema de saída.");
}
type Bridge={code:string;level:"basic"|"intermediate";pt:string;en:string};
const notes:Record<string,Record<string,readonly Bridge[]>>={
 es:{
  morning:[{code:"it",level:"basic",pt:"Em italiano, talvez você conheça buongiorno. Em espanhol, o cumprimento equivalente é buenos días; não precisa saber italiano para continuar.",en:"You might know Italian buongiorno. Spanish buenos días serves a similar greeting function; Italian is not required."}],
  thanks:[{code:"it",level:"basic",pt:"Compare gracias com o italiano grazie: ambos agradecem. A escrita e a pronúncia são próprias de cada idioma.",en:"Compare Spanish gracias with Italian grazie: both express thanks, with different spelling and pronunciation."}],
  "my-name":[{code:"it",level:"intermediate",pt:"Em italiano, mi chiamo e em espanhol, me llamo usam um pronome junto do verbo para apresentação. Ambas as fórmulas significam «eu me chamo».",en:"Italian mi chiamo and Spanish me llamo use a pronoun with the verb to introduce oneself. Both mean «my name is»."}],
  fine:[{code:"it",level:"intermediate",pt:"O italiano sto bene e o espanhol estoy bien exprimem estado. Não transplante automaticamente as conjugações de um idioma para o outro.",en:"Italian sto bene and Spanish estoy bien express a state. Do not transfer conjugations automatically between languages."}],
  hello:[{code:"en",level:"basic",pt:"Hola tem a mesma função de hello em inglês. O h espanhol de hola é mudo.",en:"Hola serves the same function as English hello. The Spanish h in hola is silent."}],
  excuse:[{code:"fr",level:"basic",pt:"O francês pardon pode lembrar perdón, usado para pedir licença ou desculpas conforme a situação.",en:"French pardon may remind you of Spanish perdón, used for getting attention or apologising depending on context."}]
 },
 en:{
  hello:[{code:"es",level:"basic",pt:"Hello cumpre a mesma função de hola em espanhol, mas o h inglês tem som.",en:"Hello serves the same function as Spanish hola, but English h is pronounced."}],
  thanks:[{code:"es",level:"basic",pt:"Thank you equivale a gracias. O início de thank tem um som que não é igual ao t espanhol.",en:"Thank you serves the same function as gracias. The initial sound of thank is not Spanish t."}],
  "my-name":[{code:"it",level:"basic",pt:"My name is… tem a mesma função de mi chiamo… em italiano: apresentar-se. A estrutura literal é diferente.",en:"My name is… serves the same function as Italian mi chiamo…: introducing yourself. The literal structures differ."}],
  "have-map":[{code:"it",level:"intermediate",pt:"I have a map equivale a ho una mappa. O italiano pode omitir o sujeito; no inglês, mantenha I.",en:"I have a map corresponds to Italian ho una mappa. Italian can omit the subject; English retains I."}],
  "where-station":[{code:"fr",level:"intermediate",pt:"Where is the station? e Où est la gare? usam uma palavra interrogativa para localização. Aprenda a ordem inglesa do modelo.",en:"Where is the station? and French Où est la gare? use a question word for location. Learn the English model's word order."}]
 }
};
export function languageBridge(item:string,target:string,ui:string,known:readonly string[]){
 const level:Record<string,number>={basic:1,intermediate:2,advanced:3,native:4},profile=bridgeLanguages(known,target);
 const row=notes[target.split("-")[0]]?.[item]?.find(x=>profile.some(k=>k.code===x.code&&(level[k.level]??0)>=level[x.level]));
 return row?(ui==="en-GB"?row.en:row.pt):null;
}
