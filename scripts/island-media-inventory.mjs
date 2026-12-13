import {islandAudioInventory,islandNativeQueue} from "../src/lib/worlds/island/island-media-inventory.ts";
import {lexoFixedLines,lexoFixedAsset} from "../src/lib/lexo-fixed-audio.ts";
import {existsSync,readFileSync} from "node:fs";
const cast=JSON.parse(readFileSync(new URL("../assets/voices/voice-cast.json",import.meta.url),"utf8"));
const audio=await islandAudioInventory(),video=islandNativeQueue(),lexo=await Promise.all(lexoFixedLines().map(async row=>({...row,localExists:existsSync("public"+await lexoFixedAsset(row.locale,row.text))})));
const bytes=rows=>rows.reduce((n,r)=>n+new TextEncoder().encode(r.text).length,0);
const summary={courseFiles:audio.length,courseBytes:bytes(audio),nativeScopes:video.length,nativeCandidates:video.filter(x=>x.status==="candidate").length,nativeApproved:video.filter(x=>x.status==="approved").length,fixedLexoFiles:lexo.length,fixedLexoBytes:bytes(lexo),fixedLexoLocal:lexo.filter(x=>x.localExists).length};
console.log(JSON.stringify(process.argv.includes("--summary")?summary:{schema:"lexorune-island-media-inventory-v1",generation:"not-authorised",summary,audio:audio.map(r=>({...r,storageStatus:"not-checked"})),lexo,video,voiceCast:cast},null,2));
