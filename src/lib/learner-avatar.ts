// Cosmetic, account-scoped preference with a device cache; never use for access or identity.
export const avatarFaces=["lexo","rabbit","dog","squirrel","cat","camel","goat","butterfly","otter","beaver","wolf","elephant","parrot","raven","octopus","owl"] as const;
export type AvatarFace=typeof avatarFaces[number];
export const avatarColours=["#D9D4F5","#CFE5F3","#D6EBD4","#F9DDCF","#F6D6E6","#F5E9BE","#D4E8E7","#E4E1E9"] as const;
export type AvatarChoice={face:AvatarFace;colour:string};
export const avatarDefault:AvatarChoice={face:"lexo",colour:avatarColours[0]};
export const avatarKey=(user:string)=>"lexorune:avatar:v1:"+user;
export function parseAvatar(value:unknown):AvatarChoice{
 const v=value as Partial<AvatarChoice>|null;
 return {face:avatarFaces.includes(v?.face as AvatarFace)?v!.face!:avatarDefault.face,colour:avatarColours.some(c=>c===v?.colour)?v!.colour!:avatarDefault.colour};
}
// Five columns by three rows in the illustrated portrait atlas.
export const avatarAtlasCells:Record<Exclude<AvatarFace,"lexo">,readonly [number,number]>={
 rabbit:[0,0],dog:[1,0],squirrel:[2,0],cat:[3,0],camel:[4,0],
 goat:[0,1],butterfly:[1,1],otter:[2,1],beaver:[3,1],wolf:[4,1],
 elephant:[0,2],parrot:[1,2],octopus:[2,2],raven:[3,2],owl:[4,2]
};
export function avatarAtlasCell(face:AvatarFace){return face==="lexo"||face==="butterfly"?null:avatarAtlasCells[face];}
export function avatarPath(face:AvatarFace){return face==="lexo"?"/worlds/02-village/lexovila/npc/faces/lexo-profile.webp":face==="butterfly"?"/worlds/02-village/lexovila/npc/faces/butterfly-portrait.webp":"/worlds/02-village/lexovila/npc/faces/portrait-atlas.webp";}
export function readAvatar(user:string){try{return parseAvatar(JSON.parse(localStorage.getItem(avatarKey(user))??"null"));}catch{return avatarDefault;}}
export function saveAvatar(user:string,value:AvatarChoice){try{localStorage.setItem(avatarKey(user),JSON.stringify(parseAvatar(value)));window.dispatchEvent(new Event("lexorune:avatar"));return true;}catch{return false;}}

export const avatarPendingKey=(user:string)=>avatarKey(user)+":pending";
export function avatarPending(user:string){try{return localStorage.getItem(avatarPendingKey(user))==="true";}catch{return false;}}
export function markAvatarPending(user:string,pending:boolean){try{if(pending)localStorage.setItem(avatarPendingKey(user),"true");else localStorage.removeItem(avatarPendingKey(user));return true;}catch{return false;}}
export function hasLocalAvatar(user:string){try{return localStorage.getItem(avatarKey(user))!==null;}catch{return false;}}
export function sameAvatar(a:AvatarChoice,b:AvatarChoice){return a.face===b.face&&a.colour===b.colour;}
