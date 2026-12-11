window.LEXO_BASE=window.LEXO_BASE||"";
window.loadRig=async()=>{const rig=await(await fetch(window.LEXO_BASE+"rig.json")).json(),at={};await Promise.all(Object.entries(rig.atlases).map(async([n,a])=>{const i=new Image();i.src=window.LEXO_BASE+a.file;await i.decode();at[n]=i;}));const nz=new Image();nz.src=window.LEXO_BASE+"nose.png";await nz.decode();at.nose=nz;return {rig,at};};
// layout encaixado: [bbox no atlas, ponto de junta no atlas, junta no palco, escala, rotação base, espelho]
const L={
 tail:{bb:[762,436,261,211],j:[1000,505],at:[222,322],s:.5,r:-8,flip:1},
 legL:{bb:[111,407,148,264],j:[195,432],at:[184,328],s:.32,r:0},
 legR:{bb:[491,405,139,266],j:[552,432],at:[216,328],s:.32,r:0},
 body:{bb:[475,53,177,276],j:[563,314],at:[200,345],s:.55,r:0},
 armL:{bb:[794,87,187,213],j:[950,112],at:[171,240],s:.45,r:-26},
 armR:{bb:[1166,88,192,212],j:[1192,113],at:[229,240],s:.45,r:21},
 scarf:{bb:[1156,407,208,257],j:[1261,428],at:[200,210],s:.42,r:0}};
window.LEXO_HEAD_PIVOT=[200,222];
window.drawLexo=(ctx,R,p)=>{const {rig,at}=R,v=rig.views.front;
 const part=(id,deg)=>{const q=L[id],[bx,by,bw,bh]=q.bb;ctx.save();ctx.translate(...q.at);ctx.rotate((q.r+(deg||0))*Math.PI/180);if(q.flip)ctx.scale(-1,1);ctx.scale(q.s,q.s);ctx.drawImage(at.front,bx,by,bw,bh,bx-q.j[0],by-q.j[1],bw,bh);ctx.restore();};
 const sp=s=>{const [sx,sy,sw,sh]=s.sourceRect,[x,y,w,h]=s.targetRect;ctx.drawImage(at[s.atlas],sx,sy,sw,sh,x,y,w,h);};
 part("tail",p.tail);part("legL",p.legL);part("legR",p.legR);part("body");if(!p.armLFront)part("armL",p.armL);if(!p.armRFront)part("armR",p.armR);part("scarf");
 ctx.save();ctx.translate(...LEXO_HEAD_PIVOT);ctx.rotate((p.head||0)*Math.PI/180);ctx.translate(-LEXO_HEAD_PIVOT[0],-LEXO_HEAD_PIVOT[1]);sp(v.parts.head);
 const E=p.eyes||"open";for(const s of Object.values(v.face["eyes"+E[0].toUpperCase()+E.slice(1)]))sp(s);ctx.drawImage(at.nose,199.28,170.93,36.13,21.09);
 sp(v.face["brows-"+(p.brows||"neutral")]);if(p.mouthOpen!=null)vecMouth(ctx,p.mouthOpen,p.mouthWide||0);else sp(v.face["mouth-"+(p.mouth||"closed")]);ctx.restore();if(p.armLFront)part("armL",p.armL);if(p.armRFront)part("armR",p.armR);};

// Boca vetorial para fala: open 0..1 (abertura vinda do áudio/talkLevel), wide -1(O)..1(E)
window.vecMouth=(ctx,open,wide)=>{const cx=200,cy=207,w=17+wide*5,h=1+open*15;ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
 if(open<.04){ctx.strokeStyle="#6b3b26";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(cx-w*.9,cy-1);ctx.quadraticCurveTo(cx,cy+4,cx+w*.9,cy-1);ctx.stroke();ctx.restore();return;}
 ctx.beginPath();ctx.moveTo(cx-w,cy-1);ctx.quadraticCurveTo(cx,cy-3,cx+w,cy-1);ctx.quadraticCurveTo(cx+w*.6,cy+h+2,cx,cy+h+3);ctx.quadraticCurveTo(cx-w*.6,cy+h+2,cx-w,cy-1);ctx.closePath();
 ctx.fillStyle="#7a2a2e";ctx.fill();ctx.save();ctx.clip();ctx.fillStyle="#f08a86";ctx.beginPath();ctx.ellipse(cx,cy+h+3,w*.7,h*.55,0,0,7);ctx.fill();
 ctx.fillStyle="#fffaf0";ctx.fillRect(cx-w,cy-2,w*2,Math.min(3.2,h*.35));ctx.restore();
 ctx.strokeStyle="#6b3b26";ctx.lineWidth=1.7;ctx.stroke();ctx.restore();};
