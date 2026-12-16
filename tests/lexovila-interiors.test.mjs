import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const root=new URL('../public/worlds/02-village/lexovila/',import.meta.url);
const map=JSON.parse(readFileSync(process.env.LEXOVILA_LAYOUT_FIXTURE||new URL('map/layout.json',root)));
const data=JSON.parse(readFileSync(new URL('interiors/rooms.json',root)));
const facades=JSON.parse(readFileSync(new URL('buildings/facades.json',root)));
const lots=new Map(map.lots.map(l=>[l.id,l]));
const stand=(r,x,y)=>{const [a,b,w,h]=r.walkable,R=data.avatarRadius;
 return x-R>=a&&x+R<=a+w&&y-R>=b&&y+R<=b+h&&!r.collisions.some(c=>{const [cx,cy,cw,ch]=c.rect;return x+R>cx&&x-R<cx+cw&&y+R>cy&&y-R<cy+ch});};

test('every existing lot has a stable, accessible interior without rewriting map v1',()=>{
 assert.equal(map.version,1);assert.equal(data.schema,'lexorune.interiors.v1');
 const required=map.lots.filter(l=>l.kind==='home'||l.kind==='establishment');
 for(const lot of required){assert(data.rooms.some(r=>r.lot===lot.id&&r.id===lot.interior),lot.id)}
 assert.equal(data.rooms.length,required.length+1);
 assert.equal(new Set(data.rooms.map(r=>r.id)).size,data.rooms.length);
 for(const r of data.rooms){assert(lots.has(r.lot),r.id);assert(stand(r,r.entry.x,r.entry.y),r.id+' entry');
  assert.equal(r.exit.toLot,r.lot);assert(r.npcSlots.length>=3);
  for(const p of r.npcSlots)assert(stand(r,p.x,p.y),p.id);
  const ids=new Set(r.objects.map(o=>o.id));assert.equal(ids.size,r.objects.length);
  for(const a of r.anchors){assert(ids.has(a.object),a.id);assert(stand(r,a.at.x,a.at.y),a.id)}
  for(const o of r.objects.filter(o=>o.solid))assert(r.collisions.some(c=>c.id===o.id),o.id);
 }
});

test('room entries reach NPC positions and a front approach to each interaction',()=>{
 for(const r of data.rooms){const step=8,cols=Math.floor(580/step),rows=Math.floor(328/step);
  const cell=(x,y)=>[Math.round((x-30)/step),Math.round((y-86)/step)];
  const key=(a,b)=>a+','+b;const [sx,sy]=cell(r.entry.x,r.entry.y),queue=[[sx,sy]],seen=new Set([key(sx,sy)]);
  for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(nx<0||ny<0||nx>cols||ny>rows||seen.has(k)||!stand(r,30+nx*step,86+ny*step))continue;seen.add(k);queue.push([nx,ny])}}
  for(const p of [...r.npcSlots,...r.anchors.map(a=>a.at)]){const [x,y]=cell(p.x,p.y);assert([...[-1,0,1].flatMap(dx=>[-1,0,1].map(dy=>key(x+dx,y+dy)))].some(k=>seen.has(k)),`${r.id}: unreachable ${p.id||p.x+','+p.y}`)}
 }
});

test('nine text-free facades align with the current exterior lots and rock art preserves blocker IDs',()=>{
 assert.equal(facades.schema,'lexorune.facades.v1');assert.equal(facades.facades.length,9);
 for(const f of facades.facades){const lot=lots.get(f.lot);assert(lot&&lot.kind==='establishment');assert.deepEqual(f.rect,lot.rect);assert.deepEqual(f.door,lot.door);assert.deepEqual(f.front,lot.front);assert.equal(f.interior,lot.interior);
  const art=readFileSync(new URL(f.asset.replace('/worlds/02-village/lexovila/',''),root));assert(art.toString('ascii',0,4)==='RIFF'&&art.toString('ascii',8,12)==='WEBP'&&art.length<200_000,f.id);
 }
 assert(map.blockers.some(b=>b.id.startsWith('rock-')));
 assert(readFileSync(new URL('buildings/rock.svg',root),'utf8').includes('<svg'));
});

