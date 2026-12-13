import {lexoFixedLines,lexoVoiceIds} from "../../../src/lib/lexo-fixed-audio.ts";
// Exact, closed support-language lines. Changing text or voice changes approval digest.
export const fixedGreetingLines=[
  {
    "id": "lesson:greet:intro",
    "locale": "pt-BR",
    "text": "Vamos conhecer alguém! Primeiro, observe e ouça; depois, experimente falar."
  },
  {
    "id": "lesson:greet:intro",
    "locale": "en-GB",
    "text": "Let's meet someone! First, look and listen; then try speaking."
  },
  {
    "id": "lesson:greet:apply",
    "locale": "pt-BR",
    "text": "Agora vamos usar essas expressões numa conversa."
  },
  {
    "id": "lesson:greet:apply",
    "locale": "en-GB",
    "text": "Now let's use these phrases in a conversation."
  },
  {
    "id": "lesson:greet:practiceDone",
    "locale": "pt-BR",
    "text": "Boa! Você praticou cumprimentos e despedidas. Vamos experimentar sem modelo."
  },
  {
    "id": "lesson:greet:practiceDone",
    "locale": "en-GB",
    "text": "Nice! You've practised greetings and farewells. Let's try without a model."
  },
  {
    "id": "lesson:greet:verified",
    "locale": "pt-BR",
    "text": "Você já consegue cumprimentar e se despedir sozinho!"
  },
  {
    "id": "lesson:greet:verified",
    "locale": "en-GB",
    "text": "You can now greet people and say goodbye on your own!"
  }
] as const;
export const fixedGreetingVoices={
  "pt-BR": "e6dde40a5640497ca2b21d684293f8db",
  "en-GB": "06e9789cf3a04abab8a140dbfcf3de02"
} as const;
export async function hash(value:string){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,"0")).join("");}
export async function fixedGreetingKey(locale:string,text:string){return "v1/"+locale+"/"+await hash(JSON.stringify(["lexo",locale,text.normalize("NFC").trim()]))+".mp3";}
export function fixedGreetingConfig(now:number,paidConfirmed:boolean){
 const model=now<Date.UTC(2027,0,1)?"s3-pro-free":"s3-pro";
 return {model,permitted:model==="s3-pro-free"||paidConfirmed,pricePerMillion:model==="s3-pro-free"?0:15};
}
export const fixedAudioLines=lexoFixedLines();
export const fixedAudioVoices=lexoVoiceIds;
export async function fixedGreetingDigest(model:string,maxBytes:number){return hash(JSON.stringify([fixedAudioLines,fixedAudioVoices,model,maxBytes]));}
