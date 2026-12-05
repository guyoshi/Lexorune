const variants = {
 "en-GB": {flag:"🇬🇧",name:"English",region:"Reino Unido"},
 "en-US": {flag:"🇺🇸",name:"English",region:"Estados Unidos"},
 "es-ES": {flag:"🇪🇸",name:"Español",region:"Espanha"},
 "es-MX": {flag:"🇲🇽",name:"Español",region:"México"}
} as const;
export function targetDisplay(code:string){
 return Object.prototype.hasOwnProperty.call(variants,code)?variants[code as keyof typeof variants]:{flag:"",name:code,region:""};
}
