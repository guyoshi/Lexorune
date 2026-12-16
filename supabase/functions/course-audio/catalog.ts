import {gameAudioRows} from "../../../src/lib/collections/game-audio.ts";
import {expressionAudioRows} from "../../../src/lib/expression-audio-inventory.ts";
import {villageAudioInventory} from "../../../src/lib/worlds/village/audio-inventory.ts";
import {forestAudioInventory} from "../../../src/lib/worlds/forest/audio-inventory.ts";
import {islandAudioInventory} from "../../../src/lib/worlds/island/island-audio-inventory.ts";
import {guardianMediaPhrases} from "../_shared/guardian-media.ts";
import {collectionCatalogue} from "../../../src/lib/collections/catalogue.ts";
import {narrationRows} from "../../../src/lib/collections/model.ts";
import {earlyPhases,studyActivities,studyCommand,target,readingText,readingQuestion} from "../../../src/lib/early-island.ts";
import {commandWords} from "../../../src/lib/study-session.ts";
import {audioLocales,canonicalAudioText,courseAudioKey,sha256} from "../../../src/lib/audio-key.ts";
export async function catalogue(){
 const rows: {locale:string;text:string;key:string;bytes:number;bookIds?:string[];course?:boolean;islandLessons?:string[];islandUses?:string[];villageLessons?:string[];villageUses?:string[];forestLessons?:string[];forestUses?:string[];dialogueSpeaker?:0|1;voiceRole?:string;expressionUses?:string[];gameIds?:string[]}[]=[];
 const [island,village,forest]=await Promise.all([islandAudioInventory(),villageAudioInventory(),forestAudioInventory()]),forestByKey=new Map(forest.map(row=>[row.key,row])),islandByKey=new Map(island.map(row=>[row.key,row])),villageByKey=new Map(village.map(row=>[row.key,row]));
 for(const locale of audioLocales){
  const texts=new Set<string>();const add=(text:string)=>{const t=canonicalAudioText(text);if(t)texts.add(t);};
  for(const p of earlyPhases){
   for(const chunk of p.chunks)add(target(chunk,locale));
   for(const mode of ["practice","transfer","retention"] as const)for(const a of studyActivities(p,mode)){
    add(target(a.chunk,locale));for(const c of a.options)add(target(c,locale));
    add(readingText(a,locale));add(readingQuestion(a,locale));
    add(studyCommand(a.kind,locale));if(a.kind==="listen")add(studyCommand(a.kind,locale,true));
   }
  }
  for(const forms of Object.values(commandWords))for(const text of forms[locale.startsWith("es")?"es":"en"])add(text);
  const guardian=guardianMediaPhrases(locale);for(const phrase of [...guardian.assessment,...guardian.narrative])add(phrase);
  for(const row of island.filter(r=>r.locale===locale&&!r.voiceRole))add(row.text);
  for(const row of village.filter(r=>r.locale===locale&&!r.voiceRole))add(row.text);
  for(const row of forest.filter(r=>r.locale===locale&&!r.voiceRole))add(row.text);
  // Preserve v15 Studio contextual-demo cache keys, even when newer lessons use different punctuation.
  add(locale.startsWith("es")?"Hola, ¿Dónde está la estación?":"Hello, where is the station?");
  const expressionMap=new Map<string,Set<string>>();for(const x of expressionAudioRows(locale)){const text=canonicalAudioText(x.text),uses=expressionMap.get(text)??new Set<string>();uses.add(x.world+":"+x.classification+":"+x.lesson);expressionMap.set(text,uses);add(text);}
  const courseTexts=new Set(texts),games=gameAudioRows(locale),gameIds=new Map<string,Set<string>>();
  for(const row of games.filter(r=>!r.voiceRole)){const text=canonicalAudioText(row.text),ids=gameIds.get(text)??new Set<string>();ids.add(row.gameId);gameIds.set(text,ids);add(text);}
  const bookIds=new Map<string,Set<string>>();for(const row of narrationRows(collectionCatalogue,locale)){const text=canonicalAudioText(row.text);add(text);const ids=bookIds.get(text)??new Set<string>();ids.add(row.bookId);bookIds.set(text,ids);}
  for(const text of [...texts].sort()){const ids=bookIds.get(text),key=await courseAudioKey(locale,text),lesson=islandByKey.get(key),villageLesson=villageByKey.get(key),forestLesson=forestByKey.get(key);rows.push({locale,text,key,...(gameIds.has(text)?{gameIds:[...gameIds.get(text)!].sort(),course:courseTexts.has(text)}:{}),...(expressionMap.has(text)?{expressionUses:[...expressionMap.get(text)!]}:{}),...(lesson?{islandLessons:lesson.lessons,islandUses:lesson.uses,...(lesson.dialogueSpeaker!==undefined?{dialogueSpeaker:lesson.dialogueSpeaker}:{})}:{}),...(villageLesson?{villageLessons:villageLesson.lessons,villageUses:villageLesson.uses}:{}),...(forestLesson?{forestLessons:forestLesson.lessons,forestUses:forestLesson.uses}:{}),bytes:new TextEncoder().encode(text).length,...(ids?{bookIds:[...ids].sort(),course:courseTexts.has(text)}: {})});}
  for(const row of island.filter(r=>r.locale===locale&&r.voiceRole))rows.push({locale,text:row.text,key:row.key,bytes:new TextEncoder().encode(row.text).length,islandLessons:row.lessons,islandUses:row.uses,voiceRole:row.voiceRole});
  const byKey=new Map(rows.filter(r=>r.locale===locale).map(r=>[r.key,r]));
  for(const row of village.filter(r=>r.locale===locale&&r.voiceRole)){
   const existing=byKey.get(row.key);if(existing){existing.villageLessons=row.lessons;existing.villageUses=row.uses;continue;}
   const item={locale,text:row.text,key:row.key,bytes:new TextEncoder().encode(row.text).length,voiceRole:row.voiceRole,villageLessons:row.lessons,villageUses:row.uses};rows.push(item);byKey.set(row.key,item);
  }
  for(const row of forest.filter(r=>r.locale===locale&&r.voiceRole)){
   const existing=byKey.get(row.key);if(existing){existing.forestLessons=row.lessons;existing.forestUses=row.uses;continue;}
   const item={locale,text:row.text,key:row.key,bytes:new TextEncoder().encode(row.text).length,voiceRole:row.voiceRole,forestLessons:row.lessons,forestUses:row.uses};rows.push(item);byKey.set(row.key,item);
  }
  for(const row of games.filter(r=>r.voiceRole)){const text=canonicalAudioText(row.text),key=await courseAudioKey(locale,text,row.voiceRole),existing=byKey.get(key);
   if(existing){existing.gameIds=[...new Set([...(existing.gameIds??[]),row.gameId])].sort();continue;}
   const item={locale,text,key,bytes:new TextEncoder().encode(text).length,voiceRole:row.voiceRole,gameIds:[row.gameId],course:false};rows.push(item);byKey.set(key,item);
  }
 }
 return {rows,digest:await sha256(JSON.stringify(rows.map(r=>r.voiceRole?[r.key,r.voiceRole]:r.dialogueSpeaker===undefined?r.key:[r.key,r.dialogueSpeaker])))};
}
