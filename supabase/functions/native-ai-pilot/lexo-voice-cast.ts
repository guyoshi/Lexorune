// Creator-selected Lexo voice casting, 2026-12-11. Public model IDs, never credentials.
// This is separate from Rune the narrator and the course voice catalogue.
export const lexoVoiceIds={
 "pt-BR": "e6dde40a5640497ca2b21d684293f8db",
 "es-ES": "e1188eaee4034d50b290fe5f97bf7afd",
 "en-GB": "06e9789cf3a04abab8a140dbfcf3de02",
 "en-US": "e57e63ffbd0e4be389df0acdae152a10"
} as const;
export type LexoVoiceLocale=keyof typeof lexoVoiceIds;
export function lexoFishVoice(locale:unknown):string|null{return typeof locale==="string"&&Object.hasOwn(lexoVoiceIds,locale)?lexoVoiceIds[locale as LexoVoiceLocale]:null;}
export function lexoVoicePage(locale:unknown){const id=lexoFishVoice(locale);return id?"https://fish.audio/app/m/"+id+"/":null;}
