// Read-only local inventory; no generation, provider calls or credits.
import {fixedGreetingConfig,fixedGreetingDigest} from "../supabase/functions/lexo-fixed-audio/catalogue.ts";
import {readFileSync,existsSync} from "node:fs";
import {greetingMediaQueue} from "../src/lib/native-media-research.ts";
import {courseAudioKey} from "../src/lib/audio-key.ts";
import {lexoFixedLines,lexoFixedAsset} from "../src/lib/lexo-fixed-audio.ts";
const cast=JSON.parse(readFileSync(new URL("../assets/voices/voice-cast.json",import.meta.url),"utf8"));
const lessons=await Promise.all(greetingMediaQueue().map(async r=>({locale:r.variant,text:r.phrase,role:"course",key:await courseAudioKey(r.variant,r.phrase),storageStatus:"not-checked"})));
const fixed=await Promise.all(lexoFixedLines().filter(r=>r.id.startsWith("lesson:greet:")).map(async r=>{const path="public"+await lexoFixedAsset(r.locale,r.text);return {...r,role:"lexo",path,localExists:existsSync(path)};}));
const voices=["lexo","man-1","woman-1","woman-2"].flatMap(role=>["en-GB","en-US","es-ES","es-MX"].map(locale=>({role,locale,status:cast.roles[role]?.voices[locale]?.status??"pending",configured:!!cast.roles[role]?.voices[locale]?.id})));
const bytes=rows=>rows.reduce((n,r)=>n+new TextEncoder().encode(r.text).length,0);
const budget=Number(process.env.LEXORUNE_FIXED_AUDIO_MAX_BYTES??"0"),policy=fixedGreetingConfig(Date.now(),false),digest=await fixedGreetingDigest(policy.model,budget);
console.log(JSON.stringify({approvalPreview:{model:policy.model,budget,digest,configuredOnServer:false},schema:"lexorune-greeting-audio-inventory-v1",generation:"not-authorised-by-inventory",course:lessons,lexo:fixed,voices,bytes:{course:bytes(lessons),lexo:bytes(fixed)}},null,2));
