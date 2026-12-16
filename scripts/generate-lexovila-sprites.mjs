import {mkdirSync,writeFileSync} from 'node:fs';

// Small, original 32 px pixel characters. Each SVG is a 3 x 4 atlas:
// idle / two walk poses, facing down / up / left / right.
const residents={
 dog:{fur:'#bd8052',light:'#f4d0a4',coat:'#7b9b70',ear:'flop',tail:'curl',item:'flower'},
 squirrel:{fur:'#bd7244',light:'#f6c18a',coat:'#895a7b',ear:'point',tail:'bush',item:'music'},
 cat:{fur:'#8b7980',light:'#eed8c5',coat:'#d9a0a9',ear:'point',tail:'curl',item:'chef'},
 camel:{fur:'#d6a25f',light:'#f5d399',coat:'#778b72',ear:'round',tail:'short',item:'pack'},
 goat:{fur:'#ede0cb',light:'#fff2dd',coat:'#bf806d',ear:'horn',tail:'short',item:'book'},
 butterfly:{fur:'#d89fbe',light:'#ffe0d2',coat:'#b986c1',ear:'antenna',tail:'wings',item:'flower'},
 otter:{fur:'#956246',light:'#efd0ac',coat:'#d89167',ear:'round',tail:'long',item:'book'},
 beaver:{fur:'#9f613d',light:'#e6b889',coat:'#c78661',ear:'round',tail:'paddle',item:'tool'},
 wolf:{fur:'#8b8796',light:'#f0e2d7',coat:'#6f9275',ear:'point',tail:'bush',item:'staff'},
 elephant:{fur:'#aba0b5',light:'#ded2dd',coat:'#836d9d',ear:'large',tail:'short',item:'book'},
 parrot:{fur:'#e67c55',light:'#f3c75e',coat:'#6795af',ear:'crest',tail:'feathers',item:'note'},
 octopus:{fur:'#c982a7',light:'#f2aec8',coat:'#9674a3',ear:'none',tail:'tentacles',item:'tool'},
 raven:{fur:'#4e4a68',light:'#807997',coat:'#88526d',ear:'crest',tail:'feathers',item:'note'},
 owl:{fur:'#ad7f5a',light:'#f3e4c4',coat:'#695e9a',ear:'tufts',tail:'short',item:'star'},
};
const ink='#39243e',shade='#654056',white='#fff7e6';
const rect=(x,y,w,h,fill,stroke=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="1"`:''}/>`;
const path=(d,fill,stroke=ink)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="1" stroke-linejoin="miter"`:''}/>`;
function ears(s,dir){
 if(dir==='up')return s.ear==='antenna'?path('M12 9 10 3 M20 9 22 3','none')+rect(9,2,2,2,s.coat)+rect(21,2,2,2,s.coat):'';
 switch(s.ear){
 case 'point':return path('M7 11 7 3 12 7 M25 11 25 3 20 7',s.fur);
 case 'flop':return path('M8 9 3 7 2 15 7 14 M24 9 29 7 30 15 25 14',s.fur);
 case 'horn':return path('M9 10 6 3 11 6 M23 10 26 3 21 6',s.light)+path('M7 13 3 11 7 9 M25 13 29 11 25 9',s.fur);
 case 'large':return path('M9 10 2 9 3 19 9 17 M23 10 30 9 29 19 23 17',s.fur);
 case 'antenna':return path('M12 9 10 3 M20 9 22 3','none')+rect(9,2,2,2,s.coat)+rect(21,2,2,2,s.coat);
 case 'crest':return path('M14 9 13 3 17 6 19 2 20 9',s.coat);
 case 'tufts':return path('M8 11 5 5 12 8 M24 11 27 5 20 8',s.fur);
 case 'round':return path('M9 11 6 8 4 11 7 15 M23 11 26 8 28 11 25 15',s.fur);
 default:return '';
 }
}
function tail(s,dir){
 if(s.tail==='wings')return path('M10 15 2 9 3 21 10 22 M22 15 30 9 29 21 22 22','#e9b5d8');
 if(s.tail==='tentacles')return path('M11 23 4 25 3 29 8 28 M21 23 28 25 29 29 24 28',s.fur);
 if(s.tail==='feathers')return path('M13 25 9 31 16 28 19 31 22 25',s.coat);
 if(s.tail==='paddle')return path('M23 23 30 26 29 31 23 29',s.fur);
 if(s.tail==='bush')return path(dir==='left'?'M24 19 30 12 30 22 27 27 23 25':'M7 19 1 12 2 23 5 27 9 25',s.fur);
 if(s.tail==='long'||s.tail==='curl')return path('M24 22 29 20 30 25 27 27 24 25',s.fur);
 return '';
}
function face(s,dir){
 if(dir==='up')return path('M12 11 20 11 23 17 9 17Z',s.fur);
 if(dir==='left')return rect(12,13,2,3,ink,'')+path('M5 18 2 17 5 15',s.light)+rect(7,19,3,1,shade,'');
 if(dir==='right')return rect(18,13,2,3,ink,'')+path('M27 18 30 17 27 15',s.light)+rect(22,19,3,1,shade,'');
 let f=rect(10,13,2,3,ink,'')+rect(20,13,2,3,ink,'')+rect(15,18,2,2,ink,'')+rect(13,20,6,1,shade,'');
 if(s.ear==='large')f+=path('M16 19 17 25 20 25',s.light);
 if(s.ear==='crest')f+=path('M14 17 16 19 19 17',s.light);
 if(s.ear==='tufts')f+=rect(8,12,7,6,white)+rect(17,12,7,6,white)+rect(11,14,2,3,ink,'')+rect(20,14,2,3,ink,'');
 return f;
}
function accessory(s){switch(s.item){
 case 'flower':return rect(18,22,3,3,'#f5d969')+rect(19,23,1,1,'#bd758b','');
 case 'music':return path('M21 21 21 16 25 15 25 21', 'none')+rect(19,21,3,2,ink,'')+rect(23,21,3,2,ink,'');
 case 'chef':return path('M11 8 10 5 13 4 16 5 19 4 22 5 21 8',white);
 case 'pack':return rect(7,21,5,7,'#ad845c');
 case 'book':return path('M19 22 23 21 23 27 19 28Z',white)+rect(20,23,1,3,s.coat,'');
 case 'tool':return path('M21 20 25 16 M23 16 26 17','none')+rect(20,21,2,6,'#ad835d');
 case 'staff':return rect(25,15,2,15,'#977455');
 case 'note':return rect(20,22,5,6,white)+rect(21,24,3,1,shade,'');
 case 'star':return path('M22 18 23 20 25 21 23 22 22 24 21 22 19 21 21 20Z','#f4d476');
 default:return '';
}}
function pose(s,dir,frame){
 const side=dir==='left'||dir==='right',step=frame===0?0:frame===1?2:-2;
 let art=tail(s,dir)+ears(s,dir);
 art+=path(side?'M11 10 22 10 27 14 26 20 21 23 10 21 7 17Z':'M9 10 23 10 26 14 24 20 20 23 12 23 8 20 6 15Z',s.fur);
 art+=path(side?'M10 18 22 18 24 28 9 28Z':'M10 20 22 20 24 28 8 28Z',s.coat);
 art+=path(`M9 27 ${14+step} 27 ${14+step} 30 8 30Z`,s.fur)+path(`M18 27 ${23-step} 27 24 30 18 30Z`,s.fur);
 art+=rect(7,29,8,2,'#67483e')+rect(17,29,8,2,'#67483e');
 art+=face(s,dir)+accessory(s);
 return `<g transform="scale(2)" shape-rendering="crispEdges">${art}</g>`;
}
const output=new URL('../public/worlds/02-village/lexovila/npc/',import.meta.url);mkdirSync(output,{recursive:true});
for(const [id,s] of Object.entries(residents)){
 let cells='';for(const [row,dir] of ['down','up','left','right'].entries())for(let col=0;col<3;col++)cells+=`<g transform="translate(${col*64} ${row*64})">${pose(s,dir,col)}</g>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="256" viewBox="0 0 192 256">${cells}</svg>`;
 writeFileSync(new URL(id+'.svg',output),svg);
}
console.log(`Generated ${Object.keys(residents).length} directional spritesheets`);
