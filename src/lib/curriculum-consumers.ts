import {collectionLexicalAnchors} from "./collections/collection-lexical.ts";
import {hunt2Terms,marketTermRequirements} from "./collections/game-vocabulary.ts";
import {collectionCatalogue,collectionPreviewCatalogue} from "./collections/catalogue.ts";
import {cinemaSources} from "./collections/cinema-sources.ts";
import {npcCatalogue} from "./npc/catalogue.ts";
import {worldMissions} from "./real-world-missions.ts";
import {huntPoolItems,huntPoolKnowledgeId} from "./collections/sound-hunt.ts";
import type {LessonManifest} from "./lesson-authoring.ts";
import {knowledgeInventory} from "./knowledge-inventory.ts";
import {referenceLesson} from "./worlds/island/reference-lessons.ts";
type Consumer={locale:string;id:string;kind:string;phaseRequirements:readonly string[];unitRequirements:readonly string[];pool?:{minimum:number;ids:string[]};coverage:"explicit-ids"|"phase-only"|"partial-ids"};
// Index actual declarations. Phase-only means lexical auditing still required;
// never assume every word in a phase is required by (or sufficient for) a consumer.
export function curriculumConsumers(manifests:readonly LessonManifest[]){
 const inventory=knowledgeInventory(manifests),locales=[...new Set(inventory.units.map(u=>u.locale))],consumers:Consumer[]=[];
 for(const item of collectionCatalogue){
  const pool=item.kind==="games"&&item.engine==="sound-hunt"&&!item.id.startsWith("sound-hunt-2-")?{minimum:3,ids:huntPoolItems.filter(id=>id!=="bag::"||!item.locale.startsWith("es")).map(huntPoolKnowledgeId)}:undefined;
  const anchors=collectionLexicalAnchors(item);
  consumers.push({locale:item.locale,id:item.id,kind:item.kind,phaseRequirements:item.requiredPhases,unitRequirements:anchors,...(pool?{pool}:{}),coverage:pool?"explicit-ids":anchors.length?"partial-ids":"phase-only"});
 }
 for(const item of cinemaSources)consumers.push({locale:item.locale,id:item.id,kind:"external-cinema",phaseRequirements:item.requiredPhases,unitRequirements:[],coverage:"phase-only"});
 for(const locale of locales){
  for(const node of npcCatalogue.nodes)consumers.push({locale,id:node.id,kind:"npc",phaseRequirements:node.requires,unitRequirements:[],coverage:"phase-only"});
  for(const mission of worldMissions)consumers.push({locale,id:mission.id,kind:"mission",phaseRequirements:[],unitRequirements:mission.requires,coverage:"explicit-ids"});
  for(const lesson of inventory.lessons.filter(l=>l.locale===locale)){
   const phase=referenceLesson(lesson.lessonId)?.phase??lesson.lessonId;
   consumers.push({locale,id:lesson.lessonId,kind:"lesson",phaseRequirements:[],unitRequirements:lesson.requiredBefore,coverage:"explicit-ids"});
   consumers.push({locale,id:lesson.lessonId+":assessment",kind:"lesson-assessment",phaseRequirements:[phase],unitRequirements:lesson.coreIds,coverage:"partial-ids"});
  }
 }
 const unitMap=new Map(inventory.units.map(u=>[u.locale+":"+u.id,u]));
 const unresolvedConsumers=consumers.flatMap(c=>[...new Set([...c.unitRequirements,...(c.pool?.ids??[])])].filter(id=>!unitMap.has(c.locale+":"+id)).map(id=>({locale:c.locale,consumer:c.id,id})));
 const phaseIndex=new Map<string,Set<string>>();
 for(const l of inventory.lessons){const phase=referenceLesson(l.lessonId)?.phase??l.lessonId;const key=l.locale+":"+phase,ids=phaseIndex.get(key)??new Set<string>();for(const id of l.coreIds)ids.add(id);phaseIndex.set(key,ids);}
 const gameVocabulary=collectionPreviewCatalogue.filter(item=>item.kind==="games").flatMap(item=>{
  if(item.id.startsWith("sound-hunt-2-"))return [{id:item.id,locale:item.locale,scope:"gated-village",terms:Object.values(hunt2Terms(item.locale)).flat()}];
  if(item.engine==="mercado-encantado")return [{id:item.id,locale:item.locale,scope:"editorial-preview",terms:marketTermRequirements(item.id.includes("-phase2-")?2:1,item.locale)}];
  return [];
 });
 return {inventory,consumers,unresolvedConsumers,gameVocabulary,phaseUnits:[...phaseIndex].map(([key,ids])=>({key,ids:[...ids]}))};
}
