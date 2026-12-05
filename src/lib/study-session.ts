export const commands=["look","listen","repeat","choose","read","write"] as const;
export type Command=typeof commands[number];
export type CommandEvidence={command_id:string;form:number;correct:boolean};
export const commandWords:Record<Command,{en:[string,string];es:[string,string];pt:string;gloss:string}>={look:{en:["Look.","Look here."],es:["Mira.","Mira aquí."],pt:"Olhar",gloss:"Look"},listen:{en:["Listen.","Listen to me."],es:["Escucha.","Escúchame."],pt:"Ouvir",gloss:"Listen"},repeat:{en:["Repeat.","Repeat after me."],es:["Repite.","Repite conmigo."],pt:"Repetir",gloss:"Repeat"},choose:{en:["Choose.","Choose one."],es:["Elige.","Elige uno."],pt:"Escolher",gloss:"Choose"},read:{en:["Read.","Read this."],es:["Lee.","Lee esto."],pt:"Ler",gloss:"Read"},write:{en:["Write.","Write this."],es:["Escribe.","Escribe esto."],pt:"Escrever",gloss:"Write"}};
export function knownCommands(rows:CommandEvidence[]):Set<Command>{return new Set(commands.filter(c=>[1,2].every(f=>rows.some(r=>r.command_id===c&&r.form===f&&r.correct===true))));}
export function activityCommands(kind:string,fallback=false):Command[]{return kind==="discover"?["look"]:kind==="repeat"?["listen","repeat"]:kind==="listen"?[fallback?"read":"listen","choose"]:kind==="choose"?["choose"]:kind==="recall"?["write"]:[];}
export function canHideCommandHelp(kind:string,known:Set<Command>,fallback=false){const required=activityCommands(kind,fallback);return required.length>0&&required.every(c=>known.has(c));}
export type DailyPhase={id:string;state:string;order:number};
export type DueApproval={phase_id:string;transfer_at:string;retained_at:string|null};
export function dailyPlan(route:DailyPhase[],approvals:DueApproval[],minutes:5|15|30,now=Date.now()){
 const eligible=new Set(route.filter(p=>p.state==="approved"||p.state==="available").map(p=>p.id));
 const due=approvals.filter(a=>eligible.has(a.phase_id)&&!a.retained_at&&Number.isFinite(Date.parse(a.transfer_at))&&now-Date.parse(a.transfer_at)>=86400000).sort((a,b)=>Date.parse(a.transfer_at)-Date.parse(b.transfer_at));
 const next=[...route].sort((a,b)=>a.order-b.order).find(p=>p.state==="available")??[...route].reverse().find(p=>p.state==="approved");
 return {minutes,review:due[0]?.phase_id??null,learn:minutes===5&&due.length?null:next?.id??null,apply:minutes!==5&&!!next};
}

export type StageRunSummary={mode:string;completed_at:string|null;passed:boolean|null};
export function stageNextAction(runs:StageRunSummary[],approved:boolean,due:boolean):"practice"|"transfer"|"retention"|"review"{
 if(approved)return due?"retention":"review";
 if(runs.some(r=>r.mode==="practice"&&r.completed_at))return "transfer";
 return "practice";
}
export function completionNextAction(mode:string,passed:boolean|null,approved:boolean):"transfer"|"reinforce"|"map"{
 if(mode==="practice")return approved?"map":"transfer";
 return passed?"map":"reinforce";
}
