
const REDUCED=false, W=1280, H=720, FILM=window.FILM;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, f2 = v => Math.round(v * 100) / 100;
const EASE = { l: k => k, io: k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), o: k => 1 - Math.pow(1 - k, 3), s: k => (k < 1 ? 0 : 1) };
function track(keys) { return t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t1, v1, e] = keys[i], [t0, v0] = keys[i - 1]; if (t <= t1) return lerp(v0, v1, (EASE[e || "io"])((t - t0) / (t1 - t0))); } return keys[keys.length - 1][1]; }; }
const step = keys => t => { let v = keys[0][1]; for (const [k, x] of keys) if (t >= k) v = x; return v; };
const env = (t, a, b, r = .3, f = .3) => clamp((t - a) / r, 0, 1) * clamp((b - t) / f, 0, 1);
// ---------- cenas ----------
// cam: [z0,z1, cx0,cx1, cy0,cy1]
const SC = {
  S01: { bg: "village-square", cam: [1.02, 1.1, 640, 640, 380, 372], feet: 640, tint: null },
  S02: { bg: "village-street", cam: [1.16, 1.16, 470, 810, 380, 380], feet: 650, tint: null },
  S03: { bg: "living-room", cam: [1.0, 1.08, 640, 700, 380, 372], feet: 650, tint: null },
  S04: { bg: "kitchen", cam: [1.0, 1.08, 640, 700, 380, 372], feet: 650, tint: null },
  S05: { bg: "village-square", cam: [1.12, 1.0, 640, 640, 372, 380], feet: 650, tint: "#FFB45A" }
};
const SCENES = FILM.scenes.map(s => ({ ...s, key: s.id.slice(0, 3), ...SC[s.id.slice(0, 3)] }));
const CS = .74; // escala dos personagens

// ---------- roteiro de movimento por ator ----------
// x(t): posição dos pés; view(t) quando parado; gestos: lista de eventos
const X = {
  lexo: track([[0, -160], [0.4, -160], [3.6, 520, "o"], [20.4, 520], [20.41, -170], [20.6, -170], [23.5, 430, "o"], [28.6, 430], [31.9, 1560, "io"], [32, -500], [51, -500], [51.01, -500], [62.5, -500], [62.51, 640], [69, 640]]),
  oliver: track([[0, -330], [0.9, -330], [4.0, 270, "o"], [20.4, 270], [20.41, -40], [20.6, -40], [23.6, 640, "o"], [27.5, 640], [28.8, 640], [31.9, 1560, "io"], [32, 900], [32.01, 900], [37, 900], [51, 900], [51.01, 900], [62.5, 900], [62.51, 830], [69, 830]]),
  charlie: track([[0, 1500], [5.5, 1500], [8.1, 900, "o"], [20.4, 900], [20.41, 470], [20.6, 470], [23.4, 920, "o"], [28.9, 920], [31.9, 1560, "io"], [32, 380], [46, 380], [51, 380], [51.01, 1110], [56.5, 1110], [58.6, 780, "io"], [62.5, 780], [62.51, 450], [69, 450]])
};
const FACE = { // quando parado (não andando): front | left | right
  lexo:    step([[0, "right"], [3.7, "front"], [20.4, "right"], [23.6, "front"], [28.5, "front"], [32, "front"], [51, "right"], [62.5, "front"]]),
  oliver:  step([[0, "right"], [4.2, "right"], [8.3, "right"], [20.4, "right"], [23.7, "front"], [32, "left"], [51, "right"], [58.6, "front"], [62.5, "front"]]),
  charlie: step([[0, "left"], [8.2, "front"], [11.2, "left"], [20.4, "right"], [23.5, "left"], [26.4, "front"], [28.6, "right"], [32, "front"], [51, "left"], [58.7, "front"], [62.5, "front"]])
};
const BASEEXPR = {
  lexo:    step([[0, "happy"], [62.5, "happy"]]),
  oliver:  step([[0, "curious"], [3.5, "surprised"], [6.5, "curious"], [8.2, "neutral"], [13.8, "happy"], [17.9, "neutral"], [23.7, "curious"], [26.5, "neutral"], [28.2, "happy"], [32, "neutral"], [37.7, "curious"], [40.8, "surprised"], [41.7, "happy"], [43.7, "neutral"], [47.0, "happy"], [51, "neutral"], [55.7, "neutral"], [58.4, "thinking"], [59.5, "happy"], [62.5, "happy"]]),
  charlie: step([[0, "neutral"], [5.4, "happy"], [11.3, "curious"], [13.8, "happy"], [23.4, "neutral"], [26.4, "happy"], [32, "happy"], [43.7, "happy"], [51, "curious"], [55.7, "happy"], [62.5, "happy"]])
};
// eventos de pose: {a,b, type, ...}
const EV = {
  lexo: [{ a: 3.7, b: 6.0, type: "open" }, { a: 63.9, b: 66.8, type: "pointBoth" }, { a: 67.2, b: 68.8, type: "wave", arm: "R" }],
  oliver: [
    { a: 13.7, b: 15.6, type: "raise", arm: "R", ang: 50 }, { a: 16.4, b: 18.2, type: "nod" }, { a: 23.6, b: 26.0, type: "look" },
    { a: 36.3, b: 37.7, type: "reach", arm: "R" }, { a: 37.7, b: 39.4, type: "holdBook" }, { a: 46.0, b: 47.0, type: "reach", arm: "R" },
    { a: 54.5, b: 59.4, type: "stir", arm: "R" }, { a: 57.0, b: 58.4, type: "steer" }, { a: 62.7, b: 66.8, type: "wave", arm: "R", slow: true }
  ],
  charlie: [
    { a: 8.3, b: 10.4, type: "hand", arm: "L" }, { a: 11.3, b: 12.8, type: "tilt" }, { a: 26.4, b: 28.2, type: "shrug" },
    { a: 33.8, b: 36.0, type: "point", arm: "R", ang: 78 }, { a: 40.6, b: 42.6, type: "point", arm: "R", ang: 78 },
    { a: 43.6, b: 45.8, type: "point", arm: "L", ang: 78 }, { a: 47.0, b: 49.0, type: "point", arm: "R", ang: 78 },
    { a: 53.0, b: 54.6, type: "tilt" }, { a: 59.3, b: 61.2, type: "hand" }, { a: 62.7, b: 66.8, type: "wave", arm: "L", slow: true }
  ]
};
// ator parado em cena sem dados (fora da tela): invisível
const VIS = { lexo: [0, 69], oliver: [0, 69], charlie: [0, 69] };

