import type {RoutePhase} from "./locale-route.ts";
export type PlayableWorld="island"|"village"|"forest";
const key=(scope:string,world:PlayableWorld)=>"lexorune:world-focus:"+scope+":"+world;
export function validWorldFocus(route:readonly RoutePhase[],world:PlayableWorld,id?:string|null){
 return route.find(p=>p.id===id&&p.id.startsWith(world+".")&&(p.state==="approved"||p.state==="available"))?.id;
}
export function readWorldFocus(scope:string,world:PlayableWorld,route:readonly RoutePhase[]){
 try{return validWorldFocus(route,world,localStorage.getItem(key(scope,world)));}catch{return undefined;}
}
export function rememberWorldFocus(scope:string,id:string){
 const world=id.startsWith("island.")?"island":id.startsWith("village.")?"village":id.startsWith("forest.")?"forest":null;
 if(!world)return;
 try{localStorage.setItem(key(scope,world),id);}catch{/* Optional device-local camera preference. */}
}
