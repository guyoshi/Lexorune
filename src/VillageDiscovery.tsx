import {laterDiscoveryItems} from "./lib/later-discovery-items";
import {villageExpressions,villagePostcard} from "./lib/village-discoveries";
import {forestExpressions,forestPostcard,forestDiscoveryTitle} from "./lib/forest-discoveries";
import {VocabularyDiscovery} from "./ExpressionDiscovery";
import type {TargetLocale} from "./lib/study/core";
// Data adapter only: Studio previews do not write learner receipts or completion.
export function VillageDiscovery({id,variant,onDone,onExit,adventureId}:{id:string;variant:TargetLocale;adventureId?:string;onDone:()=>void;onExit:()=>void}){
 const forest=id.startsWith("forest."),soundOnly=id==="forest.secret.phonetics.01",postcard=forest?forestPostcard(id,variant):villagePostcard(id,variant);
 const items=postcard?.words??(forest?forestExpressions(id,variant):villageExpressions(id,variant));
 const records=laterDiscoveryItems(id,variant);
 const title=postcard?.title??(forest?forestDiscoveryTitle(id):id==="village.extra.01"?["Uma saudação entre amigos","A greeting between friends"] as const:["Sinta-se em casa","Make yourself at home"] as const);
 const scene=forest?"/worlds/03-forest/map/map.webp":`/worlds/02-village/backgrounds/${id.endsWith("01")?"identity":"home"}.webp`;
 return <VocabularyDiscovery id={id} title={title} variant={variant} scope={adventureId?{id:adventureId,target_locale:variant}:undefined} scene={{light:scene}} items={items.map((item,i)=>({id:records[i]?.id??id+":"+i,phrase:item.text,meaning:item.meaning,note:item.note,context:postcard?["Vamos conhecer esta palavra.","Let's get to know this word."]:["Veja como usar esta expressão.","See how to use this expression."]}))} postcard={!!postcard} source={postcard?.source} fact={postcard?.fact} writeRecall={!soundOnly} soundOnly={soundOnly} onExit={onExit} onFinish={onDone}/>;
}
