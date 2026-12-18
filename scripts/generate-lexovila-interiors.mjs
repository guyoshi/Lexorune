// Authoring source for the isolated Lexovila interior art preview.
// Run with: node scripts/generate-lexovila-interiors.mjs
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const out=resolve(root,'public/worlds/02-village/lexovila/interiors');mkdirSync(out,{recursive:true});
const W=640,H=440;
const props={
  table:[68,48], chair:[28,28], counter:[112,42], shelf:[90,34], bookcase:[86,36], sofa:[106,44],
  plant:[32,36], lamp:[27,30], rug:[110,58], stove:[62,42], sink:[49,38], fridge:[49,42],
  coffee:[48,42], piano:[86,45], basket:[38,32], crate:[45,34], register:[35,29],
  desk:[84,43], bed:[102,70], telescope:[69,40], map:[84,55], board:[82,50],
  easel:[45,52], tools:[70,42], machine:[72,54], parcel:[48,34], letter:[32,28],
  suitcase:[46,42], globe:[36,40], dish:[32,28], cup:[25,25], fruit:[35,30],
  key:[35,28], film:[35,31], ball:[28,28], clock:[32,32], guitar:[30,55],
  star:[35,35], window:[82,48], curtain:[86,51], poster:[47,50], cushion:[30,26]
};
const room=(id,kind,lot,owners,palette,theme,items,extra={})=>{
  const counts={};const objects=items.map(([type,x,y,options={}])=>{
    if(!props[type])throw Error(`Unknown prop ${type}`);
    const n=(counts[type]=(counts[type]||0)+1);
    const [w,h]=props[type];const solid=options.solid??!['rug','window','curtain','poster','board','map','clock','star','lamp'].includes(type);
    return {id:`${id}.${type}.${String(n).padStart(2,'0')}`,asset:type,x,y,w,h,layer:options.layer||'furniture',solid,
      interactable:options.interactable??!['chair','rug','plant','lamp','window','curtain','cushion'].includes(type),
      ...options};
  });
  const art=existsSync(resolve(out,'art',`${id.replace('interior.','')}.webp`));
  const solids=art?[]:objects.filter(o=>o.solid).map(o=>({id:o.id,rect:[o.x,o.y,o.w,o.h]}));
  const clear=(x,y)=>x>=(art?120:42)&&x<=(art?520:598)&&y>=(art?215:98)&&y<=(art?380:402)&&!solids.some(c=>{const [a,b,w,h]=c.rect;return x+11>a&&x-11<a+w&&y+11>b&&y-11<b+h});
  const nearby=(x,y)=>{for(const radius of [0,16,32,48,64,80,112,144,176])for(let angle=0;angle<360;angle+=30){const px=Math.round(x+Math.cos(angle*Math.PI/180)*radius),py=Math.round(y+Math.sin(angle*Math.PI/180)*radius);if(clear(px,py))return {x:px,y:py}}throw Error(`No clear point in ${id}`)};
  const anchors=(art?[]:objects).filter(o=>o.interactable).map(o=>({id:`anchor.${o.id}`,object:o.id,
    at:nearby(o.x+o.w/2,Math.max(170,o.y+o.h+23))}));
  const npcSlots=[{id:`${id}.host`,...nearby(420,340)},{id:`${id}.guest`,...nearby(230,342)},{id:`${id}.companion`,...nearby(320,300)}];
  return {id,kind,lot,owners,palette,theme,size:{width:W,height:H},
    assets:{floor:'shared/floor',walls:'shared/walls',furniture:'./furniture.svg',...(art?{background:`./art/${id.replace('interior.','')}.webp`}:{})},
    entry:{x:320,y:art?384:398},exit:{id:`${id}.exit`,rect:art?[285,396,70,40]:[290,416,60,24],toLot:lot},
    walkable:art?[110,205,420,200]:[30,86,580,328],collisions:art?[{id:`${id}.north-wall`,rect:[0,0,640,205]},{id:`${id}.west-wall`,rect:[0,0,110,440]},{id:`${id}.east-wall`,rect:[530,0,110,440]}]:[...solids,{id:`${id}.north-wall`,rect:[0,0,640,86]},
      {id:`${id}.west-wall`,rect:[0,0,30,440]},{id:`${id}.east-wall`,rect:[610,0,30,440]}],
    npcSlots,
    anchors,objects:art?[]:objects,...extra};
};
const P=(type,x,y,options)=>[type,x,y,options];
const commercial=[
 room('interior.restaurant','commercial','lot-restaurant',['cat'],['#edb974','#a23d39','#fee8b7'],'cooking',[
  P('window',52,24),P('curtain',53,23),P('window',495,24),P('counter',374,142),P('register',440,112),P('stove',490,96),P('sink',559,98),P('fridge',556,156),P('shelf',363,94),P('dish',388,116),P('fruit',462,169),P('table',100,155),P('chair',84,209),P('chair',169,209),P('table',215,244),P('chair',196,298),P('chair',280,296),P('rug',260,365),P('plant',44,318),P('board',246,38,{solid:false})]),
 room('interior.cafe','commercial','lot-cafe',['goat','squirrel'],['#d7ad9c','#684454','#f6d5aa'],'music',[
  P('window',45,25),P('curtain',45,23),P('counter',385,150),P('coffee',500,104),P('cup',425,124),P('shelf',390,93),P('table',85,145),P('chair',105,207),P('table',243,220),P('chair',230,276),P('sofa',74,308),P('piano',460,300),P('guitar',555,261),P('cup',275,230),P('plant',39,260),P('rug',249,345)]),
 room('interior.market','commercial','lot-market',['squirrel','butterfly'],['#e1c47b','#658d72','#fff0bc'],'produce',[
  P('shelf',55,115),P('shelf',178,115),P('shelf',300,115),P('shelf',55,218),P('shelf',178,218),P('shelf',300,218),P('fruit',75,130),P('fruit',204,130),P('fruit',335,130),P('basket',92,298),P('basket',185,300),P('counter',440,256),P('register',498,225),P('crate',490,120),P('plant',545,318),P('window',474,25)]),
 room('interior.library','commercial','lot-library',['otter','elephant'],['#c6af87','#456c75','#f5e9d1'],'reading',[
  P('bookcase',45,99),P('bookcase',149,99),P('bookcase',254,99),P('bookcase',360,99),P('bookcase',465,99),P('desk',450,272),P('register',475,250),P('table',190,230),P('chair',207,282),P('sofa',50,305),P('shelf',505,183),P('lamp',125,277),P('rug',260,346),P('poster',54,23),P('plant',565,309)]),
 room('interior.hotel','commercial','lot-hotel',['dog'],['#c8d6ba','#426c7a','#fff2d5'],'welcome',[
  P('counter',379,169),P('register',430,137),P('key',496,143),P('shelf',510,94),P('sofa',93,274),P('sofa',240,274),P('table',217,219),P('plant',55,324),P('plant',558,324),P('rug',263,365),P('window',48,23),P('window',515,23),P('board',266,24,{solid:false})],{linkedRooms:['interior.hotel-room']}),
 room('interior.hotel-room','commercial','lot-hotel',['dog'],['#d2d4bd','#5b7792','#f8eaca'],'rest',[
  P('window',254,24),P('curtain',250,22),P('bed',72,185),P('bed',410,185),P('lamp',48,181),P('lamp',551,181),P('desk',255,197),P('chair',284,255),P('suitcase',66,319),P('plant',549,313),P('rug',266,348),P('poster',532,26)]),
 room('interior.workshop','commercial','lot-workshop',['beaver','octopus'],['#a8b7ad','#70535b','#f2d6a5'],'invention',[
  P('tools',43,96),P('tools',158,96),P('machine',488,110),P('desk',400,209),P('machine',48,243),P('counter',170,235),P('crate',70,330),P('crate',488,301),P('shelf',350,95),P('board',249,29,{solid:false}),P('lamp',335,242),P('plant',560,321)]),
 room('interior.post','commercial','lot-post',['parrot'],['#d6b7a3','#7b5d77','#f8edcc'],'letters',[
  P('counter',388,241),P('register',439,210),P('letter',419,225),P('bookcase',40,97),P('shelf',160,97),P('shelf',270,97),P('parcel',67,229),P('parcel',132,277),P('parcel',496,119),P('board',385,28,{solid:false}),P('letter',210,242),P('plant',532,321)]),
 room('interior.travel','commercial','lot-travel',['rabbit','camel','wolf'],['#b7d5d0','#486b83','#f8e9ba'],'routes',[
  P('map',45,22,{solid:false}),P('map',265,22,{solid:false}),P('desk',420,191),P('globe',513,151),P('suitcase',56,276),P('suitcase',113,283),P('poster',500,25),P('bookcase',424,96),P('table',210,235),P('chair',230,291),P('board',157,25,{solid:false}),P('plant',540,324),P('rug',277,345)]),
 room('interior.observatory','commercial','lot-observatory',['owl'],['#8895b5','#373b67','#dee7e8'],'stars',[
  P('window',36,24),P('window',521,24),P('telescope',265,154),P('globe',89,223),P('bookcase',470,95),P('desk',402,278),P('star',210,34,{solid:false}),P('map',357,25,{solid:false}),P('shelf',54,96),P('chair',429,333),P('rug',269,329),P('lamp',545,272)]),
];
const homeThemes=[
 ['rabbit','home-01',['#bad7dd','#527b93','#fff1d2'],'maps',[P('map',69,25,{solid:false}),P('desk',62,182),P('globe',148,189),P('sofa',390,242),P('plant',535,309)]],
 ['dog','home-02',['#eed1a3','#6b7d9a','#fbefd6'],'visits',[P('ball',113,280),P('sofa',389,243),P('table',241,190),P('chair',255,244),P('poster',68,25)]],
 ['squirrel','home-03',['#bdd1a4','#7d6650','#fff0ca'],'music',[P('guitar',84,173),P('shelf',400,115),P('clock',287,27,{solid:false}),P('piano',442,268),P('basket',148,277)]],
 ['cat','home-04',['#e9bdac','#9d4c50','#fff0cd'],'cooking',[P('stove',492,149),P('sink',412,149),P('shelf',398,96),P('dish',298,208),P('table',226,242)]],
 ['camel','home-05',['#e5c4a0','#a37158','#f8e9c7'],'journeys',[P('map',400,25,{solid:false}),P('suitcase',90,269),P('globe',459,195),P('poster',80,25),P('chair',256,266)]],
 ['goat','home-06',['#d6c6d9','#786b86','#fff1dd'],'stories',[P('sofa',390,236),P('bookcase',66,110),P('lamp',366,235),P('table',208,226),P('poster',422,25)]],
 ['butterfly','home-07',['#f2cbd8','#9b6b9b','#fff5d5'],'plans',[P('desk',405,212),P('board',382,26,{solid:false}),P('plant',88,222),P('plant',523,277),P('star',134,35,{solid:false})]],
 ['otter','home-08',['#afd9d7','#427f8b','#f4eacb'],'stories',[P('bookcase',60,106),P('film',209,245),P('sofa',384,252),P('lamp',489,204),P('poster',398,25)]],
 ['beaver','home-09',['#ceb5a2','#765a50','#f3e8cb'],'repairs',[P('tools',408,96),P('desk',389,237),P('crate',86,291),P('machine',128,178),P('board',57,27,{solid:false})]],
 ['wolf','home-10',['#c2c8ca','#5e626a','#f7eacc'],'choices',[P('map',80,26,{solid:false}),P('desk',389,220),P('bookcase',57,125),P('chair',262,267),P('lamp',471,190)]],
 ['elephant','home-11',['#b7bdd3','#52607b','#f3e6cf'],'history',[P('bookcase',48,100),P('bookcase',151,100),P('desk',406,222),P('map',414,25,{solid:false}),P('globe',283,196)]],
 ['parrot','home-12',['#e7b6aa','#8f6677','#fff0d4'],'news',[P('board',379,27,{solid:false}),P('desk',393,237),P('letter',108,215),P('shelf',71,109),P('poster',112,25)]],
 ['octopus','home-13',['#c9bbdc','#6b5890','#f5e8d7'],'experiments',[P('machine',63,184),P('machine',491,217),P('tools',394,98),P('desk',228,237),P('board',54,25,{solid:false})]],
 ['raven','home-14',['#bec1ca','#4b4d65','#f5e8cf'],'debate',[P('sofa',390,232),P('chair',108,264),P('table',229,219),P('bookcase',63,100),P('board',419,25,{solid:false})]],
 ['owl','home-15',['#9eafce','#3d4469','#e9e9d8'],'astronomy',[P('telescope',395,177),P('bookcase',61,99),P('desk',228,231),P('star',408,30,{solid:false}),P('map',95,27,{solid:false})]],
 ['lexo','home-16',['#e8c19c','#ae7055','#fff0d5'],'welcome',[P('sofa',387,231),P('bookcase',60,110),P('map',83,25,{solid:false}),P('table',226,218),P('plant',534,306)]]
];
const homes=homeThemes.map(([who,lot,palette,theme,feature],index)=>room(`interior.${who}`,'home',lot,[who],palette,theme,[
 P('window',250,25),P('bed',70,213),P('rug',265,347),P('cushion',506,319,{solid:false}),...feature],
 {variant:index+1}));
