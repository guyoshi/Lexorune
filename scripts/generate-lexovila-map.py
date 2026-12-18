#!/usr/bin/env python3
"""Gera a Lexovila ampliada (3072x2048): ground.svg temporario, layout.json e guia de lotes.
Uso: python3 scripts/generate-lexovila-map.py   (determinístico; preserva IDs home-01..home-16)
Arte de chão, pedras, falésias e cais são PLACEHOLDERS vetoriais para substituir por assets finais."""
import json,math,random,heapq,sys
import numpy as np
from shapely.geometry import Polygon,Point,box,LineString,MultiPolygon
from shapely.ops import unary_union
from shapely import contains_xy
K=4/3
W,H=4096,2736
rnd=random.Random(2612)
def cr(pts,closed=True,n=14):
    P=pts if not closed else pts
    out=[];m=len(P)
    rng=range(m) if closed else range(m-1)
    for i in rng:
        p0=P[(i-1)%m] if closed else P[max(i-1,0)];p1=P[i];p2=P[(i+1)%m] if closed else P[i+1];p3=P[(i+2)%m] if closed else P[min(i+2,m-1)]
        for k in range(n):
            t=k/n;t2=t*t;t3=t2*t
            out.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    if not closed:out.append(tuple(P[-1]))
    return out
coast_ctrl=[(430,430),(620,200),(900,150),(1150,100),(1420,110),(1700,90),(1980,120),(2230,110),(2500,160),(2780,250),(2900,470),(2800,700),(2900,880),(2850,1100),(2920,1300),(2820,1500),(2650,1640),(2450,1760),(2250,1850),(2060,1830),(1940,1740),(1800,1640),(1700,1560),(1560,1560),(1450,1650),(1380,1780),(1230,1870),(1000,1800),(780,1850),(560,1760),(370,1600),(250,1380),(310,1150),(210,920),(270,690),(380,520)]
from shapely import affinity
coast_ctrl=[(x*K,y*K) for x,y in coast_ctrl]
def wobble(pts,waves,seed):
    r=random.Random(seed);pts=list(pts);n=len(pts)
    seg=[math.hypot(pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]) for i in range(n)];tot=sum(seg);acc=0;out=[]
    ph=[r.uniform(0,6.28) for _ in waves]
    for i,(x,y) in enumerate(pts):
        a=pts[(i-1)%n];b=pts[(i+1)%n];tx,ty=b[0]-a[0],b[1]-a[1];L_=math.hypot(tx,ty) or 1;nx,ny=ty/L_,-tx/L_
        d=0
        for (amp,lam),f in zip(waves,ph):
            d+=amp*math.sin(2*math.pi*acc/lam+f)
        # trechos mais retos: modulação lenta da amplitude
        d*=.45+.55*abs(math.sin(2*math.pi*acc/1900+ph[0]))
        out.append((x+nx*d,y+ny*d));acc+=seg[i]
    return out
