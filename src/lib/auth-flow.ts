// Only an authenticated recovery event can enter the password-update flow.
// Never persist email, credentials or tokens in this marker.
export const recoveryMarker="lexorune:password-recovery-user";
export function validNewPassword(password:string,confirmation:string){
 return password.length>=12&&password===confirmation;
}
export function recoverForUser(marker:string|null,userId:string|undefined){
 return Boolean(userId&&marker===userId);
}
