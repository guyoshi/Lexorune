// Monotonic, active-only duration. Hidden/idle/large timer gaps do not count.
export function createActiveClock(now=0){let previous=now,lastAction=now,total=0;
 function sample(t:number,eligible:boolean){const gap=t-previous;previous=t;if(!eligible||!Number.isFinite(gap)||gap<0||gap>2000)return total;const allowed=Math.max(0,Math.min(gap,lastAction+45000-(t-gap)));total+=allowed;return total;}
 return {sample,interact(t:number,eligible:boolean){sample(t,eligible);lastAction=t;},reset(t:number){previous=t;lastAction=t;total=0;},value(){return Math.round(total);}};
}
