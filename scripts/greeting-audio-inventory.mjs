// Read-only local inventory; no generation, provider calls or credits.
import {fixedGreetingConfig,fixedGreetingDigest} from "../supabase/functions/lexo-fixed-audio/catalogue.ts";
import {readFileSync,existsSync} from "node:fs";
import {greetingManifest} from "../src/lib/worlds/island/greeting-authoring.ts";
import {islandAudioInventory} from "../src/lib/worlds/island/island-audio-inventory.ts";
import {lexoFixedLines,lexoFixedAsset} from "../src/lib/lexo-fixed-audio.ts";
const cast=JSON.parse(readFileSync(new URL("../assets/voices/voice-cast.json",import.meta.url),"utf8"));
const active=["en-GB","en-US","es-ES"];
const lessons=(await islandAudioInventory()).filter(r=>r.lessons.includes("island.greet")).map(r=>({...r,role:r.voiceRole??"course",production:active.includes(r.locale)?"active":"frozen",storageStatus:"not-checked"}));
const videos=greetingManifest().variants.flatMap(v=>v.media.map(m=>({locale:v.language.locale,production:active.includes(v.language.locale)?"active":"frozen",chunk:m.chunkId,sense:m.sense,phrase:m.audio.phrase,...m.video})));
const fixed=await Promise.all(lexoFixedLines().filter(r=>r.id.startsWith("lesson:greet:")).map(async r=>{const path="public"+await lexoFixedAsset(r.locale,r.text);return {...r,role:"lexo",path,localExists:existsSync(path)};}));
const voices=["lexo","man-1","woman-1","woman-2"].flatMap(role=>["en-GB","en-US","es-ES","es-MX"].map(locale=>({role,locale,status:cast.roles[role]?.voices[locale]?.status??"pending",configured:!!cast.roles[role]?.voices[locale]?.id})));
const bytes=rows=>rows.reduce((n,r)=>n+new TextEncoder().encode(r.text).length,0);
const budget=Number(process.env.LEXORUNE_FIXED_AUDIO_MAX_BYTES??"0"),policy=fixedGreetingConfig(Date.now(),false),digest=await fixedGreetingDigest(policy.model,budget);
const summary=[...active,"es-MX"].map(locale=>{const audio=lessons.filter(r=>r.locale===locale),media=videos.filter(r=>r.locale===locale);return {locale,production:active.includes(locale)?"active":"frozen",audioKeys:audio.length,audioBytes:bytes(audio),videoScopes:media.length,candidates:media.filter(m=>m.status==="candidate").length,missing:media.filter(m=>m.status==="missing").length,approved:media.filter(m=>m.status==="approved").length};});
console.log(JSON.stringify(process.argv.includes("--summary")?summary:{summary,videos,approvalPreview:{model:policy.model,budget,digest,configuredOnServer:false},schema:"lexorune-greeting-audio-inventory-v2",generation:"not-authorised-by-inventory",course:lessons,lexo:fixed,voices,bytes:{course:bytes(lessons),lexo:bytes(fixed)}},null,2));
