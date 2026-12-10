// The same thresholds apply to touch and mouse; no velocity-only accidental turns.
export type TurnDirection=-1|1;
export const clampTurn=(n:number)=>Math.max(0,Math.min(1,n));
export function turnDirection(dx:number,dy:number):TurnDirection|0{
 return Math.abs(dx)>=12&&Math.abs(dx)>Math.abs(dy)*1.5?(dx<0?1:-1):0;
}
export function turnProgress(dx:number,width:number,direction:TurnDirection){return clampTurn(-dx*direction/Math.max(1,width));}
export function shouldCompleteTurn(progress:number,width:number){return progress*Math.max(1,width)>=Math.min(100,Math.max(48,width*.25));}
export function adjacentPage(page:number,count:number,direction:TurnDirection){const next=page+direction;return next>=0&&next<count?next:null;}
export function foldGeometry(progress:number,direction:TurnDirection){
 const p=clampTurn(progress),arc=Math.sin(Math.PI*p),edge=(direction===1?1-p:p)*100;
 return {edge,top:Math.max(0,Math.min(100,edge-arc*3*direction)),bottom:Math.max(0,Math.min(100,edge+arc*3*direction)),width:arc*13,opacity:arc};
}
