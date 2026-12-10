// Both AI-selected and offline-standard scenarios use the same reviewed context vocabulary.
export const scenarioContexts=["community","travel","work","study","daily_life","culture"] as const;
export type ScenarioContext=(typeof scenarioContexts)[number];
const places:Record<ScenarioContext,readonly (readonly [string,string])[]>={
 community:[["num centro comunitário","at a community centre"],["num encontro de vizinhos","at a neighbourhood gathering"],["numa praça","in a public square"]],
 travel:[["na recepção de um hotel","at hotel reception"],["num camping","at a campsite"],["num ponto de informações turísticas","at a tourist information desk"]],
 work:[["no trabalho","at work"],["na recepção do escritório","at the office reception"],["num intervalo do trabalho","during a break at work"]],
 study:[["na escola","at school"],["numa biblioteca","in a library"],["num encontro de estudantes","at a student gathering"]],
 daily_life:[["numa loja","in a shop"],["num café","in a café"],["num mercado","at a market"]],
 culture:[["num museu","in a museum"],["numa galeria","in a gallery"],["numa feira cultural","at a cultural fair"]]
};
export function stableScenarioIndex(key:string,count:number){let h=2166136261;for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619);}return count>0?(h>>>0)%count:0;}
export function safeScenarioContext(value:unknown):ScenarioContext{return scenarioContexts.includes(value as ScenarioContext)?value as ScenarioContext:"community";}
export function scenarioPlace(context:unknown,key=""):readonly [string,string]{const pool=places[safeScenarioContext(context)];return pool[key?stableScenarioIndex(key,pool.length):0];}
// Seed changes only the neutral situation and approved recap phrase, never the answer key.
export function standardContext(goal:string,phase:string,seed=""):ScenarioContext{
 const goals:Record<string,ScenarioContext>={travel:"travel",work:"work",study:"study",everyday:"daily_life",culture:"culture"};
 const preferred=Object.hasOwn(goals,goal)?goals[goal]:undefined;
 if(!seed)return preferred??"community";
 const pool:readonly ScenarioContext[]=preferred?[preferred,preferred,"community","daily_life"]:scenarioContexts;
 return pool[stableScenarioIndex(seed+":"+phase,pool.length)];
}

// Reviewed optional illustrations follow the exact deterministic prompt, not the phase or answer.
export function contextualPracticeScene(context:unknown,key=""):"market"|null{return scenarioPlace(context,key)[1]==="at a market"?"market":null;}
