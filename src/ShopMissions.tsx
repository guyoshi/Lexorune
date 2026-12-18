import {useState} from "react";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import {availableShopMissions} from "./lib/sanctuary/shop-missions";
import type {ShopId,ShopEvidence} from "./lib/sanctuary/shop-unlock";
import type {TargetLocale} from "./lib/study/core";
export function ShopMissions({shop,evidence,variant,ownerName}:{shop:ShopId;evidence:ShopEvidence;variant:TargetLocale;ownerName:string}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,en:string)=>en?en:pt;
 const missions=availableShopMissions(shop,evidence,variant),[selected,setSelected]=useState<string|null>(null),[result,setResult]=useState<"correct"|"retry"|null>(null);
 const m=missions.find(x=>x.id===selected);
 if(!missions.length)return null;
 if(!m)return <div className="shop-room-missions"><button type="button" className="secondary" onClick={()=>{setResult(null);setSelected(missions[0].id);}}><RuneIcon name="chat"/>{l("Conversar com ","Talk to ")+ownerName}</button></div>;
 const answers=missions.indexOf(m)%2?[m.response,m.distractor]:[m.distractor,m.response];
 return <div className="shop-room-missions shop-room-dialogue"><strong>{ownerName}</strong><p>{m.prompt[en?1:0]}</p>{m.line&&<strong lang={variant}>{m.line}</strong>}{result==="correct"?<><p role="status">{l("Muito bem!","Well done!")}</p><button type="button" onClick={()=>{const next=missions[missions.indexOf(m)+1];setSelected(next?.id??null);setResult(null);}}>{l("Continuar","Continue")}</button></>:<>{answers.map(a=><button type="button" key={a} lang={variant} onClick={()=>setResult(a===m.response?"correct":"retry")}>{a}</button>)}{result==="retry"&&<p role="status">{l("Tente novamente.","Try again.")}</p>}</>}<button type="button" className="secondary" onClick={()=>{setSelected(null);setResult(null);}}>{l("Fechar","Close")}</button></div>;
}
