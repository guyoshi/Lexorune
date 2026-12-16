// Deterministic, text-free visual assets for existing establishment lots.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),dir=resolve(root,'public/worlds/02-village/lexovila/buildings');mkdirSync(dir,{recursive:true});
const map=JSON.parse(readFileSync(resolve(root,'public/worlds/02-village/lexovila/map/layout.json')));
const cfg={
 restaurant:{roof:'#b45148',body:'#e9bf88',trim:'#f9e1aa',kind:'restaurant'},
 market:{roof:'#668f6d',body:'#efcf98',trim:'#f6edb8',kind:'market'},
 cafe:{roof:'#8c6284',body:'#eac2a1',trim:'#f5d6ab',kind:'cafe'},
 post:{roof:'#a16c6d',body:'#e7c7a6',trim:'#f7e9c9',kind:'post'},
 travel:{roof:'#5b8797',body:'#d7c3a1',trim:'#f3e5b7',kind:'travel'},
 library:{roof:'#547c77',body:'#e0bd88',trim:'#f3ddb0',kind:'library'},
 hotel:{roof:'#6c819c',body:'#edd7ae',trim:'#f5e9c9',kind:'hotel'},
 workshop:{roof:'#7b6670',body:'#b6b9aa',trim:'#e9d8b5',kind:'workshop'},
 observatory:{roof:'#57648b',body:'#aeb8c2',trim:'#e6dfc9',kind:'observatory'}
};
const seal=(body,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>\n`;
function facade(lot,c){const w=lot.size.w,h=lot.size.h,mid=w/2,doorY=h-50,roofY=64,wallY=77;
 const window=(x,y)=>`<rect x="${x}" y="${y}" width="46" height="49" rx="8" fill="#455f70" stroke="${c.trim}" stroke-width="6"/><path d="M${x+23} ${y+3}v43M${x+3} ${y+24}h40" stroke="${c.trim}" stroke-width="4"/>`;
 const base=`<ellipse cx="${mid}" cy="${h-10}" rx="${mid-11}" ry="13" fill="#554b65" opacity=".23"/><path d="M20 ${wallY}h${w-40}v${h-wallY-13}H20z" fill="${c.body}" stroke="#604b5b" stroke-width="6"/><path d="M28 ${wallY+15}h${w-56}M28 ${h-22}h${w-56}" stroke="${c.trim}" stroke-width="7" opacity=".65"/>`;
 const door=`<rect x="${mid-25}" y="${doorY}" width="50" height="${h-doorY-12}" rx="21" fill="#51475f" stroke="${c.trim}" stroke-width="7"/><circle cx="${mid+15}" cy="${h-37}" r="3" fill="#f4d18c"/>`;
 let roof=`<path d="M13 ${roofY+25} 45 38 90 18 H${w-90} L${w-45} 38 ${w-13} ${roofY+25}z" fill="${c.roof}" stroke="#554b63" stroke-width="8" stroke-linejoin="round"/><path d="M25 ${roofY+23}H${w-25}" stroke="${c.trim}" stroke-width="8"/>`;
 let accent='';
 switch(c.kind){
 case 'restaurant':accent=`<path d="M80 29v-29m19 30V0m20 30V0" stroke="#e9d5a9" stroke-width="6"/><path d="M80 8q18 16 39 0" fill="none" stroke="#e9d5a9" stroke-width="5"/><ellipse cx="${mid}" cy="115" rx="27" ry="13" fill="#f8e9ca" stroke="#a46560" stroke-width="5"/><circle cx="${mid}" cy="113" r="8" fill="#d68b6f"/>`;break;
 case 'market':accent=`<path d="M26 87h${w-52}v28H26z" fill="#e6b778" stroke="#5d735f" stroke-width="5"/><path d="M65 88v27m52-27v27m52-27v27m52-27v27" stroke="#6e9a74" stroke-width="15"/><circle cx="60" cy="150" r="11" fill="#d87571"/><circle cx="83" cy="153" r="11" fill="#e5b263"/>`;break;
 case 'cafe':accent=`<path d="M${mid-16} 100h34l-4 23h-26zM${mid+17} 105q19-4 11 13-5 5-12 1" fill="${c.trim}" stroke="#78566f" stroke-width="4"/><path d="M${mid-9} 89q-6-10 0-17m14 17q-6-10 0-17" stroke="${c.trim}" stroke-width="3" fill="none"/><path d="M43 149q9-19 18 0t18 0" fill="none" stroke="#76566e" stroke-width="4"/>`;break;
 case 'post':accent=`<rect x="${mid-34}" y="96" width="68" height="42" rx="3" fill="#f8e8c9" stroke="#945c66" stroke-width="5"/><path d="m${mid-31} 99 31 25 31-25" fill="none" stroke="#945c66" stroke-width="5"/><rect x="37" y="170" width="34" height="45" rx="5" fill="#ad6670"/>`;break;
 case 'travel':accent=`<circle cx="${mid}" cy="108" r="23" fill="#9cc6c6" stroke="#5f7e91" stroke-width="5"/><path d="M${mid-19} 102q19-18 37 2m-31 13q18 6 24 11" stroke="#6e9d8b" stroke-width="7" fill="none"/><path d="m59 139 29-20-9 24-20-4" fill="#f1d29a"/>`;break;
 case 'library':roof=`<path d="M20 69 75 29h${w-150}l55 40z" fill="${c.roof}" stroke="#4e5e68" stroke-width="7"/><path d="M35 74h${w-70}" stroke="${c.trim}" stroke-width="9"/>`;accent=`<path d="M${mid-24} 105q24-11 24 4 0-15 24-4v30q-24-9-24 8-1-17-24-8z" fill="#f8e6bf" stroke="#56827d" stroke-width="4"/><path d="M${mid} 108v33" stroke="#56827d" stroke-width="3"/>`;break;
 case 'hotel':roof=`<path d="M21 79 46 28h${w-92}l25 51z" fill="${c.roof}" stroke="#4f5c73" stroke-width="7"/><path d="M44 76h${w-88}" stroke="${c.trim}" stroke-width="8"/>`;accent=`<rect x="${mid-35}" y="88" width="70" height="45" rx="16" fill="#f5e6c6" stroke="#6682a0" stroke-width="5"/><path d="M${mid-18} 124v-27m0 13h36m0-13v27" stroke="#6682a0" stroke-width="6"/>`;break;
 case 'workshop':roof=`<path d="M16 87 30 55h${w-60}l14 32z" fill="${c.roof}" stroke="#4f5362" stroke-width="7"/><path d="M40 43h38V10H40z" fill="#8b6a71" stroke="#4f5362" stroke-width="6"/>`;accent=`<circle cx="${mid}" cy="117" r="21" fill="#d9b786" stroke="#716072" stroke-width="5"/><circle cx="${mid}" cy="117" r="8" fill="#819aa0"/><path d="M${mid-28} 117h56M${mid} 89v56" stroke="#716072" stroke-width="5"/>`;break;
 case 'observatory':roof=`<path d="M33 88a${mid-33} 92 0 0 1 ${w-66} 0z" fill="${c.roof}" stroke="#424f71" stroke-width="8"/><path d="M${mid} 1v30M58 76h${w-116}" stroke="${c.trim}" stroke-width="7"/>`;accent=`<circle cx="${mid}" cy="111" r="23" fill="#465b78" stroke="${c.trim}" stroke-width="5"/><path d="m${mid-10} 112 8 3 6-14 3 14 12 4" fill="none" stroke="#f2d6a5" stroke-width="4"/>`;break;
 }
 return seal(`<g stroke-linecap="round" stroke-linejoin="round">${base}${roof}${window(39,135)}${window(w-85,135)}${accent}${door}<path d="M${mid-39} ${h-12}h78" stroke="#e5c494" stroke-width="5"/></g>`,w,h);
}
const lots=map.lots.filter(l=>l.kind==='establishment');const manifest={schema:'lexorune.facades.v1',sourceMap:'../map/layout.json',facades:lots.map(l=>{
 const id=l.id.slice(4),c=cfg[id];if(!c)throw Error(`Missing facade for ${l.id}`);
 return {id:`facade.${id}`,lot:l.id,asset:`/worlds/02-village/lexovila/buildings/${id}.webp`,
  rect:l.rect,door:l.door,front:l.front,footprint:[l.rect[0]+12,l.rect[1]+l.rect[3]-38,l.rect[2]-24,24],interior:l.interior};})};
writeFileSync(resolve(dir,'facades.json'),JSON.stringify(manifest,null,2)+'\n');
writeFileSync(resolve(dir,'rock.svg'),seal('<ellipse cx="50" cy="68" rx="44" ry="11" fill="#514d60" opacity=".24"/><path d="M8 58 20 29 44 14 72 22 92 49 83 66 29 69z" fill="#767d85" stroke="#4d5264" stroke-width="5"/><path d="M21 31 44 14l9 23-19 26-21-5z" fill="#b2b4ac"/><path d="m55 36 17-14 20 27-9 17-27-4z" fill="#909ba0"/><path d="m26 54 18 8 15-24" fill="none" stroke="#d5c9ad" stroke-width="3"/>',100,80));
console.log(`Generated ${lots.length} facades and rock sprite.`);

