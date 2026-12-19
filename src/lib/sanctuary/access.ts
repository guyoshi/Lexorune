// Learner entry requires a real server-owned first rescue; no Studio or legacy approval can grant it.
export const sanctuaryId="sanctuary";
export const sanctuaryLearnerEnabled=true;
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

// Trilha por faixa de moradores resgatados: cada arquivo é uma mixagem completa (-14 LUFS), então toca UMA por vez (troca com crossfade), nunca empilhada.
export type SanctuaryTrack={id:"base"|"harmony"|"rhythm"|"full";minimum:number;url:string};
export const sanctuaryTracks:readonly SanctuaryTrack[]=[
 {id:"base",minimum:1,url:"/audio/music/Lexoville%20(Layer%201%20-%20Base).m4a"},
 {id:"harmony",minimum:4,url:"/audio/music/Lexoville%20(Layer%202%20-%20Harmony).m4a"},
 {id:"rhythm",minimum:7,url:"/audio/music/Lexoville%20(Layer%203%20-%20Rhythm).m4a"},
 {id:"full",minimum:12,url:"/audio/music/Lexoville%20(Full%20-%20Seamless%20Loop).m4a"}
];
export function sanctuaryTrack(count:number,tracks:readonly SanctuaryTrack[]=sanctuaryTracks){
 if(!Number.isInteger(count)||count<1)return null;
 return [...tracks].reverse().find(t=>t.minimum<=count)??null;
}

export function hasVerifiedFirstRescue(rows:unknown,locale:string){return Array.isArray(rows)&&rows.some(r=>r&&typeof r==="object"&&r.world_id==="island"&&r.resident_id==="rabbit"&&r.target_locale===locale&&r.next_world_id==="village"&&typeof r.rescued_at==="string"&&Number.isFinite(Date.parse(r.rescued_at)));}
