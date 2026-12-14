export const audioLocales=["en-GB","en-US","es-ES","es-MX"] as const;
export type AudioLocale=typeof audioLocales[number];
export const courseAudioBucket="lexorune-course-audio";
export function canonicalAudioText(text:string){return text.normalize("NFC").trim();}
export async function sha256(value:string){const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");}
export async function courseAudioKey(locale:string,text:string,voiceRole?:string){if(!audioLocales.some(x=>x===locale)||!canonicalAudioText(text)||new TextEncoder().encode(canonicalAudioText(text)).length>2000)throw Error("audio input");return "v1/"+locale+"/"+await sha256(JSON.stringify(voiceRole?[locale,canonicalAudioText(text),voiceRole]:[locale,canonicalAudioText(text)]))+".mp3";}
