// Convert the approved layered PNG rigs to the live film's existing SVG layer interface.
import lexo from "../../../assets/films/_shared/characters/lexo/raster/rig.json";
import oliver from "../../../assets/films/_shared/characters/oliver/raster/rig.json";
import charlie from "../../../assets/films/_shared/characters/charlie/raster/rig.json";
type Point=readonly [number,number];
type Rect=readonly [number,number,number,number];
type Slot={atlas:string;sourceRect:Rect;targetRect:Rect;pivot:Point};
type View={mirror?:boolean;parts:Record<string,Slot>;face:Record<string,Slot|Record<string,Slot>>|null};
type Rig={headPivot:Point;atlases:Record<string,{file:string;size:Point}>;animation:{expressions:Record<string,unknown>;visemes:Record<string,string>};views:Record<string,View>};
const atlasUrls=import.meta.glob<string>([
 "../../../assets/films/_shared/characters/lexo/raster/*.png",
 "../../../assets/films/_shared/characters/oliver/raster/*.png",
 "../../../assets/films/_shared/characters/charlie/raster/*.png"
],{eager:true,query:"?url",import:"default"});
const root="../../../assets/films/_shared/characters/";
const safe=(s:string)=>s.replace(/&/g,"&amp;").replace(/"/g,"&quot;");
const preload=(url:string)=>new Promise<void>((resolve,reject)=>{const img=new Image();img.onload=()=>resolve();img.onerror=()=>reject(new Error("film raster atlas unavailable"));img.src=url;});
function convert(character:string,raw:unknown,used:Set<string>){
 const rig=raw as Rig;
 const views:Record<string,unknown>={},anchor:Record<string,unknown>={};
 const eyes=["eyesOpen","eyesBlink","eyesWide","eyesNarrow"],brows=["neutral","happy","concerned","scared","angry"].map(n=>"brows-"+n),mouth=["closed","smile","ah","ee","oh","frown","grimace"].map(n=>"mouth-"+n);
 for(const name of ["front","left","right"]){
  const v=rig.views[name],parts:Record<string,string>={},layers:{part:string;pivot:Point}[]=[];
  const mirror=!!v.mirror,point=(p:Point):Point=>mirror?[400-p[0],p[1]]:p;
  const sprite=(s:Slot)=>{
   const a=rig.atlases[s.atlas],url=atlasUrls[root+character+"/raster/"+a.file];
   if(!url)throw new Error("Missing film atlas "+character+"/"+a.file);used.add(url);
   const [sx,sy,sw,sh]=s.sourceRect,[x,y,w,h]=s.targetRect;
   const node='<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+[sx,sy,sw,sh].join(" ")+'" preserveAspectRatio="none" overflow="hidden"><image href="'+safe(url)+'" width="'+a.size[0]+'" height="'+a.size[1]+'" preserveAspectRatio="none"/></svg>';
   return mirror?'<g transform="translate(400,0) scale(-1,1)">'+node+'</g>':node;
  };
  for(const [part,s] of Object.entries(v.parts)){parts[part]=sprite(s);layers.push({part,pivot:point(part==="head"?rig.headPivot:s.pivot)});}
  // Ears are integrated into the new head cutout, so do not paint the old ears.
  for(const part of ["earL","earR"]){parts[part]="";layers.push({part,pivot:point(rig.headPivot)});}
  for(const id of [...eyes,...brows,...mouth]){
   const f=v.face?.[id];if(!f)throw new Error("Missing film facial layer "+id);
   parts[id]=id.startsWith("eyes")?Object.values(f as Record<string,Slot>).map(sprite).join(""):sprite(f as Slot);
  }
  const paw=(s:Slot):Point=>point([s.targetRect[0]+s.targetRect[2]/2,s.targetRect[1]+s.targetRect[3]*.88]);
  anchor[name]={feet:[200,480],hands:{left:paw(v.parts.armL),right:paw(v.parts.armR)}};
  views[name]={layers,parts};
 }
 return {views,anchor,expressions:rig.animation.expressions,visemes:rig.animation.visemes,variants:{eyes,brows,mouth}};
}
let prepared:Promise<Record<string,unknown>>|undefined;
export function villageRasterCharacters(){
 if(!prepared)prepared=(async()=>{const used=new Set<string>(),characters={lexo:convert("lexo",lexo,used),rabbit:convert("oliver",oliver,used),dog:convert("charlie",charlie,used)};await Promise.all([...used].map(preload));return characters;})().catch(e=>{prepared=undefined;throw e;});
 return prepared;
}
