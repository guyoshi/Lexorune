import {supabase} from "./supabase";
import {avatarPending,markAvatarPending,hasLocalAvatar,readAvatar,saveAvatar,sameAvatar,parseAvatar} from "./learner-avatar";
import type {AvatarChoice} from "./learner-avatar";
const chains=new Map<string,Promise<boolean>>(),lastRead=new Map<string,number>();
function serial(user:string,fn:()=>Promise<boolean>){const previous=chains.get(user)??Promise.resolve(true);const next=previous.catch(()=>false).then(fn).catch(()=>false);chains.set(user,next);void next.finally(()=>{if(chains.get(user)===next)chains.delete(user);});return next;}
async function write(user:string,choice:AvatarChoice,emptyOnly=false){
 if(!supabase)return false;const query=supabase.from("profiles").update({avatar_face:choice.face,avatar_colour:choice.colour}).eq("user_id",user);
 const r=await (emptyOnly?query.is("avatar_face",null):query).select("avatar_face,avatar_colour").maybeSingle();
 return !r.error&&r.data!==null&&sameAvatar(choice,parseAvatar({face:r.data.avatar_face,colour:r.data.avatar_colour}));
}
// Only explicit choices are written over an existing remote preference. A
// stale device never automatically overwrites a newer remote choice.
export function syncAvatar(user:string,force=false){return serial(user,async()=>{
 if(!supabase||avatarPending(user))return false;
 if(!force&&Date.now()-(lastRead.get(user)??0)<30000)return true;
 const r=await supabase.from("profiles").select("avatar_face,avatar_colour").eq("user_id",user).maybeSingle();
 if(r.error||!r.data)return false;
 if(avatarPending(user))return false;
 if(r.data.avatar_face&&r.data.avatar_colour){saveAvatar(user,parseAvatar({face:r.data.avatar_face,colour:r.data.avatar_colour}));}
 else if(hasLocalAvatar(user)){
  // Bootstrap from a legacy local choice only when the server is still empty.
  if(!await write(user,readAvatar(user),true)){const fresh=await supabase.from("profiles").select("avatar_face,avatar_colour").eq("user_id",user).maybeSingle();if(fresh.error||!fresh.data?.avatar_face||!fresh.data.avatar_colour)return false;if(!avatarPending(user))saveAvatar(user,parseAvatar({face:fresh.data.avatar_face,colour:fresh.data.avatar_colour}));}
 }
 lastRead.set(user,Date.now());return true;
});}
export function pushAvatar(user:string,choice:AvatarChoice){
 const value=parseAvatar(choice);if(!markAvatarPending(user,true)||!saveAvatar(user,value))return Promise.resolve(false);
 return serial(user,async()=>{
  if(!await write(user,value))return false;
  if(sameAvatar(readAvatar(user),value)){markAvatarPending(user,false);lastRead.set(user,Date.now());window.dispatchEvent(new Event("lexorune:avatar"));}
  return true;
 });
}
