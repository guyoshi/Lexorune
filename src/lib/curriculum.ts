// Stable public types and graph validator; curriculum data is authored separately.
export type GraphNode={id:string;prerequisites:readonly string[]};
export function validateGraph(nodes:readonly GraphNode[]):string[]{
 const errors:string[]=[];const map=new Map<string,GraphNode>();
 for(const n of nodes){if(!n.id||map.has(n.id))errors.push("duplicate or empty ID: "+n.id);map.set(n.id,n);}
 const visiting=new Set<string>(),done=new Set<string>();
 function visit(id:string){if(done.has(id))return;if(visiting.has(id)){errors.push("cycle: "+id);return;}const n=map.get(id);if(!n){errors.push("missing prerequisite: "+id);return;}visiting.add(id);for(const pre of n.prerequisites)visit(pre);visiting.delete(id);done.add(id);}
 for(const n of nodes)visit(n.id);
 return errors;
}
export function nextRecommended<T extends GraphNode>(nodes:readonly T[],completed:ReadonlySet<string>):T|undefined{return nodes.find(n=>!completed.has(n.id)&&n.prerequisites.every(p=>completed.has(p)));}
