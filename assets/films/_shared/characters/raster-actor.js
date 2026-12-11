/* Ator raster em camadas (Lexo, Oliver, Charlie): monta as peças dos rig.json num palco local 400x500.
 * Uso: const A = await RasterActor.load("lexo"); A.draw(ctx, {view:"front|left|right|back", head, armL, armR, legL, legR, tail,
 *      eyes:"open|blink|wide|narrow", brows:"neutral|happy|concerned|scared|angry", mouth:"closed|smile|ah|ee|oh|frown|grimace", armLFront, armRFront})
 * Camadas (trás→frente): rabo, pernas, corpo, braços, cachecol, cabeça (base, olhos, sobrancelhas, boca). Braço pode ir à frente da cabeça. */
(function(){
const BASE=(window.RASTER_CHAR_BASE||new URL("./",document.currentScript.src).href);
const cache={};
const load=async id=>{ if(cache[id])return cache[id];
  const dir=BASE+id+"/raster/";
  if(id!=="lexo"){const pup=await(await fetch(dir+"puppet.json")).json(),at={};
    await Promise.all(Object.entries(pup.atlases).map(async([n,f])=>{const i=new Image();i.src=dir+f;await i.decode();at[n]=i;}));
    return cache[id]={id,pup,at,height:pup.height,draw:(ctx,p)=>drawPup(cache[id],ctx,p),hand:(side,p)=>handOf(cache[id],side,p)};}
  const rig=await(await fetch(dir+"rig.json")).json(),at={};
  await Promise.all(Object.entries(rig.atlases).map(async([n,a])=>{const i=new Image();i.src=dir+a.file;await i.decode();at[n]=i;}));
  if(id==="lexo"){const nz=new Image();nz.src=dir+"nose.png";await nz.decode();at.nose=nz;}
  return cache[id]={id,rig,at,height:435,draw:(ctx,p)=>{ctx.save();ctx.translate(-200,-405);draw(cache[id],ctx,p);ctx.restore();},hand:(side,p)=>handOf(cache[id],side,p)};};
const sprite=(R,ctx,s)=>{if(!s)return;const [sx,sy,sw,sh]=s.sourceRect,[x,y,w,h]=s.targetRect;ctx.drawImage(R.at[s.atlas],sx,sy,sw,sh,x,y,w,h);};
const rot=(R,ctx,s,d)=>{if(!s)return;const [x,y]=s.pivot;ctx.save();ctx.translate(x,y);ctx.rotate((d||0)*Math.PI/180);ctx.translate(-x,-y);sprite(R,ctx,s);ctx.restore();};
// Lexo (frente): juntas encaixadas manualmente (rig.json solta as peças)
const LX={tail:{bb:[762,436,261,211],j:[1000,505],at:[222,322],s:.5,r:-8},legL:{bb:[111,407,148,264],j:[195,432],at:[184,328],s:.32,r:0},legR:{bb:[491,405,139,266],j:[552,432],at:[216,328],s:.32,r:0},body:{bb:[475,53,177,276],j:[563,314],at:[200,345],s:.55,r:0},armL:{bb:[794,87,187,213],j:[950,112],at:[171,240],s:.45,r:-26},armR:{bb:[1166,88,192,212],j:[1192,113],at:[229,240],s:.45,r:21},scarf:{bb:[1156,407,208,257],j:[1261,428],at:[200,210],s:.42,r:0}};
const lexoPart=(R,ctx,id,deg)=>{const q=LX[id],[bx,by,bw,bh]=q.bb;ctx.save();ctx.translate(...q.at);ctx.rotate((q.r+(deg||0))*Math.PI/180);ctx.scale(q.s,q.s);ctx.drawImage(R.at.front,bx,by,bw,bh,bx-q.j[0],by-q.j[1],bw,bh);ctx.restore();};
function faceDraw(R,ctx,v,p){ if(!v.face)return;
  const E=p.eyes||"open",ek="eyes"+E[0].toUpperCase()+E.slice(1);
  for(const s of Object.values(v.face[ek]||{}))sprite(R,ctx,s);
  if(R.id==="lexo"&&R.at.nose)ctx.drawImage(R.at.nose,199.28,170.93,36.13,21.09);
  sprite(R,ctx,v.face["brows-"+(p.brows||"neutral")]);
  if(R.id==="lexo"&&p.mouthOpen!=null)vecMouth(ctx,p.mouthOpen,p.mouthWide||0);else sprite(R,ctx,v.face["mouth-"+(p.mouth||"closed")]);}
function vecMouth(ctx,open,wide){const cx=200,cy=207,w=17+wide*5,h=1+open*15;ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
 if(open<.04){ctx.strokeStyle="#6b3b26";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(cx-w*.9,cy-1);ctx.quadraticCurveTo(cx,cy+4,cx+w*.9,cy-1);ctx.stroke();ctx.restore();return;}
 ctx.beginPath();ctx.moveTo(cx-w,cy-1);ctx.quadraticCurveTo(cx,cy-3,cx+w,cy-1);ctx.quadraticCurveTo(cx+w*.6,cy+h+2,cx,cy+h+3);ctx.quadraticCurveTo(cx-w*.6,cy+h+2,cx-w,cy-1);ctx.closePath();
 ctx.fillStyle="#7a2a2e";ctx.fill();ctx.save();ctx.clip();ctx.fillStyle="#f08a86";ctx.beginPath();ctx.ellipse(cx,cy+h+3,w*.7,h*.55,0,0,7);ctx.fill();ctx.fillStyle="#fffaf0";ctx.fillRect(cx-w,cy-2,w*2,Math.min(3.2,h*.35));ctx.restore();ctx.strokeStyle="#6b3b26";ctx.lineWidth=1.7;ctx.stroke();ctx.restore();}
function draw(R,ctx,p){const rig=R.rig,view=p.view||"front",v=rig.views[view];ctx.save();
 if(v.mirror){ctx.translate(400,0);ctx.scale(-1,1);}
 const lexoFront=R.id==="lexo"&&view==="front",hp=lexoFront?[200,222]:rig.headPivot;
 const P=id=>v.parts[id],part=(id,d)=>lexoFront?lexoPart(R,ctx,id,d):rot(R,ctx,P(id),d);
 const armsFront=view!=="back";
 if(view!=="back")part("tail",p.tail);
 part("legL",p.legL);part("legR",p.legR);part("body");
 if(view==="back")part("tail",p.tail);
 if(!p.armLFront)part("armL",p.armL);if(!p.armRFront)part("armR",p.armR);
 part("scarf");
 ctx.save();ctx.translate(...hp);ctx.rotate((p.head||0)*Math.PI/180);ctx.translate(-hp[0],-hp[1]);sprite(R,ctx,P("head"));faceDraw(R,ctx,v,p);ctx.restore();
 if(p.armLFront)part("armL",p.armL);if(p.armRFront)part("armR",p.armR);ctx.restore();}
function vecMouthPup(ctx,P,open,wide){const g=P.face.mouth.smile.dst,cx=g[0]+g[2]/2,cy=g[1]+g[3]*.5,w=g[2]*(.55+wide*.12),h=g[3]*(.08+open*.8);
 ctx.save();ctx.lineJoin="round";ctx.lineCap="round";ctx.strokeStyle="#4a2118";ctx.lineWidth=Math.max(2,g[2]*.05);
 if(open<.08){ctx.beginPath();ctx.moveTo(cx-w*.5,cy);ctx.quadraticCurveTo(cx,cy+g[3]*.12,cx+w*.5,cy);ctx.stroke();ctx.restore();return;}
 ctx.beginPath();ctx.moveTo(cx-w/2,cy-h*.2);ctx.quadraticCurveTo(cx,cy-h*.35,cx+w/2,cy-h*.2);ctx.quadraticCurveTo(cx+w*.42,cy+h,cx,cy+h*1.05);ctx.quadraticCurveTo(cx-w*.42,cy+h,cx-w/2,cy-h*.2);ctx.closePath();
 ctx.fillStyle="#6b2a22";ctx.fill();ctx.save();ctx.clip();ctx.fillStyle="#e87a7a";ctx.beginPath();ctx.ellipse(cx,cy+h*1.0,w*.3,h*.45,0,0,7);ctx.fill();ctx.restore();ctx.stroke();ctx.restore();}
function drawPup(R,ctx,p){const P=R.pup,ps={};for(const q of P.parts)ps[q.id]=q;
 const img=(q,s)=>{const [sx,sy,sw,sh]=s.src,[x,y,w,h]=s.dst;ctx.drawImage(R.at[q.atlas||"face"],sx,sy,sw,sh,x,y,w,h);};
 const part=(id,deg)=>{const q=ps[id],[px,py]=q.pivot;ctx.save();ctx.translate(px,py);ctx.rotate(((deg||0)+(q.rest||0))*Math.PI/180);ctx.translate(-px,-py);img(q,q);ctx.restore();};
 const face=(kind,name)=>{const g=P.face[kind][name]||P.face[kind][Object.keys(P.face[kind])[0]];if(g)img({atlas:"face"},g);};
 ctx.save();
 part("tail",p.tail);part("legL",p.legL);part("legR",p.legR);part("body");
 if(!p.armLFront)part("armL",p.armL);if(!p.armRFront)part("armR",p.armR);
 part("scarf");
 const hp=P.headPivot;ctx.save();ctx.translate(hp[0],hp[1]);ctx.rotate((p.head||0)*Math.PI/180);ctx.translate(-hp[0],-hp[1]);
 img({atlas:"face"},ps.head);face("eyes",p.eyes||"open");face("brows",p.brows||"neutral");if(p.mouthOpen!=null)vecMouthPup(ctx,P,p.mouthOpen,p.mouthWide||0);else face("mouth",p.mouth||"closed");{const n=P.nose,[sx,sy,sw,sh]=n.src,[x,y,w,h]=n.dst;ctx.drawImage(R.at.nose,sx,sy,sw,sh,x,y,w,h);}ctx.restore();
 if(p.armLFront)part("armL",p.armL);if(p.armRFront)part("armR",p.armR);ctx.restore();}
const rotv=(x,y,d)=>{const a=d*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c];};
function handOf(R,side,p){const deg=side==="R"?(p.armR||0):(p.armL||0),id=side==="R"?"armR":"armL";
 if(R.pup){const q=R.pup.parts.find(z=>z.id===id),[px,py]=q.pivot,d=q.dst,v=rotv(d[0]+d[2]/2-px,d[1]+d[3]*.9-py,deg+(q.rest||0));return [px+v[0],py+v[1]];}
 const q=LX[id],[bx,by,bw,bh]=q.bb,v=rotv((bx+bw/2-q.j[0])*q.s,(by+bh*.9-q.j[1])*q.s,q.r+deg);return [q.at[0]+v[0]-200,q.at[1]+v[1]-405];}
window.RasterActor={load,vecMouth,handOf};
})();
