// Editorial-only phrase lookup in Commons captions. No paid APIs, video downloads,
// or automatic promotion. Captions may be translations or delayed: review each hit.
import {fileURLToPath} from "node:url";
const api="https://commons.wikimedia.org/w/api.php";
const wordForm=s=>s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim();
const matches=(phrase,text)=>(" "+wordForm(text)+" ").includes(" "+wordForm(phrase)+" ");
const seconds=s=>s.replace(",",".").split(":").reduce((n,x)=>n*60+Number(x),0);
export function findCues(raw,phrase){
 if(!wordForm(phrase))return [];
 const lines=raw.replace(/^\uFEFF/,"").replace(/\r/g,"").split("\n"),result=[];
 const time=/^\s*((?:\d{1,3}:)?\d{2}:\d{2}[,.]\d{3})\s*-->\s*((?:\d{1,3}:)?\d{2}:\d{2}[,.]\d{3})/;
 for(let i=0;i<lines.length;i++){const m=lines[i].match(time);if(!m)continue;const text=[];while(i+1<lines.length&&lines[i+1].trim()&&!time.test(lines[i+1]))text.push(lines[++i].replace(/<[^>]*>/g,""));const transcript=text.join(" ").trim(),start=seconds(m[1]),end=seconds(m[2]);if(end>start&&end-start<=12&&matches(phrase,transcript))result.push({start,end,transcript});}
 return result;
}
const pageUrl=title=>"https://commons.wikimedia.org/wiki/"+encodeURIComponent(title.replace(/ /g,"_")).replace("%3A",":");
async function query(params,request){
 const res=await request(api+"?"+new URLSearchParams({action:"query",format:"json",formatversion:"2",...params}),{headers:{"User-Agent":"LexoruneEditorialResearch/1.0 (https://github.com/guyoshi/Lexorune)"},signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw Error("Commons HTTP "+res.status);const data=await res.json();if(data.error)throw Error("Commons: "+data.error.code);return data.query??{};
}
export async function research(lang,phrase,request=fetch){
 if(!["en","es"].includes(lang)||!wordForm(phrase)||phrase.length>160)throw Error('Usage: node scripts/find-native-video.mjs en "Good morning"');
 const found=await query({list:"search",srnamespace:"102",srsearch:'"'+wordForm(phrase)+'"',srlimit:"30"},request);
 const suffix=new RegExp("\\."+lang+"\\.(srt|vtt)$","i");
 const titles=[...new Set((found.search??[]).map(x=>x.title).filter(t=>typeof t==="string"&&/^TimedText:.*\.(webm|ogv|mp4)\./i.test(t)&&suffix.test(t)))].slice(0,20);
 if(!titles.length)return [];
 const captions=await query({prop:"revisions",titles:titles.join("|"),rvprop:"content",rvslots:"main"},request),hits=[];
 for(const page of captions.pages??[]){const raw=page.revisions?.[0]?.slots?.main?.content;if(typeof raw!=="string")continue;const file="File:"+page.title.replace(/^TimedText:/,"").replace(suffix,"");for(const cue of findCues(raw,phrase).slice(0,5))hits.push({language:lang,phrase,...cue,source:pageUrl(file),timedText:pageUrl(page.title),status:"research-only",approved:false,review:["original spoken language","accent","audio and image","rights and territory"]});}
 return hits;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){try{console.log(JSON.stringify(await research(process.argv[2],process.argv.slice(3).join(" ")),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
