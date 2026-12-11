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
// Resolve actual available renditions rather than guessing transcode filenames.
export async function resolveVideos(titles,request=fetch){
 const names=[...new Set(titles)].filter(t=>typeof t==="string"&&/^File:.*\.(webm|ogv|mp4)$/i.test(t)).slice(0,20);
 if(!names.length)return [];
 const data=await query({prop:"videoinfo",titles:names.join("|"),redirects:"1",viprop:"url|derivatives|extmetadata",viextmetadatafilter:"LicenseShortName|LicenseUrl|Artist|Credit|Restrictions"},request);
 const safe=url=>{try{const u=new URL(url);return u.protocol==="https:"&&u.hostname==="upload.wikimedia.org"&&!u.username&&!u.password&&!u.search&&!u.hash?u.href:null;}catch{return null;}};
 const plain=v=>typeof v==="string"?v.replace(/<[^>]*>/g,"").slice(0,500):null;
 return (data.pages??[]).flatMap(page=>{const v=page.videoinfo?.[0];if(!v)return [];const urls=(v.derivatives??[]).flatMap(d=>{const url=safe(d.src);return url&&url.endsWith(".webm")&&Number.isFinite(Number(d.height))&&Number(d.height)>0?[{url,height:Number(d.height)}]:[];}).sort((a,b)=>Math.abs(a.height-360)-Math.abs(b.height-360));return [{file:page.title,source:pageUrl(page.title),original:safe(v.url),renditions:urls.slice(0,5),license:plain(v.extmetadata?.LicenseShortName?.value),licenseUrl:plain(v.extmetadata?.LicenseUrl?.value),author:plain(v.extmetadata?.Artist?.value),rightsReview:"pending"}];});
}
export async function research(lang,phrase,request=fetch){
 if(!["en","es"].includes(lang)||!wordForm(phrase)||phrase.length>160)throw Error('Usage: node scripts/find-native-video.mjs en "Good morning"');
 const found=await query({list:"search",srnamespace:"102",srsearch:'"'+wordForm(phrase)+'"',srlimit:"30"},request);
 const suffix=new RegExp("\\."+lang+"\\.(srt|vtt)$","i");
 const titles=[...new Set((found.search??[]).map(x=>x.title).filter(t=>typeof t==="string"&&/^TimedText:.*\.(webm|ogv|mp4)\./i.test(t)&&suffix.test(t)))].slice(0,20);
 if(!titles.length)return [];
 const captions=await query({prop:"revisions",titles:titles.join("|"),rvprop:"content",rvslots:"main"},request),hits=[];
 for(const page of captions.pages??[]){const raw=page.revisions?.[0]?.slots?.main?.content;if(typeof raw!=="string")continue;const file="File:"+page.title.replace(/^TimedText:/,"").replace(suffix,"");for(const cue of findCues(raw,phrase).slice(0,5))hits.push({file,language:lang,phrase,...cue,source:pageUrl(file),timedText:pageUrl(page.title),status:"research-only",approved:false,review:["original spoken language","accent","audio and image","rights and territory"]});}
 // Metadata failure must not discard the useful subtitle matches.
 let media=[];try{media=await resolveVideos(hits.map(h=>h.file),request);}catch(e){return hits.map(h=>({...h,metadataError:e.message}));}
 return hits.map(h=>({...h,media:media.find(v=>v.file.replace(/_/g," ")===h.file.replace(/_/g," "))??null}));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){try{console.log(JSON.stringify(process.argv[2]==="--files"?await resolveVideos(process.argv.slice(3)):await research(process.argv[2],process.argv.slice(3).join(" ")),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}

// Targeted original-caption lookup when the public search index surfaces a known file.
export async function researchTitles(lang,phrase,titles,request=fetch){
 const names=[...new Set(titles)].filter(t=>/^TimedText:.*\.(srt|vtt)$/i.test(t)).slice(0,20);
 const captions=await query({prop:"revisions",titles:names.join("|"),rvprop:"content",rvslots:"main"},request),hits=[];
 for(const page of captions.pages??[]){const raw=page.revisions?.[0]?.slots?.main?.content;if(typeof raw!=="string")continue;const file="File:"+page.title.replace(/^TimedText:/,"").replace(/\.[a-z-]+\.(srt|vtt)$/i,"");for(const cue of findCues(raw,phrase).slice(0,3))hits.push({file,language:lang,phrase,...cue,source:pageUrl(file),timedText:pageUrl(page.title),status:"research-only",approved:false});}
 const media=await resolveVideos(hits.map(h=>h.file),request);return hits.map(h=>({...h,media:media.find(v=>v.file.replace(/_/g," ")===h.file.replace(/_/g," "))??null}));
}
