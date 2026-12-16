import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';

const root=new URL('../public/worlds/02-village/lexovila/',import.meta.url);
const map=JSON.parse(readFileSync(new URL('map/layout.json',root),'utf8'));
const inside=(x,y,poly)=>{
 let yes=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;
 }
 return yes;
};
const blocked=(x,y)=>{
 if(!inside(x,y,map.walkablePolygon))return true;
 if(map.waterHoles.some(h=>((x-h.x)/h.rx)**2+((y-h.y)/h.ry)**2<1))return true;
 return map.objects.some(o=>{
  const f=o.footprint;if(!f)return false;
  return f.type==='circle'?Math.hypot(x-o.x-f.dx,y-o.y-f.dy)<f.r:
   x>o.x+f.dx&&x<o.x+f.dx+f.w&&y>o.y+f.dy&&y<o.y+f.dy+f.h;
 });
};

test('Lexovila assets are modular WebP resources with coherent atlas cells',()=>{
 for(const path of Object.values(map.assets).filter(path=>path.endsWith('.webp'))){
  const target=new URL(path,new URL('map/layout.json',root));
  const bytes=readFileSync(target);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(statSync(target).size<400_000,path);
 }
 assert.equal(map.atlas.rabbit.columns*map.atlas.rabbit.cellWidth,384);
 assert.equal(map.atlas.rabbit.rows*map.atlas.rabbit.cellHeight,512);
 assert.equal(map.atlas.buildings.columns*map.atlas.buildings.cellWidth,1536);
});

test('all 15 residents have distinct directional sprites and homes; side benches and mirrored trees remain separate objects',()=>{
 assert.equal(map.residents.length,15);
 const homes=map.objects.filter(o=>o.kind==='house');
 assert.equal(homes.length,16);
 assert.deepEqual(new Set(homes.map(o=>o.resident)).size,16);
 for(const r of map.residents){
  assert.equal(homes.filter(h=>h.id===r.home&&h.resident===r.id).length,1,r.id);
  if(r.id==='rabbit'){assert.ok(r.sprite.endsWith('rabbit.webp'));continue;}
  if(r.sprite.endsWith('.webp')){const w=readFileSync(new URL(r.sprite,new URL('map/layout.json',root)));assert.equal(w.toString('ascii',0,4),'RIFF');assert.equal(w.toString('ascii',8,12),'WEBP');continue;}
  if(r.id==='octopus'){
   assert.ok(r.sprite.endsWith('octopus.png'));
   const png=readFileSync(new URL(r.sprite,new URL('map/layout.json',root)));
   assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
   assert.equal(png.readUInt32BE(16),1086);
   assert.equal(png.readUInt32BE(20),1448);
   continue;
  }
  const svg=readFileSync(new URL(r.sprite,new URL('map/layout.json',root)),'utf8');
  assert.match(svg,/width="192" height="256"/);
  assert.equal((svg.match(/<g transform="translate\(/g)||[]).length,12,r.id);
  assert.ok(svg.length<25_000,r.id);
 }
 assert.equal(map.objects.filter(o=>o.sideBench).length,0);
 assert.ok(map.objects.some(o=>o.id.startsWith('tree-')&&o.mirror));
 assert.match(readFileSync(new URL(map.assets.benchSide,new URL('map/layout.json',root)),'utf8'),/^<svg/);
});

test('island spawn and object anchors are valid; houses have independent footprints',()=>{
 assert.equal(blocked(map.spawn.x,map.spawn.y),false);
 assert.equal(blocked(5,5),true);
 assert.equal(blocked(map.waterHoles[0].x,map.waterHoles[0].y),true);
 const houses=map.objects.filter(o=>o.kind==='house');
 assert.equal(houses.length,16);
 for(const o of map.objects)assert.ok(inside(o.x,o.y,map.walkablePolygon),o.id);
 for(const o of houses){
  assert.ok(o.door);
  assert.equal(blocked(o.x,o.y-15),true,o.id);
  assert.ok(inside(o.door.x,o.door.y+15,map.walkablePolygon),o.id);
 }
 for(let i=0;i<houses.length;i++)for(let j=i+1;j<houses.length;j++)
  assert.ok(Math.hypot(houses[i].x-houses[j].x,houses[i].y-houses[j].y)>=115,
   houses[i].id+' overlaps '+houses[j].id);
});

