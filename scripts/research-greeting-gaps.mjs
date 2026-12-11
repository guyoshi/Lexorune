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
