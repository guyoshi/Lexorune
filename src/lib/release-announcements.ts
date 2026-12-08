export type ReleaseCopy={title:string;body:string;highlights:string[];button:string};
export type Announcement={version:string;enabled:boolean;image?:string;pt:ReleaseCopy;en:ReleaseCopy};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const text=(x:unknown,max:number):x is string=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
export function parseAnnouncement(x:unknown):Announcement|null{
 if(!obj(x)||typeof x.version!=="string"||!/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(x.version)||typeof x.enabled!=="boolean")return null;
 if(x.image!==undefined&&(typeof x.image!=="string"||!/^\/(mascot|worlds)\/[a-zA-Z0-9/_-]+\.(webp|png|jpg|svg)$/.test(x.image)||x.image.includes("..")))return null;
 const copy=(v:unknown):v is ReleaseCopy=>obj(v)&&text(v.title,100)&&text(v.body,500)&&text(v.button,40)&&Array.isArray(v.highlights)&&v.highlights.length<=5&&v.highlights.every(h=>text(h,150));
 if(!copy(x.pt)||!copy(x.en))return null;
 return {version:x.version,enabled:x.enabled,pt:x.pt,en:x.en,...(typeof x.image==="string"?{image:x.image}:{})};
}
export function announcementForVersion(rows:readonly unknown[],version:string){const matching=rows.map(parseAnnouncement).filter((x):x is Announcement=>!!x&&x.version===version);return matching.length===1&&matching[0].enabled?matching[0]:null;}
export function announcementTemplate(version:string):Announcement{return {version,enabled:true,image:"/mascot/lexo.webp",pt:{title:"Uma nova aventura te espera!",body:"Conheça as novidades desta versão do Lexorune.",highlights:["Descreva apenas novidades realmente publicadas."],button:"Continuar aventura"},en:{title:"A new adventure awaits!",body:"Discover what is new in this version of Lexorune.",highlights:["Describe only features that have actually been published."],button:"Continue adventure"}};}