coast=Polygon(wobble(cr(coast_ctrl),[(44,760),(24,400)],7)).buffer(0)
SC=lambda g:affinity.scale(g,xfact=K,yfact=K,origin=(0,0))
# ---------- zonas naturais ----------
beach_zones=SC(unary_union([Point(1600,1700).buffer(300).intersection(box(1200,1500,2100,1950)),Point(560,1600).buffer(230),Point(330,1050).buffer(150),Point(2330,1800).buffer(230),Point(2900,1240).buffer(110)]))
cliff_area=SC(unary_union([Point(2800,300).buffer(200),Point(450,360).buffer(190),Point(2880,1520).buffer(150)]))
ring_outer=coast.buffer(-30);ring_inner=coast.buffer(-125)
cliff_ring=(ring_outer.difference(ring_inner)).intersection(cliff_area)
_in=coast.buffer(-62)
if isinstance(_in,MultiPolygon):_in=max(_in.geoms,key=lambda g:g.area)
grass=Polygon(wobble(list(_in.exterior.coords)[:-1],[(26,520),(12,260)],11)).buffer(0)
grass=grass.difference(beach_zones.intersection(coast.buffer(-0))).buffer(18).buffer(-18) if False else grass.difference(beach_zones.difference(coast.buffer(-210))).buffer(20).buffer(-20)
grass=grass.difference(cliff_ring).buffer(10).buffer(-10)
if isinstance(grass,MultiPolygon):grass=max(grass.geoms,key=lambda g:g.area)
# ---------- cais ----------
pier=SC(Polygon([(1608,1440),(1672,1440),(1672,1810),(1608,1810)]))
pier_end=SC(Polygon([(1545,1800),(1735,1800),(1735,1900),(1545,1900)]))
walk=unary_union([coast.buffer(-60).difference(cliff_ring.buffer(14)),pier,pier_end]).buffer(6).buffer(-6)
if isinstance(walk,MultiPolygon):walk=max(walk.geoms,key=lambda g:g.area)
walk=Polygon(walk.exterior).simplify(2.5)
ponds=[dict(id="pond-nw",x=round(700*K),y=round(470*K),rx=150,ry=95),dict(id="pond-east",x=round(2490*K),y=round(1285*K),rx=135,ry=84)]
# plateau do observatório
PLAT=dict(cx=2480*K,cy=400*K,rx=420,ry=250)
def arc(th):return (PLAT['cx']+PLAT['rx']*math.cos(math.radians(th)),PLAT['cy']+PLAT['ry']*math.sin(math.radians(th)))
wall=[arc(t) for t in (18,44,70,140,164)]
wall_blockers=[dict(id=f"wall-{i+1}",type="circle",x=round(x),y=round(y),r=36,note="platô do observatório (parede temporária)") for i,(x,y) in enumerate(wall)]
# ---------- lotes ----------
plaza_c=(round(1536*K),round(1000*K));plaza_r=90;cplaza=(round(1530*K),round(410*K),140)
BIG=(218,170);MED=(190,156);HOME=(112,106)
def lot(id,kind,x,y,size,zone,owners=None,interior=None,name_key=None,resident=None,note=""):
    x,y=round(x*K),round(y*K);w,h=size;return dict(id=id,kind=kind,zone=zone,x=x,y=y,w=w,h=h,rect=[x-w//2,y-h+40,w,h],door={"x":x,"y":y+3},front={"x":x,"y":y+44},owners=owners or [],interior=interior,nameKey=name_key,resident=resident,note=note)
L=[]
E=[("restaurant","Restaurante",["cat"],1180,850,MED,"centro","interior.restaurant"),
("market","Mercado",["squirrel","butterfly"],1536,750,BIG,"centro","interior.market"),
("cafe","Café/bar familiar",["goat","squirrel"],1890,850,MED,"centro","interior.cafe"),
("post","Correios e notícias",["parrot"],1990,1160,MED,"centro","interior.post"),
("travel","Agência de viagens",["rabbit","camel","wolf"],1090,1160,MED,"centro","interior.travel"),
("library","Biblioteca",["otter","elephant"],1210,470,BIG,"praca-cultural","interior.library"),
("hotel","Hotel/pousada",["dog"],2150,1600,BIG,"costa","interior.hotel"),
("workshop","Loja/oficina",["beaver","octopus"],2450,1060,BIG,"oficinas","interior.workshop"),
("observatory","Observatório",["owl"],2430,540,MED,"observatorio","interior.observatory")]
# tamanho de cada loja: a porta tem a mesma altura (31.7 px) que a da casa do coelho
ESZ={'restaurant': (136, 139), 'cafe': (116, 109), 'market': (120, 98), 'library': (150, 132), 'hotel': (139, 115), 'workshop': (135, 107), 'post': (118, 104), 'travel': (131, 112), 'observatory': (136, 111)}
# Gui, 16/12/2026: one new owner per shop; the 15 residents are visitors and keep their homes. The owner ID is the species (names/gender in src/lib/sanctuary/shop-owners.ts).
SHOP_OWNER={'restaurant':'bear','market':'giraffe','cafe':'rooster','post':'pigeon','travel':'swallow','library':'mole','hotel':'fennec','workshop':'badger','observatory':'dolphin'}
for k,n,o,x,y,s,z,i in E:L.append(lot("lot-"+k,"establishment",x,y,ESZ.get(k,s),z,SHOP_OWNER[k],i,"place."+k))
L.append(lot("lot-plaza","plaza",1536,1060,(440,440),"praca",["butterfly","raven"],"scene.plaza","place.plaza",note="praça de eventos, exterior; centro e raio em plaza"))
L[-1]['rect']=[plaza_c[0]-plaza_r-10,plaza_c[1]-plaza_r-10,2*plaza_r+20,2*plaza_r+20];L[-1]['door']={"x":plaza_c[0],"y":plaza_c[1]+plaza_r};L[-1]['front']={"x":plaza_c[0],"y":plaza_c[1]+plaza_r}
L.append(lot("lot-cais","dock",1640,1590,(120,140),"costa",[],None,"place.dock",note="cais de madeira; barcos e viagens futuras"))
pb=pier.bounds;L[-1]['rect']=[round(pb[0]),round(pb[1]),round(pb[2]-pb[0]),round(pb[3]-pb[1])]
H_=[("home-01","rabbit",700,960,"island"),("home-02","dog",900,1340,"village"),("home-03","squirrel",620,700,"forest"),("home-04","cat",950,900,"city"),("home-05","camel",960,1660,"desert"),("home-06","goat",480,900,"mountains"),("home-07","butterfly",800,1520,"future"),("home-08","otter",930,660,"ocean"),("home-09","beaver",2170,880,"kingdom"),("home-10","wolf",2250,1300,"crossroads"),("home-11","elephant",930,380,"ruins"),("home-12","parrot",1880,1400,"harbour"),("home-13","octopus",2650,1150,"workshop"),("home-14","raven",2030,560,"debate"),("home-15","owl",2670,620,"observatory"),("home-16","lexo",1340,1330,"lexo")]
zone_home={"home-01":"residencial-oeste","home-02":"residencial-sul","home-03":"floresta","home-04":"residencial-oeste","home-05":"costa","home-06":"residencial-oeste","home-07":"jardins","home-08":"residencial-oeste","home-09":"oficinas","home-10":"oficinas","home-11":"praca-cultural","home-12":"costa","home-13":"oficinas","home-14":"observatorio","home-15":"observatorio","home-16":"centro"}
for id,res,x,y,_ in H_:L.append(lot(id,"home",x,y,HOME,zone_home[id],[res],"interior."+("lexo" if res=="lexo" else res),"home."+res,res))
RES=[("lot-reserve-home-1",640,1440),("lot-reserve-home-2",1980,330),("lot-reserve-home-3",2650,860),("lot-reserve-home-4",2660,1330),("lot-reserve-home-5",740,1150),("lot-reserve-home-6",500,1280)]
for id,x,y in RES:L.append(lot(id,"reserved-home",x,y,HOME,"reserva",note="lote reservado para futuro morador"))
L.append(lot("lot-reserve-shop-1","reserved-establishment",1120,1470,MED,"reserva",note="lote reservado para novo estabelecimento"))
L.append(lot("lot-reserve-shop-2","reserved-establishment",1740,400,MED,"reserva",note="lote reservado para novo estabelecimento"))
L.append(lot("lot-reserve-shop-3","reserved-establishment",2440,1540,MED,"reserva",note="lote reservado para novo estabelecimento"))
for l in L:
    x,y,w,h=l['rect'];l['poly']=box(x,y,x+w,y+h)
# ---------- validar encaixe ----------
def check_lots():
    bad=[]
    for l in L:
        if l['id']!='lot-cais' and not grass.buffer(-4).contains(l['poly']):bad.append(("outside",l['id']))
    for i,a in enumerate(L):
        for b in L[i+1:]:
            if a['poly'].buffer(14).intersects(b['poly']):bad.append(("overlap",a['id'],b['id']))
    return bad

# ================= caminhos (A* em grade, respeitando lotes, lagoas, paredes) =================
STEP=22
walk_inner=walk.buffer(-40)
lot_polys=[l['poly'] for l in L if l['kind']!='plaza' and l['id']!='lot-cais']
blocked_geoms=[l.buffer(10) for l in lot_polys]+[Point(p['x'],p['y']).buffer(1).buffer(max(p['rx'],p['ry'])+30) for p in ponds]
from shapely import prepared
blocked_union=prepared.prep(unary_union(blocked_geoms+[Point(b['x'],b['y']).buffer(b['r']+16) for b in wall_blockers]))
plaza_disk=Point(*plaza_c).buffer(plaza_r)
walk_prep=prepared.prep(walk_inner)
def free(x,y):
    return walk_prep.contains(Point(x,y)) and not blocked_union.contains(Point(x,y))
def astar(starts,goal_set,gridfree):
    gx=lambda x:int(round(x/STEP));
    open_=[];came={}
    best={}
    for s0 in starts:
        k=(gx(s0[0]),gx(s0[1]));best[k]=0;heapq.heappush(open_,(0,k,None))
    goals=goal_set
    while open_:
        f,cur,dirn=heapq.heappop(open_)
        if cur in goals:
            path=[cur]
            while path[-1] in came:path.append(came[path[-1]])
            return [(x*STEP,y*STEP) for x,y in reversed(path)]
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
            nx,ny=cur[0]+dx,cur[1]+dy
            if not gridfree(nx*STEP,ny*STEP):continue
            c=best[cur]+(1.414 if dx and dy else 1)+(.35 if dirn and dirn!=(dx,dy) else 0)
            if c<best.get((nx,ny),1e18):
                best[(nx,ny)]=c;came[(nx,ny)]=cur
                # heuristica: distancia ao centro da rede
                heapq.heappush(open_,(c+0.0,(nx,ny),(dx,dy)))
    return None
network=set()
# semente: só os 4 tocos radiais da praça (N,L,S,O); nenhum outro caminho encosta na praça
SPOKES=dict(n=(0,-1),l=(1,0),s=(0,1),o=(-1,0))
stub_cells=set()
for _nm,(ax,ay) in SPOKES.items():
    for d in range(plaza_r+4,plaza_r+160,8):
        stub_cells.add((int(round((plaza_c[0]+ax*d)/STEP)),int(round((plaza_c[1]+ay*d)/STEP))))
network|=stub_cells
def freecell(x,y):
    if plaza_disk.buffer(26).contains(Point(x,y)):return False
    return free(x,y)
paths=[]
order=sorted([l for l in L if l['id'] not in('lot-plaza',)],key=lambda l:math.hypot(l['front']['x']-plaza_c[0],l['front']['y']-plaza_c[1]))
for l in order:
    fx,fy=l['front']['x'],l['front']['y']
    if l['id']=='lot-cais':fx,fy=l['rect'][0]+l['rect'][2]//2,l['rect'][1]-110
    start=(fx,fy)
    if not freecell(fx,fy):
        cand=[(fx+dx,fy+dy) for dx in range(-320,321,22) for dy in range(-320,321,22) if freecell(fx+dx,fy+dy)]
        if cand:start=min(cand,key=lambda c:(c[0]-fx)**2+(c[1]-fy)**2)
    # alvo = qualquer célula da rede; A* multi-destino a partir da frente
    res=astar([start],network,freecell)
    if not res:print("sem caminho para",l['id']);continue
    if start!=(fx,fy):res=[(fx,fy)]+res
    if l['id']=='lot-cais':
        _pbx=(pier.bounds[0]+pier.bounds[2])/2;res=[(_pbx,pier.bounds[1]+45),(_pbx,pier.bounds[1]-10),(_pbx,pier.bounds[1]-60)]+res
    for x,y in res:network.add((int(round(x/STEP)),int(round(y/STEP))))
    # simplifica
    pts=list(LineString(res).simplify(STEP*1.6).coords)
    for _ in range(5):
        q=[pts[0]]
        for a,b in zip(pts,pts[1:]):q+= [(.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1])]
        q.append(pts[-1]);pts=q
    ls=LineString(pts).simplify(3)
    kind=l['kind']
    width=40 if kind in('establishment','dock') else 34
    paths.append(dict(id="path-"+l['id'].replace('lot-',''),from_lot=l['id'],kind="road" if width==40 else "lane",width=width,points=[[round(x),round(y)] for x,y in ls.coords]))
# ---- fecha os 4 caminhos da praça e todas as pontas soltas ----
def chaikin(pts,n=3):
    for _ in range(n):
        q=[pts[0]]
        for u,v in zip(pts,pts[1:]):q+=[(.75*u[0]+.25*v[0],.75*u[1]+.25*v[1]),(.25*u[0]+.75*v[0],.25*u[1]+.75*v[1])]
        q.append(pts[-1]);pts=q
    return pts
def cells_of(pts):
    out=set();ls=LineString(pts)
    for k in range(int(ls.length//(STEP/2))+2):
        pt=ls.interpolate(min(k*STEP/2,ls.length));out.add((int(round(pt.x/STEP)),int(round(pt.y/STEP))))
    return out
for nm,(ax,ay) in SPOKES.items():
    pts=[]
    for d in range(plaza_r+4,plaza_r+160,10):
        x,y=plaza_c[0]+ax*d,plaza_c[1]+ay*d
        wv=12*math.sin((d-plaza_r)/50.0)*min(1,(d-plaza_r)/90);pts.append((x-ay*wv,y+ax*wv))
    paths.append(dict(id="path-praca-"+nm,from_lot="lot-plaza",kind="lane",width=34,points=[[round(x),round(y)] for x,y in pts]))
def near_other(pt,idx,r=16):
    return any(LineString(q['points']).distance(pt)<r for j,q in enumerate(paths) if j!=idx)
def at_door(pt):
    return any(math.hypot(pt.x-l['front']['x'],pt.y-l['front']['y'])<34 or math.hypot(pt.x-l['door']['x'],pt.y-l['door']['y'])<40 for l in L)
def on_sand(pt):
    return not grass.buffer(-14).contains(pt)
def seg_free(a,b):
    ls=LineString([a,b])
    return all(free(*ls.interpolate(k*12).coords[0]) for k in range(int(ls.length//12)+1))
# garante porta->frente
for l in L:
    if l['kind'] in('home','establishment','reserved-home','reserved-establishment'):
        for p in paths:
            pass
# trilhas extras decorativas (voltas): praça cultural, praia, rampa do observatório
extra=[("trail-cultural",[(cplaza[0]-170,cplaza[1]+80),(cplaza[0],cplaza[1]+170),(cplaza[0]+170,cplaza[1]+80)],34),
("trail-beach-west",[(round(300*K),round(980*K)),(round(380*K),round(1180*K)),(round(520*K),round(1360*K)),(round(760*K),round(1520*K))],34),
("trail-beach-east",[(round(2330*K),round(1600*K)),(round(2500*K),round(1640*K)),(round(2680*K),round(1560*K))],34)]
for id,pts,w in extra:paths.append(dict(id="path-"+id.replace('trail-',''),from_lot=None,kind="trail",width=w,points=[[int(x),int(y)] for x,y in pts]))
NO2=set()
def close_loops():
    """cada casa/loja fica no meio de um caminho que passa por ela (sem beco sem saída, mesmo se a casa estiver oculta)"""
    import os
    for q in list(paths):
        lid=q.get('from_lot')
        if not lid or lid in('lot-plaza','lot-cais'):continue
        l=next(x for x in L if x['id']==lid);fr=Point(l['front']['x'],l['front']['y'])
        pts=[tuple(c) for c in q['points']]
        if Point(*pts[0]).distance(fr)>Point(*pts[-1]).distance(fr):pts=pts[::-1]
        far=Point(*pts[-1]);own=cells_of(pts)
        nets=set()
        for r2 in paths:
            if r2 is q or r2['id']==q['id']+'-b':continue
            for c in cells_of(r2['points']):
                if math.hypot(c[0]*STEP-far.x,c[1]*STEP-far.y)>260:nets.add(c)
        nets-=own
        # sai da frente da casa para o lado oposto ao da 1a ligação
        st=pts[0]
        res=astar([st],nets,freecell)
        if not res or len(res)<3:print("sem 2a ligacao",lid);NO2.add(q["id"]);continue
        if LineString(res).length>1100:print("2a ligacao longa",lid,round(LineString(res).length));continue
        ext=chaikin(res,3);new=[[round(x),round(y)] for x,y in LineString(ext).simplify(2).coords]
        paths.append(dict(id=q['id']+'-b',from_lot=lid,kind='lane',width=34,points=new))
def fix_dead_ends():
    import os
    for it in range(3):
      for idx,q in enumerate(paths):
        for endi in (0,-1):
            pts=[tuple(c) for c in q['points']];e=Point(*pts[endi])
            if os.environ.get('DBG'):print('end',q['id'],endi,round(e.x),round(e.y),near_other(e,idx,12),at_door(e),on_sand(e))
            if near_other(e,idx,12) or (at_door(e) and q['id'] not in NO2) or on_sand(e):continue
            others=[LineString(r2['points']) for j,r2 in enumerate(paths) if j!=idx]
            own=LineString(pts)
            # destino mais próximo: outro caminho (fora do próprio trecho) ou a areia
            best=None
            for g in others:
                pr=g.project(e);t=g.interpolate(pr);d=e.distance(t)
                if best is None or d<best[0]:best=(d,t,'path')
            bd=grass.buffer(-14).exterior if not grass.buffer(-14).is_empty else None
            if bd is not None:
                t=bd.interpolate(bd.project(e));d=e.distance(t)
                if d<best[0]*1.25:best=(d,t,'sand')
            d,t,kind=best
            route=None
            if seg_free((e.x,e.y),(t.x,t.y)) or kind=='sand':
                route=[(e.x,e.y),(t.x,t.y)]
            else:
                nets=set()
                for r2 in others:nets|=cells_of(r2.coords)
                nets-=cells_of(pts)
                res=astar([(e.x,e.y)],nets,freecell)
                route=res if res and len(res)>1 else [(e.x,e.y),(t.x,t.y)]
            ext=chaikin(route,2) if len(route)>2 else route
            new=[[round(x),round(y)] for x,y in LineString(ext).simplify(2).coords]
            q['points']=(q['points']+new) if endi==-1 else (new[::-1]+q['points'])
close_loops()
fix_dead_ends()

if __name__=="__main__" and "--check" in sys.argv:
    print(check_lots());sys.exit()
# =================== objetos: árvores, palmeiras, flores, cercas, bancos, pedras ===================
import json,os,hashlib
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","public","lexovila","map")
old=json.load(open(os.path.join(OUT,"layout.json")))
oldhouse={o['id']:o for o in old['objects'] if o['kind']=='house'}
rng=random.Random(2026)
def hsh(a,m):return int(hashlib.md5(a.encode()).hexdigest(),16)%m
for p in paths:p['material']="stone" if p['kind']=="road" else ("sand" if p['kind']=="trail" and 'beach' in p['id'] else ("stone" if hsh(p['id'],3)==0 else "dirt"))
cliff_geo=cliff_ring.buffer(0)
spawn=dict(x=plaza_c[0],y=plaza_c[1]+plaza_r+46,direction="down")
river_pts=[(932,545),(962,440),(905,335),(945,235),(905,120),(900,40)]
_q=list(river_pts)
for _ in range(4):
    _n=[_q[0]]
    for a_,b_ in zip(_q,_q[1:]):_n+=[(.75*a_[0]+.25*b_[0],.75*a_[1]+.25*b_[1]),(.25*a_[0]+.75*b_[0],.25*a_[1]+.75*b_[1])]
    _n.append(_q[-1]);_q=_n
river_ls=LineString(_q)
river_pts=[(x,y) for x,y in cr(river_pts)] if False else river_pts
excl_parts=[l['poly'].buffer(46 if l['kind'] in('establishment','reserved-establishment') else 36) for l in L if l['kind']!='plaza' and l['id']!='lot-cais']
excl_parts+=[LineString(p['points']).buffer(p['width']/2+28) for p in paths]
excl_parts+=[river_ls.buffer(70),plaza_disk.buffer(60),Point(cplaza[0],cplaza[1]).buffer(cplaza[2]+40),Point(*spawn['x':'y'] if False else (spawn['x'],spawn['y'])).buffer(60),cliff_geo.buffer(34),pier.buffer(60),pier_end.buffer(60)]
excl_parts+=[Point(q['x'],q['y']).buffer(max(q['rx'],q['ry'])+46) for q in ponds]
excl_parts+=[Point(b['x'],b['y']).buffer(b['r']+30) for b in wall_blockers]
excl_parts.append(Point(plaza_c[0],plaza_c[1]).buffer(plaza_r+130))
excl_parts+=[l['poly'].buffer(85) for l in L if l['kind']!='plaza' and l['id']!='lot-cais']
EXCL=prepared.prep(unary_union(excl_parts))
light=prepared.prep(unary_union([l['poly'].buffer(10) for l in L if l['kind']!='plaza' and l['id']!='lot-cais']+[LineString(p['points']).buffer(p['width']/2+8) for p in paths]+[plaza_disk.buffer(20),Point(cplaza[0],cplaza[1]).buffer(cplaza[2]+30),river_ls.buffer(60)]+[Point(q['x'],q['y']).buffer(max(q['rx'],q['ry'])+30) for q in ponds]+[cliff_geo.buffer(12)]))
grass_in=prepared.prep(grass.buffer(-30));grass_in2=prepared.prep(grass.buffer(-14))
walk_in=prepared.prep(walk.buffer(-34));grass_p=prepared.prep(grass)
placed=[]
def far(x,y,d):return all((x-a)**2+(y-b)**2>=d*d for a,b in placed)
objects=[]
# altura da porta (px da arte) medida em cada casa; a porta da casa do coelho (80) é a referência de tamanho
DOORH={f'home-{k:02d}':v for k,v in {1: 80, 2: 71, 3: 73, 4: 72, 5: 75, 6: 71, 7: 73, 8: 63, 9: 75, 10: 70, 11: 76, 12: 72, 13: 73, 14: 77, 15: 77, 16: 70}.items()}
for hid,hobj in sorted(oldhouse.items()):
    l=next(l for l in L if l['id']==hid)
    o=dict(hobj)
    hp=os.path.join(OUT,"..","houses",hid+".webp")
    if os.path.exists(hp):
        from PIL import Image as _I
        iw,ih=_I.open(hp).size;o['sprite']=f"../houses/{hid}.webp";dh=DOORH.get(hid,80);o['w']=round(31.7*iw/dh);o['h']=round(o['w']*ih/iw)
    o['x']=l['x'];o['y']=l['y'];o['door']={"x":l['door']['x'],"y":l['door']['y']};objects.append(o);placed.append((l['x'],l['y']))
tid=pid=0;cnt=dict(tree=0,flowers=0,fence=0,bench=0)
def add_tree(x,y,v):
    cnt['tree']+=1;o=dict(id=f"tree-{cnt['tree']}",kind="nature",variant=v,x=round(x),y=round(y),footprint=dict(type="circle",dx=0,dy=-8,r=12),scale=.85)
    if rng.random()<.5:o['mirror']=True
    objects.append(o);placed.append((x,y))
minx,miny,maxx,maxy=grass.bounds
tries=0
while cnt['tree']<62 and tries<60000:
    tries+=1;x=rng.uniform(minx,maxx);y=rng.uniform(miny,maxy)
    if not grass_in.contains(Point(x,y)) or EXCL.contains(Point(x,y)) or not far(x,y,240):continue
    v=1 if (x<plaza_c[0]-300 and y<plaza_c[1]-250 and rng.random()<.7) else (0 if rng.random()<.78 else 1)
    add_tree(x,y,v)
# palmeiras na areia
ptries=0;palms=0
while palms<16 and ptries<40000:
    ptries+=1;x=rng.uniform(minx-60,maxx+60);y=rng.uniform(miny-60,maxy+60);pt=Point(x,y)
    if not walk_in.contains(pt) or grass_p.contains(pt) or EXCL.contains(pt) or not far(x,y,260):continue
    add_tree(x,y,2);palms+=1
# cercas: trechos curtos de cerca em pastos e jardins, longe das portas (rotas dos moradores) e dos caminhos
fr=random.Random(77);runs=0;ftries=0
while runs<14 and ftries<20000:
    ftries+=1;x0=fr.uniform(minx,maxx);y0=fr.uniform(miny,maxy);seg=[(x0+k*50,y0) for k in range(fr.choice([3,4,5]))]
    ok=all(grass_in2.contains(Point(x,y)) and not light.contains(Point(x,y)) and not EXCL.contains(Point(x,y)) and all(math.hypot(x-l_['door']['x'],y-l_['door']['y'])>230 for l_ in L if l_['kind'] in('home','reserved-home')) and far(x,y,40) for x,y in seg)
    if not ok:continue
    for x,y in seg:
        cnt['fence']+=1;objects.append(dict(id=f"fence-{cnt['fence']}",kind="nature",variant=3,x=round(x),y=round(y),footprint=dict(type="rect",dx=-25,dy=-8,w=50,h=10),scale=.5));placed.append((x,y))
    runs+=1
# flores
ft=0
while cnt['flowers']<45 and ft<40000:
    ft+=1;x=rng.uniform(minx,maxx);y=rng.uniform(miny,maxy);pt=Point(x,y)
    if not grass_in2.contains(pt) or light.contains(pt):continue
    if any((x-a)**2+(y-b)**2<46*46 for a,b in placed):continue
    cnt['flowers']+=1;objects.append(dict(id=f"flowers-{cnt['flowers']}",kind="nature",variant=4,x=round(x),y=round(y),footprint=None,scale=.35));placed.append((x,y))
# bancos: anel da praça, lagoas e cais
bench_pts=[]
for a in(200,250,340,20,110,160):
    bench_pts.append((plaza_c[0]+(plaza_r+34)*math.cos(math.radians(a)),plaza_c[1]+(plaza_r+34)*math.sin(math.radians(a))))
for q in ponds:bench_pts.append((q['x'],q['y']+q['ry']+44))
bench_pts.append((cplaza[0]-cplaza[2]-30,cplaza[1]+30))
bench_pts=[]  # bancos antigos (atlas) removidos a pedido do Gui
for (x,y) in bench_pts:
    pt=Point(x,y)
    if not walk_in.contains(pt) or any(Point(*c).distance(pt)<0 for c in []):continue
    cnt['bench']+=1;k=cnt['bench']
    objects.append(dict(id=f"bench-{k}",kind="nature",variant=5,x=round(x),y=round(y),footprint=dict(type="rect",dx=-6,dy=-31,w=12,h=28),sideBench=True,mirror=k%2==0,scale=.6 if k==1 else .42))
# pedras (blockers geométricos, sprites em camada própria no renderer)
rocks=[];rr=random.Random(5)
def rock(x,y,r,note):rocks.append(dict(id=f"rock-{len(rocks)+1}",type="circle",x=round(x),y=round(y),r=r,note=note))
for _ in range(900):
    if len(rocks)>=46:break
    x=rr.uniform(minx,maxx);y=rr.uniform(miny,maxy);pt=Point(x,y)
    if river_ls.distance(pt)<90 or any(math.hypot(x-l_['door']['x'],y-l_['door']['y'])<230 for l_ in L if l_['kind']=='home'):continue
    if not walk_in.contains(pt) or EXCL.contains(pt) and not (cliff_geo.buffer(90).contains(pt) and not cliff_geo.buffer(34).contains(pt)):continue
    if any(LineString(pp['points']).distance(pt)<pp['width']/2+30 for pp in paths):continue
    if any((x-a)**2+(y-b)**2<70*70 for a,b in placed):continue
    if any((x-q['x'])**2+(y-q['y'])**2<65**2 for q in rocks):continue
    rock(x,y,rr.choice([16,20,26]),"pedra temporária; substituir por asset");placed.append((x,y))

# --- decoracao em sprite (arte de Gui em public/worlds/02-village/lexovila/decor) ---
from PIL import Image as _I
_dec={}
def _sp(name,w):
    f=os.path.join(OUT,"..","decor",name+".webp")
    if not os.path.exists(f):return None
    w=w if name.startswith('pier') else round(w*.62)
    iw,ih=_I.open(f).size;return dict(sprite=f"../decor/{name}.webp",w=w,h=round(w*ih/iw))
for o in objects:
    if o['kind']!='nature':continue
    v=o.get('variant');n=int(o['id'].split('-')[-1]);d=None
    if o['id'].startswith('tree-'):d=_sp(('tree-cherry' if (v==0 and n%4==0) else ['tree-oak','tree-fruit','palm'][v]) if v<3 else 'tree-oak',(118+(n*37)%48) if v<2 else 165+(n*29)%30)
    elif o['id'].startswith('flowers-'):_fn=['bush-flower','hydrangea','wildflowers'][n%3];d=_sp(_fn,48 if _fn=='wildflowers' else 70);o['mirror']=(hsh(o['id'],2)==0)
    if d:o.update(d)
    if o['id'].startswith('tree-'):o['mirror']=(n%2==0)

# --- extras: barco, conchas, palco, postes, placas, arco, piquenique ---
def _add(id_,name,w,x,y,fp=None):
    d=_sp(name,w)
    if d:objects.append(dict(id=id_,kind="nature",variant=0,x=round(x),y=round(y),footprint=fp,**d))
_pb=pier.bounds;_eb=pier_end.bounds;_px=(_pb[0]+_pb[2])/2
_dp=_sp('pier',round((_pb[2]-_pb[0])*1.0))
if _dp:objects.append(dict(id='pier-1',kind='nature',variant=0,x=round(_px),y=round(_pb[1]-8+_dp['h']-8),footprint=None,**_dp))
_dq=_sp('pier-platform',round((_eb[2]-_eb[0])*.7))
if _dq:objects.append(dict(id='pier-2',kind='nature',variant=0,x=round(_px),y=round(_eb[1]-4+_dq['h']-8),footprint=None,**_dq))
_add("boat-1","boat",150,_eb[2]+110,_eb[1]-20)
_add("stage-1","stage",194,cplaza[0],cplaza[1]+60,dict(type="rect",dx=-48,dy=-22,w=96,h=20))
_add("arch-1","arch",115,_px,_pb[1]+40)
_add("picnic-1","picnic",60,cplaza[0]-230,cplaza[1]+150,dict(type="rect",dx=-15,dy=-12,w=30,h=10))
_add("picnic-2","picnic",60,plaza_c[0]+330,plaza_c[1]-260,dict(type="rect",dx=-15,dy=-12,w=30,h=10))
for k,(dx,dy) in enumerate([(-300,-30),(300,-30),(-120,300),(120,-300)]):
    _add(f"signpost-{k+1}","signpost",37,plaza_c[0]+dx,plaza_c[1]+dy,dict(type="circle",dx=0,dy=-6,r=10))
for k,(x,y) in enumerate([(cplaza[0]-170,cplaza[1]-20),(cplaza[0]+170,cplaza[1]-20),(_px-90,_pb[1]+90),(_px+90,_pb[1]+90),(plaza_c[0]-380,plaza_c[1]+120),(plaza_c[0]+380,plaza_c[1]+120)]):
    _add(f"lamp-{k+1}","lamp",50,x,y,dict(type="circle",dx=0,dy=-6,r=9))
_sh=coast.buffer(-78).exterior;_n=0
for t in np.linspace(.03,.97,140):
    pt=_sh.interpolate(t,normalized=True)
    if _n>=8:break
    if (hash((round(pt.x),round(pt.y)))%3)==0 and not any(((pt.x-o['x'])**2+(pt.y-o['y'])**2)<90**2 for o in objects) and pt.y<H-200 and walk.buffer(-18).contains(pt) and not cliff_geo.buffer(70).contains(pt) and pt.distance(river_ls)>120 and not any(Point(q['x'],q['y']).distance(pt)<q['rx']+90 for q in ponds):
        _n+=1;_add(f"shells-{_n}","shells",26,pt.x,pt.y)
blockers=wall_blockers+rocks+[dict(id='fountain',type='circle',x=plaza_c[0],y=plaza_c[1],r=26,note='fonte da praça (sprite da praça central)')]
objects=[o for o in objects if o['kind']=='house' or (walk.contains(Point(o['x'],o['y'])) and not any((o['x']-b['x'])**2+(o['y']-b['y'])**2<(b['r']+26)**2 for b in blockers))]
# =================== chão (SVG vetorial) ===================
def pstr(poly):
    out=[]
    geoms=poly.geoms if hasattr(poly,'geoms') else [poly]
    for g in geoms:
        for ring in [g.exterior]+list(g.interiors):
            c=list(ring.coords);out.append("M"+" L".join(f"{x:.0f},{y:.0f}" for x,y in c)+"Z")
    return " ".join(out)
def smooth_path(pts):
    return "M"+" L".join(f"{x},{y}" for x,y in pts)

# --- caminhos com os tiles de Gui (assets/worlds/02-village/lexovila/path-tiles) ---
def build_path_tiles():
    from PIL import Image as I
    TS=64;cells={}
    TD=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","assets","lexovila","path-tiles")
    for q in sorted(paths,key=lambda q:q['material']!='stone'):
        pl=LineString(q['points']);mat='stone' if q['material']=='stone' else 'earth';prev=None
        for k in range(int(pl.length//8)+2):
            pt=pl.interpolate(min(k*8,pl.length));c=(int(pt.x//TS),int(pt.y//TS))
            if (pt.x-plaza_c[0])**2+(pt.y-plaza_c[1])**2<(plaza_r*.8)**2:prev=None;continue
            if prev and prev!=c:
                if prev[0]!=c[0] and prev[1]!=c[1]:
                    m=(c[0],prev[1])
                    if m not in cells:cells[m]=mat
                    # nao duplicar: ja marcado abaixo
            if c not in cells:cells[c]=mat
            prev=c
    img=I.new("RGBA",(W,H),(0,0,0,0));cache={}
    SG=os.path.join(TD,"..","stone-ground");sg={}
    def sgt(n):
        if n not in sg:sg[n]=I.open(os.path.join(SG,n+".png")).convert("RGBA")
        return sg[n]
    ins=lambda cx,cy:(((cx+.5)*TS-PLAT['cx'])/(PLAT['rx']-10))**2+(((cy+.5)*TS-PLAT['cy'])/(PLAT['ry']-10))**2<=1
    pc={(cx,cy) for cx in range(int((PLAT['cx']-PLAT['rx'])//TS),int((PLAT['cx']+PLAT['rx'])//TS)+2) for cy in range(int((PLAT['cy']-PLAT['ry'])//TS),int((PLAT['cy']+PLAT['ry'])//TS)+2) if ins(cx,cy)}
    for (cx,cy) in pc:
        m=[n for n,(dx,dy) in dict(north=(0,-1),south=(0,1),west=(-1,0),east=(1,0)).items() if (cx+dx,cy+dy) not in pc]
        if len(m)>=2 and not({"north","south"}<=set(m) or {"east","west"}<=set(m)):nm="-".join(sorted(m,key=lambda z:("north","south","west","east").index(z))[:2])
        else:nm=m[0] if m else "core"
        img.alpha_composite(sgt(nm),(cx*TS,cy*TS))
    def tile(mat,name):
        k=(mat,name)
        if k not in cache:cache[k]=I.open(os.path.join(TD,mat,name+".png")).convert("RGBA")
        return cache[k]
    cells={}
    D4=dict(n=(0,-1),e=(1,0),s=(0,1),w=(-1,0))
    PR={c:"".join(d for d in "nesw" if (c[0]+D4[d][0],c[1]+D4[d][1]) in cells) for c in cells}
    isbend=lambda k:len(k)==2 and k not in("ns","ew")
    for (cx,cy),mat in cells.items():
        key=PR[(cx,cy)]
        diag=isbend(key) and any(isbend(PR.get((cx+D4[d][0],cy+D4[d][1]),"")) for d in key)
        name={"":"isolated","n":"end-n","e":"end-e","s":"end-s","w":"end-w","ns":"vertical","ew":"horizontal","ne":"corner-ne","es":"corner-es","sw":"corner-sw","nw":"corner-wn","nes":"t-n-e-s","esw":"t-e-s-w","nsw":"t-n-s-w","new":"t-n-e-w","nesw":"cross"}[key]
        if diag:name=name.replace("corner-","diagonal-")
        img.alpha_composite(tile(mat,name),(cx*TS,cy*TS))
    import cv2,numpy as np
    def stroke(buf):
        m=np.zeros((H,W),np.uint8)
        for g in (buf.geoms if hasattr(buf,'geoms') else [buf]):
            for i,ring in enumerate([g.exterior]+list(g.interiors)):
                cv2.fillPoly(m,[np.array(ring.coords,np.int32)],255 if i==0 else 0,lineType=cv2.LINE_AA)
        return m
    ug=unary_union([LineString(q['points']).buffer(q['width']/2,cap_style=1,join_style=1) for q in paths]).buffer(18).buffer(-18)
    ug=ug.difference(Point(*plaza_c).buffer(plaza_r*.8))
    fill=stroke(ug)
    inner=np.zeros((H,W,4),np.uint8);inner[...,:3]=(251,226,155);inner[...,3]=fill
    a=I.fromarray(inner,"RGBA")
    img.alpha_composite(a)
    img.save(os.path.join(OUT,"paths.webp"),quality=88,method=4)
build_path_tiles()
svg=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">']
svg.append(f'<rect width="{W}" height="{H}" fill="#23c4d6"/>')
for d,c in((170,"#22c6d6"),(120,"#4fdbe3"),(70,"#86ecee")):svg.append(f'<path d="{pstr(coast.buffer(d))}" fill="{c}"/>')
svg.append(f'<path d="{pstr(coast.buffer(16))}" fill="#f3fdf7"/>')
svg.append(f'<path d="{pstr(coast)}" fill="#fdeeb8"/>')
svg.append(f'<path d="{pstr(coast.buffer(-16))}" fill="#fbe29b"/>')
pu=Polygon()
svg.append(f'<path d="{pstr(grass.difference(pu))}" fill="#8ed03f"/>')
def matgeo(m):
    g=[LineString(q['points']).buffer(q['width']/2+2) for q in paths if q['material']==m]
    return unary_union(g).buffer(10).buffer(-10) if g else None
for m,col,ops in():
    g=matgeo(m)
    if g is None:continue
    for dd,op in zip((16,8,0),ops):svg.append(f'<path d="{pstr(g.buffer(dd).intersection(pu))}" fill="{col}" opacity="{op}"/>')
    sp=[];rs=random.Random(hsh(m,99));gi=g.buffer(-8)
    for _ in range(700):
        gb=g.bounds;x=rs.uniform(gb[0],gb[2]);y=rs.uniform(gb[1],gb[3])
        if gi.contains(Point(x,y)):sp.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rs.uniform(4,8):.0f}" ry="{rs.uniform(2.5,5):.0f}"/>' )
    svg.append(f'<g fill="{"#c9bfa3" if m=="stone" else "#c79a5c"}" opacity=".75">'+"".join(sp)+'</g>')
# tufos
tr=random.Random(9);tufts=[]
for _ in range(2600):
    x=tr.uniform(minx,maxx);y=tr.uniform(miny,maxy)
    if grass_in2.contains(Point(x,y)) and not light.contains(Point(x,y)):tufts.append(f'M{x:.0f},{y:.0f}l-5,-9m5,9l0,-12m0,12l5,-9')
lt=[]
for _ in range(2200):
    x=tr.uniform(minx,maxx);y=tr.uniform(miny,maxy)
    if grass_in2.contains(Point(x,y)) and not light.contains(Point(x,y)):lt.append(f'M{x:.0f},{y:.0f}l-6,-12l6,4l6,-4z')
svg.append(f'<path d="{" ".join(lt)}" fill="#b6e866"/>')
svg.append(f'<path d="{" ".join(tufts)}" stroke="#74b934" stroke-width="3" fill="none" stroke-linecap="round"/>')
# riacho (sem contorno; termina no mar com fade)
rd=smooth_path(list(river_ls.coords))
_ix=coast.exterior.intersection(river_ls);_pts=list(_ix.geoms) if hasattr(_ix,'geoms') else [_ix];fy1=min(pt_.y for pt_ in _pts)+30;fy0=fy1-190
svg.append(f'<defs><linearGradient id="rfade" gradientUnits="userSpaceOnUse" x1="0" y1="{fy0:.0f}" x2="0" y2="{fy1:.0f}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="rmask"><rect width="{W}" height="{H}" fill="url(#rfade)"/></mask></defs>')
svg.append(f'<g mask="url(#rmask)"><path d="{rd}" stroke="#1db0e0" stroke-width="54" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="{rd}" stroke="#52d3f0" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></g>')
# lagoas
def blob(x,y,rx,ry,k,seed):
    r=random.Random(seed);pts=[]
    for i in range(18):
        a=2*math.pi*i/18;f=r.uniform(.86,1.12)*k;pts.append((x+rx*f*math.cos(a)*(1+.12*math.sin(2*a+seed)),y+ry*f*math.sin(a)*(1+.1*math.cos(3*a+seed))))
    return "M"+" L".join(f"{u:.0f},{v:.0f}" for u,v in cr(pts))+"Z"
for n,q in enumerate(ponds):
    x,y,rx,ry=q['x'],q['y'],q['rx'],q['ry'];sd=n*7+3
    svg.append(f'<path d="{blob(x,y,rx,ry,1.0,sd)}" fill="#1db0e0"/><path d="{blob(x,y,rx,ry,.68,sd+1)}" fill="#35c3ea"/><path d="M{x-30},{y-6}q10,-8 20,0t20,0M{x+10},{y+22}q10,-8 20,0t20,0" stroke="#bff3ff" stroke-width="4" fill="none" stroke-linecap="round"/>')
# caminhos
mat={"stone":("#ebe1c6","#f4edd9"),"dirt":("#efd08f","#f8e2ad"),"sand":("#f6dd96","#fdeeb8")}

# praças (praça central: lajes, canteiros, fonte e postes; temporário até a arte final)
px,py,pr=plaza_c[0],plaza_c[1],plaza_r
pz=[f'<circle cx="{px}" cy="{py}" r="{pr+6}" fill="#d8cfba"/><circle cx="{px}" cy="{py}" r="{pr-8}" fill="#e6d9b4"/>']
for rad,wd,da in((pr*.86,14,"34 10"),(pr*.62,10,"22 10")):pz.append(f'<circle cx="{px}" cy="{py}" r="{rad:.0f}" fill="none" stroke="#cdbb8c" stroke-width="{wd}" stroke-dasharray="{da}"/>')
for a_ in range(0,360,45):
    c,sn=math.cos(math.radians(a_)),math.sin(math.radians(a_));pz.append(f'<path d="M{px+c*pr*.3:.0f},{py+sn*pr*.3:.0f}L{px+c*pr*.9:.0f},{py+sn*pr*.9:.0f}" stroke="#d3c295" stroke-width="12" stroke-linecap="round"/>')
for a_ in range(22,360,90):
    c,sn=math.cos(math.radians(a_)),math.sin(math.radians(a_));qx,qy=px+c*pr*.62,py+sn*pr*.62
    pz.append(f'<circle cx="{qx:.0f}" cy="{qy:.0f}" r="34" fill="#d3cbb5"/><circle cx="{qx:.0f}" cy="{qy:.0f}" r="28" fill="#79c13b"/>'+"".join(f'<circle cx="{qx+dx:.0f}" cy="{qy+dy:.0f}" r="6" fill="{col}"/>' for (dx,dy),col in zip(((-12,-8),(10,-12),(0,10),(14,6),(-10,12)),("#ff8fb1","#fff3a0","#ff8fb1","#ffffff","#ffd37a"))))
pz.append(f'<circle cx="{px}" cy="{py}" r="54" fill="#cfc7b6"/><circle cx="{px}" cy="{py}" r="40" fill="#1db0e0"/><circle cx="{px}" cy="{py}" r="26" fill="#52d3f0"/><circle cx="{px}" cy="{py}" r="12" fill="#cfc7b6"/><path d="M{px-22},{py+4}q6,-6 12,0t12,0t12,0" stroke="#d9f8ff" stroke-width="3" fill="none" stroke-linecap="round"/>')
for a_ in range(0,360,30):
    c,sn=math.cos(math.radians(a_)),math.sin(math.radians(a_));pz.append(f'<circle cx="{px+c*(pr-2):.0f}" cy="{py+sn*(pr-2):.0f}" r="7" fill="#fff3b0"/>')
svg.append("".join(pz))
cx,cy,cr_=cplaza
# cais
pb=pier.bounds;svg.append(f'<rect x="{pb[0]:.0f}" y="{pb[1]:.0f}" width="{pb[2]-pb[0]:.0f}" height="{pb[3]-pb[1]:.0f}" fill="#b98550"/>')
svg.append("".join(f'<path d="M{pb[0]:.0f},{y}H{pb[2]:.0f}" stroke="#8a5d33" stroke-width="3"/>' for y in range(int(pb[1])+14,int(pb[3]),22)))
eb=pier_end.bounds;svg.append(f'<rect x="{eb[0]:.0f}" y="{eb[1]:.0f}" width="{eb[2]-eb[0]:.0f}" height="{eb[3]-eb[1]:.0f}" rx="6" fill="#b98550"/>')
for yy in range(int(pb[1])+30,int(eb[1]),70):
    for xx in(pb[0]-8,pb[2]+8):svg.append(f'<circle cx="{xx:.0f}" cy="{yy}" r="8" fill="#4e321a"/>')
# penhascos
cl=cliff_geo
svg.append(f'<path d="{pstr(cl)}" fill="#b7a88e"/><path d="{pstr(cl.buffer(-34))}" fill="#c6b8a0"/><path d="{pstr(cl.buffer(-80))}" fill="#d2c6af"/>')
# plataforma do observatório
pass
# pedras
svg.append('</svg>')
open(os.path.join(OUT,"ground.svg"),"w").write("\n".join(svg))
# =================== layout.json ===================
def zbox(z):
    ls=[l for l in L if l['zone']==z];xs=[l['rect'][0] for l in ls]+[l['rect'][0]+l['rect'][2] for l in ls];ys=[l['rect'][1] for l in ls]+[l['rect'][1]+l['rect'][3] for l in ls]
    return dict(id=z,bbox=[min(xs),min(ys),max(xs)-min(xs),max(ys)-min(ys)],lots=[l['id'] for l in ls])
zones=[zbox(z) for z in sorted({l['zone'] for l in L})]
lots_out=[]
for l in L:
    lots_out.append(dict(id=l['id'],kind=l['kind'],zone=l['zone'],owners=l.get('owners') or [],anchor={"x":l['x'],"y":l['y']},size={"w":l['w'],"h":l['h']},rect=l['rect'],door=l['door'],front=l['front'],interior=l.get('interior'),nameKey=l.get('name_key'),resident=l.get('resident'),note=l.get('note','')))
wp=[[round(x),round(y)] for x,y in list(walk.exterior.coords)[:-1]]
# pontos na água para brilhos do mar e rotas de peixes (só vida ambiente)
_wr=random.Random(77);_sea=coast.buffer(300).difference(coast.buffer(40)).difference(pier.buffer(60)).difference(pier_end.buffer(80));_mn=_sea.bounds;_sp_=[]
while len(_sp_)<70:
    _q=Point(_wr.uniform(_mn[0],_mn[2]),_wr.uniform(_mn[1],_mn[3]))
    if _sea.contains(_q) and 0<_q.x<W and 0<_q.y<H:_sp_.append([round(_q.x),round(_q.y)])
_fish=[];_ring=coast.buffer(120).exterior
for _k in range(14):
    _t=_ring.interpolate(_wr.uniform(0,_ring.length));_u=_ring.interpolate(min(_ring.length,_ring.project(_t)+_wr.uniform(120,220)))
    if _sea.contains(_t) and _sea.contains(_u):_fish.append([round(_t.x),round(_t.y),round(_u.x),round(_u.y)])
WATER=dict(sparkles=_sp_,fish=_fish)
lay=dict(old)
lay['residents']=[dict(r,sprite=(f"../npc/{r['id']}.webp" if os.path.exists(os.path.join(OUT,'..','npc',r['id']+'.webp')) else r['sprite'])) for r in old['residents']]
lay.update(size={"width":W,"height":H},walkablePolygon=wp,waterHoles=[dict(type="ellipse",x=q['x'],y=q['y'],rx=q['rx'],ry=q['ry']) for q in ponds]+[dict(type="ellipse",x=round(river_ls.interpolate(t).x),y=round(river_ls.interpolate(t).y),rx=30,ry=30) for t in range(0,int(river_ls.length),28)],rivers=[dict(id='river-1',width=34,points=[[x,y] for x,y in river_pts],note='riacho da lagoa noroeste até o mar; colisão por círculos em waterHoles')],spawn=spawn,objects=objects,
 blockers=blockers,lots=lots_out,paths=[{k:v for k,v in p.items() if k!='from_lot'}|{"fromLot":p['from_lot']} for p in paths],zones=zones,
 water=WATER,plaza=dict(x=plaza_c[0],y=plaza_c[1],r=plaza_r),culturalPlaza=dict(x=cplaza[0],y=cplaza[1],r=cplaza[2]),
 expansion=dict(guide="docs/game/LEXOVILA_MAP_LOTS.md",rules="Cada lote tem âncora bottom-center (x,y), caixa rect, porta e frente. Arte nova entra no lote sem mover coordenadas; caminhos, árvores e cercas já respeitam os lotes. Lotes reserved-* são livres para novos estabelecimentos/casas.",generatedBy="scripts/generate-lexovila-map.py"))
lay['notes']=dict(old['notes'],blockers="Campo opcional blockers: círculos com colisão (pedras temporárias e muro do platô do observatório). Substituíveis por assets mantendo id.",lots="Campos opcionais lots, paths, zones, plaza, culturalPlaza, expansion: apenas guia para a arte; não alteram jogabilidade.")
json.dump(lay,open(os.path.join(OUT,"layout.json"),"w"),ensure_ascii=False,indent=None,separators=(",",":"))
print("objects",len(objects),"trees",cnt['tree'],"fences",cnt['fence'],"flowers",cnt['flowers'],"benches",cnt['bench'],"rocks",len(rocks),"paths",len(paths))
# =================== guia de lotes (PNG + markdown) ===================
import subprocess
from PIL import Image,ImageDraw
DOCS=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","docs","game")
os.makedirs(DOCS,exist_ok=True)
tmp="/tmp/lexovila-ground.png";subprocess.run(["rsvg-convert","-w",str(W//2),os.path.join(OUT,"ground.svg"),"-o",tmp],check=True)
im=Image.open(tmp).convert("RGBA");ov=Image.new("RGBA",im.size);d=ImageDraw.Draw(ov);h2=.5
colk={"home":(40,70,200),"establishment":(210,30,30),"reserved-home":(120,120,230),"reserved-establishment":(230,140,0),"plaza":(255,255,255),"dock":(120,70,20)}
for l in L:
    x,y,w,h=[v*h2 for v in l['rect']];c=colk.get(l['kind'],(0,0,0))
    d.rectangle([x,y,x+w,y+h],outline=c+(255,),fill=c+(40,),width=3)
    d.ellipse([l['door']['x']*h2-5,l['door']['y']*h2-5,l['door']['x']*h2+5,l['door']['y']*h2+5],fill=(255,255,0,255),outline=(0,0,0,255))
    d.text((x+4,y+4),l['id'].replace('lot-',''),fill=(0,0,0,255))
Image.alpha_composite(im,ov).convert("RGB").save(os.path.join(OUT,"lots-guide.png"))
rows=["| Lote | Tipo | Zona | Âncora (x,y) bottom-center | Tamanho | Porta | Frente | Interior | Moradores |","|---|---|---|---|---|---|---|---|---|"]
for l in L:rows.append(f"| {l['id']} | {l['kind']} | {l['zone']} | {l['x']},{l['y']} | {l['w']}×{l['h']} | {l['door']['x']},{l['door']['y']} | {l['front']['x']},{l['front']['y']} | {l.get('interior') or '-'} | {', '.join(l.get('owners') or []) or l.get('resident') or '-'} |")
md=f"""# Lexovila — mapa e lotes para a arte (GPT Work)

Gerado por `scripts/generate-lexovila-map.py` (determinístico). Mapa **{W}×{H}** (layout `public/worlds/02-village/lexovila/map/layout.json`, versão 1, campos novos opcionais).

![guia](../../public/worlds/02-village/lexovila/map/lots-guide.png)

## Regras para a arte
- Cada lote tem **âncora bottom-center** (x,y), caixa `rect` [x,y,w,h], `door` e `front` (onde o caminho chega). Coloque o edifício com a base centrada na âncora; não mova coordenadas.
- Casas já usam o atlas atual (6 variantes). Estabelecimentos e lotes `reserved-*` estão livres: arte e interior novos entram no lote.
- Caminhos (`paths`: pedra, terra, areia), árvores, palmeiras, cercas, flores, bancos e pedras já estão dispostos e **não** invadem lotes. Pedras e muro do platô são `blockers` geométricos (círculos com colisão), desenhados via sprite em camada própria; fonte permanece temporária.
- Praça central (x={plaza_c[0]}, y={plaza_c[1]}, r={plaza_r}) para eventos; praça cultural em ({cplaza[0]},{cplaza[1]}, r={cplaza[2]}); cais ao sul; platô do observatório a nordeste; penhascos NO, NE e SE; faixas de areia a O, S e SE.
- Campos `lots`, `paths`, `zones`, `plaza`, `culturalPlaza`, `expansion` são só guia: não alteram jogabilidade.

## Lotes
{chr(10).join(rows)}
"""
open(os.path.join(DOCS,"LEXOVILA_MAP_LOTS.md"),"w").write(md)
print("guia ok")
