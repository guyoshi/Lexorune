import {useState} from "react";
import {photoForScene} from "./lib/external-media";
import {islandSceneImages} from "./lib/worlds/island/scenes";
import {useUi} from "./lib/i18n";
import {ReportFlag} from "./ReportFlag";
export function LessonContextPhoto({scene}:{scene:"market"}){
 const {locale}=useUi(),photo=photoForScene(scene),[loaded,setLoaded]=useState(false),[failed,setFailed]=useState(false);
 const fallback=islandSceneImages(scene),alt=photo?.alt[locale==="en-GB"?1:0]??(locale==="en-GB"?"Market":"Mercado");
 return <figure className="lesson-context-photo reported-media" style={{margin:0}}>{(!loaded||failed)&&<><img className="context-fallback-light" src={fallback.light} alt={alt}/><img className="context-fallback-dark" src={fallback.dark} alt={alt}/></>}{photo&&!failed&&<img className={"context-real-photo"+(loaded?" loaded":"")} src={photo.url} referrerPolicy="no-referrer" alt={alt} decoding="async" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)}/>}<ReportFlag kind="image" asset={photo&&loaded&&!failed?photo.id:"scene:"+scene} className="report-media-corner"/>{photo&&failed&&<ReportFlag kind="image" asset={photo.id} unavailable label className="report-failed-media"/>}</figure>;
}
