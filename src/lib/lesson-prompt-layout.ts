// The first contiguous instructional text belongs to Lexo; exercise content stays full-width.
export function partitionLessonPrompt<T>(nodes:readonly T[],isInstruction:(node:T)=>boolean){
 const start=nodes.findIndex(isInstruction);
 if(start<0)return {instruction:[] as T[],body:[...nodes]};
 let end=start+1;
 while(end<nodes.length&&isInstruction(nodes[end]))end++;
 return {instruction:nodes.slice(start,end),body:[...nodes.slice(0,start),...nodes.slice(end)]};
}
