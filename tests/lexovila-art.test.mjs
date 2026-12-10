import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';

const root=new URL('../public/lexovila/',import.meta.url);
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
 for(const path of Object.values(map.assets)){
  const target=new URL(path,new URL('map/layout.json',root));
  const bytes=readFileSync(target);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(statSync(target).size<400_000,path);
 }
 assert.equal(map.atlas.rabbit.columns*map.atlas.rabbit.cellWidth,1086);
 assert.equal(map.atlas.rabbit.rows*map.atlas.rabbit.cellHeight,1448);
 assert.equal(map.atlas.buildings.columns*map.atlas.buildings.cellWidth,map.size.width);
});

test('island spawn and object anchors are valid; houses have independent footprints',()=>{
 assert.equal(blocked(map.spawn.x,map.spawn.y),false);
 assert.equal(blocked(5,5),true);
 assert.equal(blocked(1363,528),true);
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
