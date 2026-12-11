// Offline authoring manifest. No generation or spending.
import {lexoFixedLines,lexoFixedAsset} from "../src/lib/lexo-fixed-audio.ts";
import {lexoFishVoice} from "../supabase/functions/native-ai-pilot/lexo-voice-cast.ts";
const rows=await Promise.all(lexoFixedLines().map(async r=>({...r,reference_id:lexoFishVoice(r.locale),path:"public"+await lexoFixedAsset(r.locale,r.text),bytes:new TextEncoder().encode(r.text).length})));
const unique=[...new Map(rows.map(r=>[r.path,r])).values()];console.log(JSON.stringify({role:"lexo",count:unique.length,bytes:unique.reduce((n,r)=>n+r.bytes,0),rows:unique},null,2));