// ---------- poses ----------
function poseAt(key, t, view) {
  const p = { armL: 0, armR: 0, legL: 0, legR: 0, head: 0, bob: 0, tail: 0, earL: 0, earR: 0 }, flags = {};
  for (const e of EV[key]) {
    if (t < e.a - .01 || t > e.b + .01) continue;
    const k = env(t, e.a, e.b, .35, .35), s = t - e.a, sF = view === "left" ? 1 : view === "right" ? -1 : (e.arm === "L" ? 1 : -1);
    switch (e.type) {
      case "open": p.armL += 55 * k; p.armR -= 55 * k; p.head -= 4 * k; break;
      case "pointBoth": p.armL += 70 * k; p.armR -= 70 * k; break;
      case "wave": { const w = Math.sin(s * (e.slow ? 6 : 9)) * 14; if (e.arm === "R") p.armR = -(120 * k) + w * k; else p.armL = 120 * k + w * k; break; }
      case "raise": if (e.arm === "R") p.armR += sF * e.ang * k; else p.armL += sF * e.ang * k; break;
      case "point": if (e.arm === "R") p.armR += sF * e.ang * k; else p.armL += sF * e.ang * k; p.head += 6 * k; flags.point = e.arm; break;
      case "hand": p.armL += 38 * k; p.armR -= 12 * k; p.bob -= 3 * k; break; // gesto de apresentação
      case "tilt": p.head += 12 * k * (key === "charlie" ? 1 : -1); break;
      case "nod": p.head += Math.sin(s * 9) * 7 * k; break;
      case "look": p.head += Math.sin(s * 3.6) * 16 * k; break;
      case "shrug": p.armL += 28 * k; p.armR -= 28 * k; p.bob -= 7 * k; p.head += 6 * k; break;
      case "reach": p.armR += sF * 62 * k; flags.reach = k; break;
      case "holdBook": p.armR += sF * 48 * k; flags.hold = k; break;
      case "stir": p.armR += sF * (40 + Math.sin(s * 7) * 12) * k; break;
      case "steer": p.armL += (35 + Math.sin(s * 8) * 14) * k; p.armR -= (35 - Math.sin(s * 8) * 14) * k; break;
      case "shoulder": p.armR += sF * 62 * k; p.head += 5 * k; break;
    }
  }
  return { p, flags };
}


