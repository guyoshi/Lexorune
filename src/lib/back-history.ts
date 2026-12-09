// Opaque same-document navigation markers; no account or learning data in history.
export type BackMark={id:string;depth:number};
export const backMarker="lexoruneBackV1";
type Layer={depth:number;priority:number;back:()=>boolean};
export type HistoryPort={state:()=>unknown;replace:(mark:BackMark)=>void;push:(mark:BackMark)=>void;go:(delta:number)=>void;schedule:(fn:()=>void)=>void};
export function readBackMark(state:unknown):BackMark|null{
 if(!state||typeof state!=="object")return null;
 const x=(state as Record<string,unknown>)[backMarker] as Partial<BackMark>|undefined;
 return x&&typeof x.id==="string"&&x.id.length>0&&Number.isInteger(x.depth)&&Number(x.depth)>=0&&Number(x.depth)<=200?{id:x.id,depth:Number(x.depth)}:null;
}
export function screenPath<T extends string>(path:readonly T[],next:T,root:T,transient:readonly T[]=[]):T[]{
 if(next===root)return [root];
 if(transient.includes(next))return [next]; // never re-open completed consent or intro
 if(path[0]!==root)return [root,next];
 const index=path.lastIndexOf(next);
 return index>=0?path.slice(0,index+1):[...path,next];
}
// Desired depth = actual screen path + open local layers. Closing via an
// in-app button collapses the same entries rather than adding ghost screens.
// Back in a protected activity restores the entry (forward), opens the existing
// exit confirmation and never submits or cancels an answer.
export class BackHistory{
 private id="";
 private depth=0;
 private pending:number|null=null;
 private scheduled=false;
 private attached=false;
 private layers=new Map<symbol,Layer>();
 private port:HistoryPort;
 private screenDepth:()=>number;
 private screenBack:()=>boolean;
 constructor(port:HistoryPort,screenDepth:()=>number,screenBack:()=>boolean){this.port=port;this.screenDepth=screenDepth;this.screenBack=screenBack;}
 attach(id:string){
  if(this.attached)return;
  this.attached=true;this.pending=null;
  const stored=readBackMark(this.port.state()),old=stored?.id===id?stored:null;
  this.id=old?.id??id;this.depth=old?.depth??0;
  if(!old)this.port.replace({id:this.id,depth:0});
  this.request();
 }
 detach(){this.attached=false;this.pending=null;}
 register(id:symbol,depth:number,priority:number,back:()=>boolean){
  if(depth>0)this.layers.set(id,{depth:Math.min(20,depth),priority,back});
  this.request();
  return ()=>{this.layers.delete(id);this.request();};
 }
 desired(){return Math.min(200,Math.max(0,this.screenDepth())+[...this.layers.values()].reduce((n,x)=>n+x.depth,0));}
 request(){
  if(!this.attached||this.scheduled)return;
  this.scheduled=true;this.port.schedule(()=>{this.scheduled=false;this.sync();});
 }
 private travel(target:number){
  if(target===this.depth)return;
  this.pending=target;this.port.go(target-this.depth);
 }
 private sync(){
  if(!this.attached||this.pending!==null)return;
  const mark=readBackMark(this.port.state());if(mark?.id!==this.id)return;
  this.depth=mark.depth;const want=this.desired();
  if(want<this.depth){this.travel(want);return;}
  while(this.depth<want){this.port.push({id:this.id,depth:this.depth+1});this.depth++;}
 }
 // Native dialog cancel can happen before a browser history traversal.
 // Run the same highest-priority local action without consuming a screen.
 localBack(){
  const top=[...this.layers.values()].sort((a,b)=>a.priority-b.priority).at(-1);
  if(!top)return false;
  top.back();this.request();return true;
 }
 pop(state:unknown){
  if(!this.attached)return;
  const mark=readBackMark(state);
  // A foreign document/history entry is never captured or recreated.
  if(!mark||mark.id!==this.id){this.pending=null;return;}
  const previous=this.depth;this.depth=mark.depth;
  if(this.pending!==null){this.pending=null;this.request();return;}
  if(mark.depth>=previous){this.request();return;} // forward must not replay old lessons/consent
  const top=[...this.layers.values()].sort((a,b)=>a.priority-b.priority).at(-1);
  const consumed=top?top.back():this.screenBack();
  if(!consumed){this.travel(previous);return;}
  // Local state changes commit via React; registration cleanup also requests a sync.
  this.request();
 }
}
