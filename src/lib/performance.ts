// Modo de desempenho: "auto" detecta aparelho fraco/economia de dados; "on" força o modo leve; "off" mantém tudo ligado.
export type PerfMode="auto"|"on"|"off";
const key="lexorune:perf",legacy="lexorune:effects";
const listeners=new Set<()=>void>();
export function perfMode():PerfMode{try{const v=localStorage.getItem(key);if(v==="on"||v==="off"||v==="auto")return v;if(localStorage.getItem(legacy)==="off")return "on";}catch{}return "auto";}
export function autoDetectLite():boolean{try{if(typeof navigator==="undefined")return false;const n=navigator as Navigator&{deviceMemory?:number;connection?:{saveData?:boolean}};if(n.connection?.saveData)return true;if(typeof n.deviceMemory==="number"&&n.deviceMemory<=3)return true;if(typeof n.hardwareConcurrency==="number"&&n.hardwareConcurrency<=3)return true;}catch{}return false;}
export function perfLite():boolean{const m=perfMode();return m==="on"||m==="auto"&&autoDetectLite();}
// Movimento reduzido: preferência do sistema OU modo de desempenho. Use no lugar de matchMedia("(prefers-reduced-motion: reduce)").
export function reducedMotion():boolean{try{return typeof window!=="undefined"&&(window.matchMedia("(prefers-reduced-motion: reduce)").matches||perfLite());}catch{return false;}}
export function applyPerf(){if(typeof document!=="undefined")document.documentElement.dataset.perf=perfLite()?"lite":"full";}
export function setPerfMode(mode:PerfMode){try{localStorage.setItem(key,mode);}catch{}applyPerf();listeners.forEach(f=>f());}
export function onPerfChange(f:()=>void){listeners.add(f);return()=>{listeners.delete(f);};}
