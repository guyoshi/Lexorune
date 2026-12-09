import type {RoutePhase} from "./locale-route.ts";
export const worldRoute=(route:readonly RoutePhase[],world:"island"|"village")=>route.filter(p=>p.id.startsWith(world+"."));
export function villageUnlocked(route:readonly RoutePhase[]){const island=worldRoute(route,"island"),village=worldRoute(route,"village");return island.length===12&&island.some(p=>p.id==="island.boss"&&p.state==="approved")&&island.every(p=>p.state==="approved")&&village.length>0&&village.every(p=>p.state!=="preparing");}
export function activeWorld(route:readonly RoutePhase[],focus?:string):"island"|"village"{if(!villageUnlocked(route))return "island";if(focus?.startsWith("island.")&&focus!=="island.boss")return "island";return "village";}
