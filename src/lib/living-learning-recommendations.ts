import {collectionFamiliarity} from "./collections/collection-lexical.ts";
import {goalSubCode} from "./goal-context.ts";
import {itemKey,eligibleCollection,validCollectionItem} from "./collections/model.ts";
import type {CollectionItem,CollectionProgress} from "./collections/model.ts";
import type {ExternalSource} from "./collections/cinema-sources.ts";
import type {DueApproval} from "./study-session";
import type {RoutePhase} from "./locale-route";
type Pair=readonly [string,string];
type Topic="travel"|"everyday"|"work"|"study"|"culture"|"films"|"books"|"food"|"adventure"|"social"|"nature"|"sport"|"music"|"games";
type Profile={goal:string;goal_detail?:string|null;interest?:string|null;interestDetail?:string|null;consent:boolean};
// Explicit editorial mappings only; unknown content receives no invented tags.
const tags:readonly {prefix:string;topics:readonly Topic[]}[]=[
 {prefix:"lost-traveller-",topics:["travel","adventure","books"]},
 {prefix:"whose-bag-",topics:["everyday","social","books"]},
 {prefix:"a-glass-of-water-",topics:["travel","food","everyday","films"]},
 {prefix:"welcome-to-our-village-",topics:["everyday","social","films","culture"]}
];
export function contentTopics(id:string){return tags.find(t=>id.startsWith(t.prefix))?.topics??[];}
const reasons:Record<Topic,Pair>={travel:["seu objetivo de viagem","your travel goal"],everyday:["seu objetivo de conversar no dia a dia","your everyday conversation goal"],work:["seu objetivo profissional","your work goal"],study:["seu objetivo de estudar","your study goal"],culture:["seu interesse por outras culturas","your interest in other cultures"],films:["seu interesse por filmes","your interest in films"],books:["seu interesse por livros","your interest in books"],food:["seu interesse por comida","your interest in food"],adventure:["seu interesse por aventuras","your interest in adventure"],social:["seu objetivo de conversar com pessoas","your goal of talking to people"],nature:["seu interesse pela natureza","your interest in nature"],sport:["seu interesse por esportes","your interest in sport"],music:["seu interesse por música","your interest in music"],games:["seu interesse por jogos","your interest in games"]};
function preferenceTopics(p:Profile):Topic[]{
 const out:Topic[]=[];const sub=goalSubCode(p.goal,p.goal_detail);
 if(sub==="films"||sub==="books"||sub==="music")out.push(sub);
 if(["friends","social","family","partner"].includes(sub??""))out.push("social");
 if(["travel","everyday","work","study","culture"].includes(p.goal))out.push(p.goal as Topic);
 if(p.consent){if(p.interest==="reading")out.push("books");if(p.interest==="films")out.push("films");if(p.interest==="food"||p.interestDetail==="local_food")out.push("food");if(p.interest==="travel")out.push("travel");if(p.interest==="nature"||p.interest==="sport"||p.interest==="music"||p.interest==="games"||p.interest==="study")out.push(p.interest);if(p.interestDetail==="adventure"||p.interestDetail==="fantasy")out.push("adventure");}
 return [...new Set(out)];
}
export function recommendContent(catalogue:readonly CollectionItem[],locale:string,approved:readonly string[],profile:Profile,progress:CollectionProgress,observed:ReadonlySet<string>=new Set()){
 const topics=preferenceTopics(profile);
 return (["library","cinema"] as const).flatMap(kind=>eligibleCollection(catalogue,kind,locale,approved)).filter(item=>!progress[itemKey(item)]?.completed).flatMap(item=>{
 const matches=topics.filter(t=>itemTopics(item).includes(t));return matches.length?[{item,reason:reasons[matches[0]],score:matches.length,familiarity:collectionFamiliarity(item,observed)}]:[];
 }).sort((a,b)=>b.score-a.score||b.familiarity-a.familiarity||a.item.id.localeCompare(b.item.id));
}
// Only authorial metadata, never infer interests from private learners or titles.
export function itemTopics(item:CollectionItem):Topic[]{
 if(item.kind==="games")return [];
 const topics:Topic[]=[...contentTopics(item.id),item.kind==="library"?"books":"films"];
 if(item.kind==="library"){if(item.genre==="adventure")topics.push("adventure");if(item.genre==="culture")topics.push("culture");if(item.genre==="humour")topics.push("everyday");}
 if(item.kind==="cinema"){if(item.category==="introductions"||item.category==="communication")topics.push("social");if(item.category==="daily-life")topics.push("everyday");}
 return [...new Set(topics)];
}
export const recommendationTopicLabels:Record<Topic,Pair>={travel:["Viagens","Travel"],everyday:["Cotidiano","Everyday life"],work:["Trabalho","Work"],study:["Estudos","Study"],culture:["Cultura","Culture"],films:["Cinema","Films"],books:["Leitura","Books"],food:["Comida","Food"],adventure:["Aventura","Adventure"],social:["Vida social","Social life"],nature:["Natureza","Nature"],sport:["Esportes","Sport"],music:["Música","Music"],games:["Jogos (tema)","Games (theme)"]};
export function recommendationCoverage(items:readonly CollectionItem[],locale:string,external:readonly ExternalSource[]=[]){
 const rows=items.filter(i=>i.locale===locale&&i.kind!=="games"&&validCollectionItem(i));
 const ext=external.filter(i=>i.locale===locale&&i.status==="in-app"&&!!i.embed);
 const extTopics=(i:ExternalSource):Topic[]=>i.category==="introductions"||i.category==="communication"?["films","social"]:i.category==="daily-life"||i.category==="objects"?["films","everyday"]:["films"];
 return (Object.keys(reasons) as Topic[]).map(topic=>{
  const matching=rows.filter(i=>itemTopics(i).includes(topic));
  return {topic,count:matching.length,library:matching.filter(i=>i.kind==="library").length,cinema:matching.filter(i=>i.kind==="cinema").length,external:ext.filter(i=>extTopics(i).includes(topic)).length};
 });
}
// A limited, truthful milestone, not a claim that the person's goal or CEFR is attained.
const goalMilestones:Record<string,{phases:string[];message:Pair}>={
 travel:{phases:["island.need","island.location"],message:["Você começou para viajar. Já confirmou a retenção de pedidos e direções nas avaliações dessas fases. É um passo concreto para se virar numa viagem.","You started to travel. You have confirmed retention of requests and directions in those stage assessments. That's a real step towards getting around on a trip."]},
 work:{phases:["island.greet","island.name","island.courtesy"],message:["Você começou pensando no trabalho. Já confirmou a retenção de cumprimentos, apresentações e cortesia nas avaliações. Uma base para suas futuras conversas profissionais.","You started with work in mind. You have confirmed retention of greetings, introductions and courtesy in the assessments. That's a foundation for future conversations at work."]},
 everyday:{phases:["island.name","island.state"],message:["Lembra do seu objetivo de conversar? Você já confirmou a retenção de apresentações e de como dizer que está se sentindo. Uma pequena conquista real!","Remember your conversation goal? You have confirmed retention of introductions and talking about how you feel. A real little achievement!"]},
 study:{phases:["island.repair","island.help"],message:["Você começou para estudar. Já confirmou a retenção de pedidos de esclarecimento e ajuda nas avaliações. Essas ferramentas vão acompanhar seus estudos.","You started to study. You have confirmed retention of asking for clarification and help in assessments. These tools will support your studies."]},
 culture:{phases:["island.name","island.repair"],message:["Você começou para conhecer outras culturas. Já confirmou a retenção de apresentações e pedidos de esclarecimento nas avaliações. É um começo para novas trocas.","You started to explore other cultures. You have confirmed retention of introductions and clarification requests in assessments. It's a start for new encounters."]}
};
export function goalProgress(goal:string,route:readonly RoutePhase[],approvals:readonly DueApproval[],now:Date){
 const m=goalMilestones[goal];if(!m)return null;
 const dates=m.phases.map(id=>{const a=approvals.find(a=>a.phase_id===id);if(!a||route.find(p=>p.id===id)?.state!=="approved")return NaN;const t=Date.parse(a.retained_at??""),start=Date.parse(a.transfer_at);return Number.isFinite(start)&&t-start>=86400000&&t<=now.getTime()?t:NaN;});
 if(dates.some(t=>!Number.isFinite(t)))return null;const last=Math.max(...dates);
 if(now.getTime()-last>14*86400000)return null;
 return {id:goal+":"+m.phases.join(","),message:m.message};
}
export function claimLivingMessage(scope:string,id:string,now:Date){
 const key="lexorune:living-message:v1:"+scope;
 try{const old=JSON.parse(localStorage.getItem(key)??"null") as {last:number;ids:string[]}|null;if(old&&Number.isFinite(old.last)&&now.getTime()-old.last<7*86400000)return false;
 const seen=Array.isArray(old?.ids)?old.ids:[];if(seen.includes(id))return false;
 localStorage.setItem(key,JSON.stringify({last:now.getTime(),ids:[...seen,id].slice(-100)}));return true;}catch{return false;}
}