// ---------- renderizador raster (Canvas 2D) ----------
const SHARED="/assets/films/_shared/", BG={};
const IDS={lexo:"lexo",oliver:"oliver",charlie:"charlie"}, SCALE={lexo:.80,oliver:.70,charlie:.78}, ACT={};
const EXPR={neutral:{eyes:"open",brows:"neutral",mouth:"closed"},happy:{eyes:"open",brows:"happy",mouth:"smile"},curious:{eyes:"open",brows:"concerned",mouth:"closed"},surprised:{eyes:"wide",brows:"scared",mouth:"oh"},thinking:{eyes:"narrow",brows:"concerned",mouth:"closed"}};
const VIS_MAP={a:"ah",e:"ee",i:"ee",o:"oh",u:"oh",á:"ah",é:"ee",í:"ee",ó:"oh",ú:"oh"};
function mouthSeq(text){const s=[];for(const ch of text.toLowerCase()){if(VIS_MAP[ch])s.push(VIS_MAP[ch]);else if("mbp ".includes(ch)&&s[s.length-1]!=="closed")s.push("closed");}return s.length?s:["ah"];}
const SEQ={};const seqOf=l=>SEQ[l.id]||(SEQ[l.id]=mouthSeq(l.en));
const activeLine=(k,t)=>FILM.lines.find(l=>l.speaker===k&&t>=l.start&&t<=l.end);
const loadImg=async u=>{const i=new Image();i.src=u;await i.decode();return i;};
const OBJ={map:["village-study",0,[15,81,709,564]],book:["village-study",1,[0,116,724,530]],backpack:["village-study",2,[0,63,714,585]],chair:["village-home",0,[159,16,468,697]],pot:["village-home",1,[40,154,645,473]],spoon:["village-home",2,[102,33,565,651]]};
const TABLE={backLegs:[0,0,724,724],top:[724,0,724,724],frontLegs:[1448,0,724,724]};
let ctx,IM={};
async function init(canvas){
  canvas.width=W;canvas.height=H;ctx=canvas.getContext("2d");
  await Promise.all(["village-square","living-room","village-street","kitchen"].map(async n=>BG[n]=await loadImg(`${SHARED}backgrounds/${n}/raster/plate.png`)));
  for(const n of["village-study","village-home"])IM[n]=await loadImg(`${SHARED}objects/raster/${n}.png`);
  IM.table=await loadImg(`${SHARED}furniture/wooden-table/raster/parts.png`);
  await Promise.all(Object.keys(IDS).map(async k=>ACT[k]=await RasterActor.load(IDS[k])));
  window.READY=true;
}
function obj(name,cx,by,h,rot=0){ // base-centro em (cx,by), altura h
  const [f,cell,[x,y,w,hh]]=OBJ[name],s=h/hh,sx=cell*724+x;
  ctx.save();ctx.translate(cx,by);ctx.rotate(rot*Math.PI/180);ctx.drawImage(IM[f],sx,y,w,hh,-w*s/2,-h,w*s,h);ctx.restore();
}
function objC(name,cx,cy,h,rot=0){const [,,[,,w,hh]]=OBJ[name];obj(name,cx,cy+h/2,h,rot);}
const TS=.48,TOX=486,TOY=379; // mesa: origem da célula em tela
const TOPUP=90*TS;function tablePart(k,dy=0){const [sx,sy,sw,sh]=TABLE[k];ctx.drawImage(IM.table,sx,sy,sw,sh,TOX,TOY+dy,sw*TS,sh*TS);}
function star(x,y,r,a){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle="rgba(255,236,150,.95)";ctx.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.3:r;const th=i*Math.PI/4;ctx.lineTo(Math.cos(th)*rr,Math.sin(th)*rr);}ctx.closePath();ctx.fill();ctx.restore();}
function sparkle(ms,x,y,s){if(ms<0||ms>560)return;const k=ms/560;for(let i=0;i<5;i++){const a=i*1.26+k*2,d=18+k*34;star(x+Math.cos(a)*d*s,y+Math.sin(a)*d*s-k*10,(9-k*6)*s*(1-k*.4),a);}}
function puff(ms,x,y,s){if(ms<0||ms>700)return;const k=ms/700;ctx.save();ctx.fillStyle=`rgba(255,250,240,${.7*(1-k)})`;for(let i=0;i<6;i++){const a=i*1.05;ctx.beginPath();ctx.arc(x+Math.cos(a)*(10+k*40)*s,y+Math.sin(a)*(5+k*14)*s-k*14,(10+k*14)*s,0,7);ctx.fill();}ctx.restore();}
function steam(ms,x,y){ctx.save();for(let i=0;i<4;i++){const k=((ms/1400)+i/4)%1;ctx.fillStyle=`rgba(255,255,255,${.5*(1-k)})`;ctx.beginPath();ctx.ellipse(x+Math.sin(k*6+i*2)*14,y-k*90,12+k*10,16+k*10,0,0,7);ctx.fill();}ctx.restore();}
const wrap=(txt,max)=>{const w=txt.split(" "),L=[];let c="";for(const x of w){if(ctx.measureText(c+" "+x).width>max&&c){L.push(c);c=x;}else c=c?c+" "+x:x;}L.push(c);return L;};
function caption(t){
  const l=FILM.lines.find(l=>t>=l.start&&t<=l.end+.25);if(!l)return;
  const sp=FILM.speakers[l.speaker];ctx.save();ctx.font="600 30px sans-serif";ctx.textAlign="center";
  const lines=wrap(l.en,900),h=lines.length*38+16,wd=Math.max(...lines.map(s=>ctx.measureText(s).width))+44,y=H-34-h;
  ctx.fillStyle="rgba(20,14,12,.66)";ctx.beginPath();ctx.roundRect(W/2-wd/2,y,wd,h,14);ctx.fill();
  ctx.fillStyle=sp.color;ctx.fillRect(W/2-wd/2,y+10,5,h-20);
  ctx.fillStyle="#fff";lines.forEach((s,i)=>ctx.fillText(s,W/2+4,y+36+i*38));ctx.restore();
}
const MO={ah:[.95,0],oh:[.7,-1],ee:[.35,1],closed:[0,0],smile:[.3,1]};
const state={};
function actor(sc,key,t){
  const x=X[key](t),dx=X[key](t+.05)-X[key](t-.05),speed=Math.abs(dx)/.1,moving=speed>12,view=moving?(dx<0?"left":"right"):FACE[key](t);
  const {p,flags}=poseAt(key,t,"front"),walk=clamp(speed/120,0,1),ph=x/36,lsw=Math.sin(ph)*22*walk,asw=Math.sin(ph)*12*walk;
  const idle=Math.sin(t*2.1+key.length)*1.4,bob=(-Math.abs(Math.sin(ph))*7*walk+idle)+p.bob;
  const ex=EXPR[BASEEXPR[key](t)]||EXPR.neutral,line=activeLine(key,t);
  const blink=((t+key.length*.7)%3.8<.13)&&ex.eyes!=="wide";
  let mouth=ex.mouth;if(line){const seq=seqOf(line),i=Math.min(seq.length-1,Math.floor((t-line.start)/(line.end-line.start+.0001)*seq.length));mouth=seq[i];}
  const pose={armL:p.armL+asw,armR:p.armR-asw,legL:lsw,legR:-lsw,head:p.head,tail:Math.sin(t*(key==="charlie"?9:4)+1)*(key==="charlie"?10:3),armLFront:Math.abs(p.armL+asw)>25,armRFront:Math.abs(p.armR-asw)>25,mouthOpen:line?MO[mouth][0]:null,mouthWide:line?MO[mouth][1]:0,eyes:blink?"blink":ex.eyes,brows:ex.brows,mouth};
  // braço levantado cobre o rosto? em gestos de aceno/aponta o braço fica atrás da cabeça
  const A=ACT[key],s=SCALE[key],y=sc.feet+bob*s,face=(view==="left"?-1:1);
  const hand=side=>{const h=A.hand(side,pose);return[x+h[0]*s,y+h[1]*s];};
  state[key]={x,y,hand,s};
  if(x<-260||x>1540)return;
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);A.draw(ctx,pose);ctx.restore();
}
function render(t){
  t=clamp(t,0,FILM.duration);const sc=SCENES.find(s=>t<s.end)||SCENES[SCENES.length-1];
  const k=EASE.io(clamp((t-sc.start)/(sc.end-sc.start),0,1)),cam=sc.cam;
  const z=lerp(cam[0],cam[1],k);let cx=lerp(cam[2],cam[3],k),cy=lerp(cam[4],cam[5],k);
  cx=clamp(cx,640/z,W-640/z);cy=clamp(cy,360/z,H-360/z);
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#2B1E1E";ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-cx,-cy);
  const bg=BG[sc.bg];ctx.drawImage(bg,0,0,bg.width,bg.height,0,0,W,H);
  const props={};
  // atores primeiro (estado), desenhados na ordem certa por cena
  const order=["lexo","oliver","charlie"],drawActors=()=>{for(const kk of order)actor(sc,kk,t);};
  if(sc.key==="S01"){
    drawActors();
    const h=state.oliver.hand("R"),show=t>13.4&&t<18.4;if(show)objC("map",h[0]+16,h[1]-14,96,-poseAt("oliver",t,"front").p.armR*.15);
    puff((t-8.0)*1000,state.charlie.x,sc.feet-20,1.1);
  }else if(sc.key==="S02"){drawActors();}
  else if(sc.key==="S03"){
    obj("chair",190,658,235);obj("backpack",262,654,92);
    tablePart("backLegs");tablePart("frontLegs");tablePart("top",-TOPUP);
    const tb={x:TOX+362*TS,y:TOY+382*TS-TOPUP},held=t>=37.0&&t<46.2,lift=clamp((t-36.3)/.8,0,1);
    const drawBook=()=>{let bx=tb.x,by=tb.y-6*Math.sin(lift*Math.PI);if(held||t>=37){}
      const hand=state.oliver.hand("R");
      if(held){const w=clamp((t-37.0)/.5,0,1);bx=lerp(tb.x,hand[0]-6,EASE.o(w));by=lerp(tb.y,hand[1]-8,EASE.o(w));if(t>45.6){const u=clamp((t-45.6)/.6,0,1);bx=lerp(hand[0]-6,tb.x,EASE.io(u));by=lerp(hand[1]-8,tb.y,EASE.io(u));}}
      objC("book",bx,by,held?78:64);};
    if(held){drawActors();drawBook();}else{drawBook2();drawActors();}
    function drawBook2(){objC("book",tb.x,tb.y-6*Math.sin(lift*Math.PI),64);}
    sparkle((t-40.9)*1000,state.oliver.x-20,sc.feet-330,1);
  }else if(sc.key==="S04"){
    drawActors();
    const h=state.oliver.hand("R"),st=env(t,54.5,59.4,.35,.35),PX=state.oliver.x+95;
    obj("pot",PX,656,120);
    if(st>.02)obj("spoon",h[0]+4,h[1]+70,125,-8-Math.sin(t*7)*10);
    if(t>51.5)steam((t-51.5)*1000,PX,520);
  }else if(sc.key==="S05"){
    drawActors();sparkle(((t-64.4)*1000)%560,state.lexo.x-30,sc.feet-340,1.2);sparkle(((t-66.2)*1000)%560,state.oliver.x+30,sc.feet-310,1);
  }
  ctx.restore();
  if(sc.tint){ctx.fillStyle=`rgba(255,180,90,${.16*(sc.key==="S05"?clamp((t-62.5)/1.2,0,1):1)})`;ctx.fillRect(0,0,W,H);}
  let fo=clamp(1-t/.6,0,1)+clamp((t-67.7)/1.2,0,1);for(const s of SCENES.slice(1)){const d=Math.abs(t-s.start);if(d<.35)fo=Math.max(fo,1-d/.35);}
  if(fo>0){ctx.fillStyle=(t>60&&t>67)||t<1?`rgba(43,30,30,${Math.min(1,fo)})`:`rgba(255,246,230,${Math.min(1,fo)})`;ctx.fillRect(0,0,W,H);}
  caption(t);
}
window.RasterFilm={init,render,duration:FILM.duration};
