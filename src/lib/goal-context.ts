// Second layer of the learner goal: a short category inside the chosen goal.
// Stored in adventures.goal_detail as "cat:<code>" (no migration); free text stays valid.
export type GoalSub={code:string;pt:string;en:string};
export const goalSubs:Record<string,GoalSub[]>={
 travel:[{code:"world",pt:"Viajar pelo mundo",en:"Travel the world"},{code:"family",pt:"Ver a família",en:"Visit family"},{code:"move",pt:"Mudar de país",en:"Move abroad"}],
 work:[{code:"interview",pt:"Entrevistas",en:"Interviews"},{code:"meetings",pt:"Reuniões",en:"Meetings"},{code:"clients",pt:"Atender clientes",en:"Serving clients"}],
 everyday:[{code:"friends",pt:"Amigos",en:"Friends"},{code:"partner",pt:"Namoro",en:"Dating"},{code:"social",pt:"Vida social",en:"Social life"}],
 study:[{code:"college",pt:"Faculdade",en:"University"},{code:"exams",pt:"Provas",en:"Exams"},{code:"exchange",pt:"Intercâmbio",en:"Exchange abroad"}],
 culture:[{code:"films",pt:"Filmes e séries",en:"Films and series"},{code:"music",pt:"Música",en:"Music"},{code:"books",pt:"Livros",en:"Books"}]
};
const prefix="cat:";
export function encodeGoalSub(code:string){return prefix+code;}
export function goalSubCode(goal:string,detail:string|null|undefined):string|null{
 const d=(detail??"").trim();if(!d.startsWith(prefix))return null;
 const code=d.slice(prefix.length);return goalSubs[goal]?.some(s=>s.code===code)?code:null;
}
export function goalSubLabel(goal:string,code:string|null,ui:string){const s=goalSubs[goal]?.find(x=>x.code===code);return s?(ui==="en-GB"?s.en:s.pt):null;}
// Free text only: category codes never reach prompts as raw text.
export function goalFreeText(detail:string|null|undefined){const d=(detail??"").trim();return d.startsWith(prefix)?"":d;}
const lines:Record<string,{pt:string;en:string}>={
 "travel:world":{pt:"Vamos preparar suas malas de palavras",en:"Let’s pack your bags with words"},
 "travel:family":{pt:"Vamos para você falar com quem ama",en:"Let’s get you talking with the people you love"},
 "travel:move":{pt:"Vamos construir sua nova vida, palavra por palavra",en:"Let’s build your new life, one word at a time"},
 "work:interview":{pt:"Vamos deixar você pronto para impressionar",en:"Let’s get you ready to impress"},
 "work:meetings":{pt:"Vamos treinar para falar com confiança nas reuniões",en:"Let’s train you to speak with confidence in meetings"},
 "work:clients":{pt:"Vamos aprender a receber bem cada cliente",en:"Let’s learn to welcome every client well"},
 "everyday:friends":{pt:"Vamos começar pelas conversas com amigos",en:"Let’s start with chats among friends"},
 "everyday:partner":{pt:"Vamos aprender a dizer o que o coração pede",en:"Let’s learn to say what your heart wants"},
 "everyday:social":{pt:"Vamos deixar você à vontade em qualquer conversa",en:"Let’s make you comfortable in any conversation"},
 "study:college":{pt:"Vamos abrir o caminho dos estudos",en:"Let’s open the way for your studies"},
 "study:exams":{pt:"Vamos treinar passo a passo para as provas",en:"Let’s train step by step for the exams"},
 "study:exchange":{pt:"Vamos preparar seu intercâmbio",en:"Let’s get your exchange ready"},
 "culture:films":{pt:"Vamos para você entender cada cena sem legenda",en:"Let’s get you understanding every scene without subtitles"},
 "culture:music":{pt:"Vamos para você cantar junto com entendimento",en:"Let’s get you singing along with understanding"},
 "culture:books":{pt:"Vamos abrir as páginas do idioma",en:"Let’s open the pages of the language"}
};
export function goalLexoLine(goal:string,detail:string|null|undefined,ui:string):string|null{
 const code=goalSubCode(goal,detail);if(!code)return null;
 const x=lines[goal+":"+code];return x?(ui==="en-GB"?x.en:x.pt):null;
}
