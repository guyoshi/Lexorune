// Production gate remains deliberately closed until independent guardian evidence and persistence are authorized.
export const sanctuaryId="sanctuary";
export const sanctuaryLearnerEnabled=false;
export function sanctuaryAccess(input:{ownerStudio:boolean;mode:"studio-preview"|"learner";verifiedFirstRescue:boolean}):"preview"|"locked"|"available"{
 if(input.mode==="studio-preview")return input.ownerStudio?"preview":"locked";
 return sanctuaryLearnerEnabled&&input.verifiedFirstRescue?"available":"locked";
}
export const sanctuaryNames={pt:"Lexovila",en:"Lexoville",es:"Lexovilla"} as const;
export function sanctuaryName(locale:string){return locale.startsWith("es")?sanctuaryNames.es:locale.startsWith("en")?sanctuaryNames.en:sanctuaryNames.pt;}
// Audio asset slots are internal, absent tracks must not be fetched; no credits or purchases.
export type SanctuaryLayer={id:"base"|"harmony"|"rhythm"|"full";minimum:number;url:string;reviewed:boolean};
export const sanctuaryLayers:readonly SanctuaryLayer[]=[];
export function eligibleSanctuaryLayers(count:number,layers:readonly SanctuaryLayer[]=sanctuaryLayers){
 if(!Number.isInteger(count)||count<1||count>15)return [];
 const approved=layers.filter(l=>l.reviewed&&/^\/audio\/music\/lexovila\/[a-z0-9-]+\.(?:mp3|webm|ogg)$/.test(l.url)&&l.minimum<=count);
 return approved.some(l=>l.id==="base"&&l.minimum===1)?approved:[];
}
