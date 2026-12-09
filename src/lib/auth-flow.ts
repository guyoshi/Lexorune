// Only an authenticated recovery event can enter the password-update flow.
// Never persist email, credentials or tokens in this marker.
export const recoveryMarker="lexorune:password-recovery-user";
export function validNewPassword(password:string,confirmation:string){
 return password.length>=12&&password===confirmation;
}
export function recoverForUser(marker:string|null,userId:string|undefined){
 return Boolean(userId&&marker===userId);
}

// A non-secret marker only signals that this browser previously had a session.
// It never grants access, stores tokens, or replaces SDK-managed auth.
export const sessionHintKey="lexorune:auth-session-seen";
export const pendingTargetKey="lexorune:auth-first-target";
export function startupDisposition(input:{hasSession:boolean;error?:{name?:string;code?:string;status?:number}|null;previousSession:boolean;online:boolean}):"session"|"welcome"|"retry"{
 if(input.hasSession)return "session";
 const e=input.error;
 if(e&&["refresh_token_not_found","refresh_token_already_used","session_not_found","session_expired","user_not_found","bad_jwt"].includes(e.code??""))return "welcome";
 if(e||!input.online||input.previousSession)return "retry";
 return "welcome";
}
export function readSessionHint(){try{return localStorage.getItem(sessionHintKey)==="1";}catch{return false;}}
export function setSessionHint(seen:boolean){try{if(seen)localStorage.setItem(sessionHintKey,"1");else localStorage.removeItem(sessionHintKey);}catch{/* Browser storage may be disabled. */}}
export function readPendingTarget(){try{return sessionStorage.getItem(pendingTargetKey)??"";}catch{return "";}}
export function writePendingTarget(target:string){try{if(target)sessionStorage.setItem(pendingTargetKey,target);else sessionStorage.removeItem(pendingTargetKey);}catch{/* Non-sensitive draft only. */}}
