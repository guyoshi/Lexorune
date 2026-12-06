import {supabase} from "./supabase";
export type DriveStatus={configured:boolean;authorised:boolean;verified:boolean;verifiedAt:string|null};
export type DriveDocument={url:string|null;result?:string|null};
export async function driveCall<T>(body:Record<string,unknown>):Promise<T>{if(!supabase)throw Error("offline");const r=await supabase.functions.invoke("drive-exchange",{body});if(r.error)throw Error("drive");if(!r.data||typeof r.data!=="object"||r.data.error)throw Error("drive");return r.data as T;}
export function safeGoogleUrl(value:string,kind:"auth"|"doc"){try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&(kind==="auth"?u.hostname==="accounts.google.com"&&u.pathname==="/o/oauth2/v2/auth":u.hostname==="docs.google.com"&&/^\/document\/d\/[A-Za-z0-9_-]+\/edit$/.test(u.pathname));}catch{return false;}}
