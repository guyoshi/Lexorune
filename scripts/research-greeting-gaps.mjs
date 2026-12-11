import {research,researchTitles} from "./find-native-video.mjs";
const jobs=[
 ["en","Good evening",["TimedText:'Principle and Pragmatism in Developing Private Law'- 2019 Cambridge Freshfields Lecture.webm.en-gb.srt"]],
 ["en","Good night",["TimedText:Love Affair (1939) by Leo McCarey.webm.en.srt"]],
 ["en","Goodbye",["TimedText:Love Affair (1939) by Leo McCarey.webm.en.srt"]],
 ["en","Have a good day",["TimedText:Josh Earnest Calling Kansas City.webm.en.srt"]],
 ["es","Buenos días",["TimedText:Raising the voices of indigenous communities from Latin America through Wikimedia Projects.webm.es.srt"]],
 ["es","Buenas tardes",["TimedText:Raising the voices of indigenous communities from Latin America through Wikimedia Projects.webm.es.srt"]],
 ["es","Buenas noches",[]],["es","Adiós",[]],["es","Que tengas un buen día",[]]];
for(const [lang,phrase,titles] of jobs){try{let hits=titles.length?await researchTitles(lang,phrase,titles):[];if(!hits.length)hits=await research(lang,phrase);console.log("GAP "+JSON.stringify({lang,phrase,hits:hits.slice(0,5).map(h=>({...h,media:h.media?{...h.media,renditions:h.media.renditions.slice(0,2)}:null}))}));}catch(e){console.log("GAP "+JSON.stringify({lang,phrase,error:e.message}));}}

// Public CC BY educational pages; extract actual declared video URLs, not guesses.
for(const id of ["fao8ovlwo5j6ep8e","lhggsjuuuv44c14d"]){try{const url="https://mediateca.educa.madrid.org/video/"+id,res=await fetch(url,{headers:{"User-Agent":"Mozilla/5.0 Lexorune editorial review"},signal:AbortSignal.timeout(20000)}),html=await res.text();const snippets=html.split("\n").filter(l=>/\.mp4|\.m3u8|\.webm|creativecommons.org\/licenses|<video|source src|og:video|download/i.test(l)).map(l=>l.trim().slice(0,1800)).slice(0,45);console.log("MADRID "+JSON.stringify({id,status:res.status,url:res.url,snippets}));}catch(e){console.log("MADRID "+JSON.stringify({id,error:e.message}));}}

for(const id of ["fao8ovlwo5j6ep8e","lhggsjuuuv44c14d"]){for(const suffix of ["/fs",""]){try{const url="https://mediateca.educa.madrid.org/video/"+id+suffix,res=await fetch(url,{headers:{"User-Agent":"Mozilla/5.0 Lexorune editorial review"},signal:AbortSignal.timeout(15000)}),html=await res.text();const snippets=html.split("\n").filter(l=>/streaming\.php|player|video_url|videoUrl|data-src|\.mp4|\.m3u8|\.webm|<script.*src/i.test(l)).map(l=>l.trim().slice(0,2000)).slice(0,65);console.log("PLAYER "+JSON.stringify({id,suffix,status:res.status,snippets}));}catch(e){console.log("PLAYER "+JSON.stringify({id,suffix,error:e.message}));}}try{const u="https://mediateca.educa.madrid.org/streaming.php?id="+id+"&subtitles=captions&ext=.srt",r=await fetch(u,{signal:AbortSignal.timeout(10000)});console.log("CAPTIONS "+JSON.stringify({id,status:r.status,tail:(await r.text()).slice(-1800)}));}catch(e){console.log("CAPTIONS "+JSON.stringify({id,error:e.message}));}}