// Gui, 16/12/2026: each shop has one new owner (species id; names/gender in src/lib/sanctuary/shop-owners.ts). The 15 residents are visitors, not owners.
const shopOwners={restaurant:'bear',cafe:'rooster',market:'giraffe',library:'mole',hotel:'fennec','hotel-room':'fennec',workshop:'badger',post:'pigeon',travel:'swallow',observatory:'dolphin'};
const ownedCommercial=commercial.map(r=>{const id=r.id.replace('interior.',''),o=shopOwners[id];if(!o)throw Error(`Shop owner missing for ${id}`);return {...r,owners:[o]};});
const manifest={schema:'lexorune.interiors.v1',coordinateSystem:'source-pixels',avatarRadius:11,
  companionSceneSlots:3,sourceMap:'../map/layout.json',rooms:[...ownedCommercial,...homes]};
writeFileSync(resolve(out,'rooms.json'),JSON.stringify(manifest,null,2)+'\n');
const shapes={
 table:'<ellipse cx="50" cy="63" rx="42" ry="11" fill="#654b50"/><rect x="12" y="25" width="76" height="34" rx="8" fill="#aa7456"/><path d="M16 31h68M20 50h60" stroke="#e9b879" stroke-width="3"/>',
 chair:'<path d="M20 8h60v25H20z" fill="#996253"/><rect x="15" y="31" width="70" height="35" rx="10" fill="#c28863"/><path d="M24 64v14m52-14v14" stroke="#564657" stroke-width="8"/>',
 counter:'<rect x="5" y="25" width="90" height="50" rx="5" fill="#785a61"/><rect x="2" y="13" width="96" height="18" rx="4" fill="#e6b781"/><path d="M28 34v35m44-35v35" stroke="#a37a71" stroke-width="3"/>',
 shelf:'<rect x="8" y="10" width="84" height="66" rx="5" fill="#72505a"/><path d="M12 32h76M12 55h76" stroke="#d7a878" stroke-width="6"/><path d="M21 15v15m13-15v15m18-15v15m16-15v15m8 10v12m-48-12v12" stroke="#d9d4a9" stroke-width="7"/>',
 bookcase:'<rect x="6" y="5" width="88" height="73" rx="5" fill="#62485a"/><path d="M9 29h82M9 54h82" stroke="#d0a578" stroke-width="5"/><path d="M17 10v17m10-17v17m12-17v17m13-17v17m12-17v17m16-17v17M20 34v17m14-17v17m12-17v17m18-17v17m12-17v17" stroke="#82b8b2" stroke-width="7"/>',
 sofa:'<rect x="4" y="20" width="92" height="49" rx="13" fill="#815e79"/><path d="M11 45h78M50 25v38" stroke="#dba9a5" stroke-width="5"/><rect x="8" y="63" width="84" height="13" rx="5" fill="#5b4b68"/>',
 plant:'<path d="M30 50h40l-7 27H37z" fill="#c98168"/><path d="M50 52C7 43 23 14 49 37 48 10 85 10 65 43 86 31 91 56 50 52" fill="#5e9579"/><path d="M50 20v38" stroke="#356d60" stroke-width="4"/>',
 lamp:'<path d="M50 15v57M30 72h40" stroke="#6e5062" stroke-width="6"/><path d="M27 29 36 7h28l9 22z" fill="#f2d492"/>',
 rug:'<rect x="5" y="9" width="90" height="62" rx="14" fill="#b27c8c"/><rect x="13" y="17" width="74" height="46" rx="12" fill="#e7c5a1"/><path d="M30 40q20-20 40 0-20 20-40 0" fill="none" stroke="#9b7185" stroke-width="4"/>',
 stove:'<rect x="9" y="14" width="82" height="62" rx="7" fill="#697480"/><rect x="17" y="43" width="66" height="27" rx="4" fill="#3e515f"/><circle cx="30" cy="29" r="9" fill="#bd7071"/><circle cx="68" cy="29" r="9" fill="#bd7071"/>',
 sink:'<rect x="7" y="16" width="86" height="60" rx="8" fill="#c69b81"/><ellipse cx="50" cy="40" rx="34" ry="22" fill="#8ac0c3"/><path d="M50 7q13 0 13 14" fill="none" stroke="#6d707c" stroke-width="6"/>',
 fridge:'<rect x="15" y="3" width="70" height="75" rx="8" fill="#e5e3d3"/><path d="M18 45h64M28 22v13M28 54v14" stroke="#849da1" stroke-width="5"/>',
 coffee:'<rect x="8" y="12" width="84" height="64" rx="7" fill="#625671"/><rect x="18" y="21" width="64" height="22" rx="5" fill="#8ba8aa"/><path d="M27 53h44l-5 17H32z" fill="#f3d9b2"/><circle cx="76" cy="53" r="4" fill="#efbb8c"/>',
 piano:'<path d="M8 16h84v57H8z" fill="#52495f"/><path d="M14 30h72v24H14z" fill="#f7ead5"/><path d="M24 30v13m14-13v13m14-13v13m14-13v13m13-13v13" stroke="#403c4b" stroke-width="8"/>',
 basket:'<path d="M12 32h76L78 74H22z" fill="#b37a55"/><path d="M12 40h76M17 54h66M31 34v35m20-35v37m19-37v35" stroke="#e0aa76" stroke-width="4"/><path d="M29 33q21-38 42 0" fill="none" stroke="#795253" stroke-width="6"/>',
 crate:'<rect x="8" y="12" width="84" height="64" rx="3" fill="#a57354"/><path d="M13 18 87 70M87 18 13 70M8 34h84M8 58h84" stroke="#dfae7b" stroke-width="5"/>',
 register:'<rect x="12" y="33" width="76" height="42" rx="5" fill="#7f697d"/><rect x="21" y="10" width="58" height="30" rx="4" fill="#9fc5b8"/><path d="M23 56h54" stroke="#f1d4a8" stroke-width="7"/>',
 desk:'<rect x="5" y="25" width="90" height="16" rx="5" fill="#d3a273"/><rect x="11" y="40" width="78" height="34" rx="4" fill="#815c5d"/><path d="M47 42v30" stroke="#ba8c72" stroke-width="4"/>',
 bed:'<rect x="6" y="4" width="88" height="72" rx="8" fill="#775d69"/><rect x="11" y="9" width="78" height="62" rx="6" fill="#dcc5a9"/><rect x="16" y="11" width="68" height="19" rx="6" fill="#f6e8cd"/><path d="M16 35h68v29H16z" fill="#9eb4b6"/>',
 telescope:'<path d="m14 23 63-17 8 19-64 20z" fill="#a2bac5" stroke="#514d67" stroke-width="4"/><circle cx="79" cy="16" r="11" fill="#ddc187"/><path d="M52 39 34 74m18-35 22 35m-22-35v35" stroke="#765c69" stroke-width="6"/>',
 map:'<path d="M9 8 36 15 63 8 91 15v59l-28-7-27 7-27-7z" fill="#f0d7a5" stroke="#966e68" stroke-width="4"/><path d="M36 15v59M63 8v59M17 52q24-29 48-18t15 16" fill="none" stroke="#5d9bb2" stroke-width="5"/><circle cx="68" cy="55" r="5" fill="#bb6e6c"/>',
 board:'<rect x="5" y="5" width="90" height="70" rx="5" fill="#805c5f"/><rect x="11" y="11" width="78" height="58" fill="#658687"/><path d="m20 32 23-8 16 15 21-7M20 52h26m9 0h19" stroke="#f0d7aa" stroke-width="4"/>',
 easel:'<path d="M50 5 20 76m30-71 30 71m-60-8h60" stroke="#795664" stroke-width="6"/><rect x="24" y="12" width="52" height="47" fill="#f2d9b2"/><circle cx="49" cy="31" r="10" fill="#df9d8b"/>',
 tools:'<rect x="4" y="12" width="92" height="64" rx="6" fill="#a37a6c"/><path d="M24 22v46m23-46v46m23-46v46" stroke="#e2b583" stroke-width="3"/><path d="M18 34h12m10 4h15m10-5h10M46 51v17" stroke="#607985" stroke-width="8"/>',
 machine:'<rect x="8" y="22" width="84" height="54" rx="8" fill="#6b7b85"/><circle cx="32" cy="48" r="17" fill="#b6c8b3"/><circle cx="70" cy="40" r="10" fill="#e1ab76"/><path d="M15 12h72" stroke="#5a516b" stroke-width="7"/>',
 parcel:'<rect x="12" y="9" width="76" height="66" rx="3" fill="#c18f62"/><path d="M50 9v66M12 38h76" stroke="#f0ca91" stroke-width="7"/><path d="M58 48h20v15H58z" fill="#f5e4c9"/>',
 letter:'<rect x="9" y="15" width="82" height="57" rx="3" fill="#f6e5c7"/><path d="m10 18 40 31 40-31" fill="none" stroke="#b58e85" stroke-width="4"/><circle cx="50" cy="46" r="7" fill="#b97e82"/>',
 suitcase:'<rect x="13" y="22" width="74" height="53" rx="8" fill="#a66c64"/><path d="M36 22V10h28v12M25 28v40m50-40v40" fill="none" stroke="#ead0a5" stroke-width="6"/>',
 globe:'<circle cx="50" cy="36" r="28" fill="#77adb2" stroke="#567083" stroke-width="4"/><path d="M27 29q10-14 20-7l7 16 17 10-12 11-16-9-13 3" fill="#a4bc87"/><path d="M50 65v11M30 76h40" stroke="#705e72" stroke-width="5"/>',
 dish:'<ellipse cx="50" cy="48" rx="38" ry="25" fill="#f7e6cc" stroke="#bfa994" stroke-width="5"/><circle cx="50" cy="45" r="14" fill="#d0906e"/><path d="M34 29q10-10 22 1" stroke="#6c9e76" stroke-width="5"/>',
 cup:'<path d="M20 22h52l-7 45H27z" fill="#f6debe"/><path d="M70 30q26-6 15 21-5 9-17 5" fill="none" stroke="#f6debe" stroke-width="7"/><path d="M30 28h33" stroke="#b8816c" stroke-width="5"/>',
 fruit:'<circle cx="31" cy="50" r="17" fill="#da7772"/><circle cx="64" cy="49" r="17" fill="#e4b274"/><path d="M30 34q5-13 14-9m20 9q6-13 14-8" stroke="#6f9c77" stroke-width="6"/>',
 key:'<circle cx="28" cy="35" r="14" fill="none" stroke="#dfbe83" stroke-width="9"/><path d="M39 44 77 70m-17-10 10-10m1 19 10-10" stroke="#dfbe83" stroke-width="9"/>',
 film:'<rect x="14" y="14" width="72" height="60" rx="5" fill="#5b5870"/><path d="M20 25h60M20 63h60" stroke="#f0c897" stroke-width="6"/><path d="m43 32 25 15-25 14z" fill="#e0bb9c"/>',
 ball:'<circle cx="50" cy="44" r="32" fill="#e3ae75"/><path d="M20 28q32 12 60 0M50 13v63" fill="none" stroke="#846b7b" stroke-width="5"/>',
 clock:'<circle cx="50" cy="41" r="32" fill="#f0d9b6" stroke="#825b64" stroke-width="6"/><path d="M50 19v22l15 9" fill="none" stroke="#745c6d" stroke-width="6"/>',
 guitar:'<path d="M55 8v40M35 42q-30 6-16 29 10 14 25-2 14 17 25 2 11-23-15-29z" fill="#c78e65" stroke="#735368" stroke-width="4"/><circle cx="44" cy="55" r="8" fill="#75576c"/>',
 star:'<path d="m50 6 11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#f4d294" stroke="#a88884" stroke-width="4"/>',
 window:'<rect x="6" y="5" width="88" height="70" rx="4" fill="#685c76"/><rect x="12" y="11" width="76" height="58" fill="#9bcdd1"/><path d="M50 10v60M12 40h76" stroke="#f2dcba" stroke-width="7"/>',
 curtain:'<path d="M6 4h88v14H6z" fill="#715d7d"/><path d="M9 15q14 15 5 50l20 2q-8-28 1-51m57 0q-14 15-5 50l-20 2q8-28-1-51" fill="#c89394"/>',
 poster:'<rect x="11" y="7" width="78" height="67" fill="#e9cb9d" stroke="#76586a" stroke-width="5"/><path d="M18 62 43 32l17 15 17-28" fill="none" stroke="#7aa9a2" stroke-width="7"/>',
 cushion:'<rect x="14" y="17" width="72" height="53" rx="16" fill="#d3a3a1"/><path d="M50 25v37M25 44h50" stroke="#f0d7ba" stroke-width="4"/>'
};
const svg=`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${Object.entries(shapes).map(([id,body])=>`<symbol id="${id}" viewBox="0 0 100 80">${body}</symbol>`).join('')}</defs></svg>`;
if(Object.keys(shapes).length!==Object.keys(props).length)throw Error('Furniture atlas mismatch');
writeFileSync(resolve(out,'furniture.svg'),svg+'\n');
console.log(`Generated ${manifest.rooms.length} rooms, ${manifest.rooms.reduce((n,r)=>n+r.objects.length,0)} objects.`);

