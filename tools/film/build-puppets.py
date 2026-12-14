#!/usr/bin/env python3
"""Gera characters/<id>/raster/puppet.json (vista frontal) a partir dos atlas PNG, por detecção de componentes.
O rig.json piloto assume células de grade e distorce as peças; aqui cada recorte vem do bbox real da peça, com proporção preservada.
Coordenadas do puppet: origem nos pés (0,0), y negativo para cima. Uso: python3 tools/film/build-puppets.py oliver charlie"""
import json,sys,pathlib,numpy as np,cv2
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parents[2]/"assets/films/_shared/characters"
def comps(path,dil):
    a=np.array(Image.open(path).convert("RGBA"))[...,3];m=(a>30).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((dil,dil),np.uint8)))
    out=[]
    for i in range(1,n):
        ys,xs=np.nonzero((lab==i)&(m>0))
        if len(xs)<400:continue
        out.append(dict(x=int(xs.min()),y=int(ys.min()),w=int(xs.max()-xs.min()+1),h=int(ys.max()-ys.min()+1),mask=(lab==i)&(m>0)))
    return out,m
def end_centroid(c,where,frac=.1):
    mk=c["mask"][c["y"]:c["y"]+c["h"],c["x"]:c["x"]+c["w"]];ys,xs=np.nonzero(mk);h,w=mk.shape
    sel={"top":ys<h*frac,"bottom":ys>h*(1-frac),"left":xs<w*frac,"right":xs>w*(1-frac)}[where]
    return float(xs[sel].mean()),float(ys[sel].mean())
P={ # parâmetros por personagem (unidades de palco)
 "oliver":dict(nose_dy=-.045,arm_x=.36,arm_rest=14,body_h=168,leg_h=118,arm_h=140,head_w=190,scarf_k=.8,tail_w=52,tail_joint="center",tail_at=(52,-96),eyeY=.60,browY=.46,mouthY=.82),
 "charlie":dict(arm_x=.38,arm_rest=8,body_h=168,leg_h=118,arm_h=140,head_w=215,scarf_k=.8,tail_w=118,tail_joint="left",tail_at=(28,-92),eyeY=.47,browY=.35,mouthY=.79)}
def build(cid):
    p=P[cid];d=ROOT/cid/"raster";rig=json.load(open(d/"rig.json"))
    fr,_=comps(d/"front.png",21);fr.sort(key=lambda c:(c["y"]//200,c["x"]));ref,body,armL,armR,legL,legR,tail,scarf=fr
    legH=p["leg_h"];feetY=0;hipY=-(legH-46)
    sB=p["body_h"]/body["h"];sA=p["arm_h"]/armL["h"];sL=legH/legL["h"]
    parts=[];layer=lambda **k:parts.append(k)
    def src(c,pad=3):return [c["x"]-pad,c["y"]-pad,c["w"]+2*pad,c["h"]+2*pad]
    def place(c,s,joint,at,pad=3):
        jx,jy=joint;x=at[0]-(jx+pad)*s;y=at[1]-(jy+pad)*s
        return [round(x,2),round(y,2),round((c["w"]+2*pad)*s,2),round((c["h"]+2*pad)*s,2)]
    bw=body["w"]*sB;neckY=hipY-p["body_h"]
    # cauda
    tj=(tail["w"]/2,tail["h"]/2) if p["tail_joint"]=="center" else end_centroid(tail,"left",.15)
    st=p["tail_w"]/tail["w"];layer(id="tail",atlas="front",src=src(tail),dst=place(tail,st,tj,p["tail_at"]),pivot=list(p["tail_at"]))
    for n,c,sx in(("legL",legL,-1),("legR",legR,1)):
        j=end_centroid(c,"top",.08);at=(sx*bw*.17,hipY-34);layer(id=n,atlas="front",src=src(c),dst=place(c,sL,j,at),pivot=list(at))
    layer(id="body",atlas="front",src=src(body),dst=place(body,sB,(body["w"]/2,body["h"]),(0,hipY)),pivot=[0,hipY-p["body_h"]/2])
    for n,c,sx in(("armL",armL,-1),("armR",armR,1)):
        j=end_centroid(c,"top",.1);at=(sx*bw*p["arm_x"],neckY+p["body_h"]*.2);layer(id=n,atlas="front",src=src(c),dst=place(c,sA,j,at),pivot=list(at),rest=sx*p["arm_rest"])
    ss=p["scarf_k"]*bw/scarf["w"];layer(id="scarf",atlas="front",src=src(scarf),dst=place(scarf,ss,(scarf["w"]/2,scarf["h"]*.32),(0,neckY+14)),pivot=[0,neckY])
    # cabeça e rosto (face.png)
    fc,_=comps(d/"face.png",9);cells={}
    def cell_of(c):
        cx,cy=c["x"]+c["w"]/2,c["y"]+c["h"]/2
        for k,v in list(rig["views"]["front"]["face"].items()):
            s=v["eyePair"] if "eyePair" in v else v
            sx,sy,sw,sh=s["sourceRect"]
            if sx<=cx<sx+sw and sy<=cy<sy+sh:return k
        return None
    heads=sorted([c for c in fc if c["w"]>180 and c["h"]>200],key=lambda c:c["x"]);head=heads[0]
    def union(cs):
        x0=min(c["x"] for c in cs);y0=min(c["y"] for c in cs);x1=max(c["x"]+c["w"] for c in cs);y1=max(c["y"]+c["h"] for c in cs);return dict(x=x0,y=y0,w=x1-x0,h=y1-y0)
    slots={}
    for c in fc:
        if c in heads:continue
        k=cell_of(c)
        if k:slots.setdefault(k,[]).append(c)
    groups={k:union(v) for k,v in slots.items()}
    hw=p["head_w"];sH=hw/head["w"];hh=head["h"]*sH;chinY=neckY+16
    headDst=[-hw/2,chinY-hh,hw,hh];hcx=0
    layer(id="head",atlas="face",src=src(head,0),dst=[round(v,2) for v in headDst],pivot=[0,chinY])
    # escala comum das peças do rosto
    def scale_for(keys,frac):
        ws=[groups[k]["w"] for k in keys if k in groups];return frac*hw/(sorted(ws)[len(ws)//2])
    sE=scale_for(["eyesOpen","eyesBlink","eyesWide","eyesNarrow"],.50)
    sBr=scale_for(["brows-neutral","brows-happy","brows-concerned","brows-scared","brows-angry"],.52)
    sM=scale_for(["mouth-smile","mouth-ah","mouth-oh","mouth-closed"],.27)
    def fplace(g,s,fy):
        w=g["w"]*s;h=g["h"]*s;cy=headDst[1]+fy*hh;return dict(src=[g["x"]-2,g["y"]-2,g["w"]+4,g["h"]+4],dst=[round(-w/2-2*s,2),round(cy-h/2-2*s,2),round(w+4*s,2),round(h+4*s,2)])
    face={"eyes":{},"brows":{},"mouth":{}}
    for k,g in groups.items():
        if k.startswith("eyes"):face["eyes"][k[4:].lower()]=fplace(g,sE,p["eyeY"])
        elif k.startswith("brows-"):face["brows"][k[6:]]=fplace(g,sBr,p["browY"])
        elif k.startswith("mouth-"):face["mouth"][k[6:]]=fplace(g,sM,p["mouthY"])
    # visemas reaproveitados pelo próprio piloto
    for a,b in(("ee","smile"),("frown","closed"),("grimace","oh")):face["mouth"].setdefault(a,face["mouth"].get(b))
    nr=json.load(open(d/"nose.json"))["headRel"];fcfile=rig["atlases"]["face"]["file"]
    if p.get("nose_dy"): # apaga o nariz original da cabeça (inpaint) e redesenha mais acima
        fim=np.array(Image.open(d/fcfile).convert("RGBA"));al=np.array(Image.open(d/"nose.png").convert("RGBA"))[...,3]
        m=np.zeros(fim.shape[:2],np.uint8);hx,hy=head["x"],head["y"];m[hy+nr[1]:hy+nr[1]+nr[3],hx+nr[0]:hx+nr[0]+nr[2]]=(al>8)
        m=cv2.dilate(m,np.ones((5,5),np.uint8));rgb=cv2.inpaint(fim[...,:3],m,4,cv2.INPAINT_TELEA);fim[...,:3]=np.where(m[...,None]>0,rgb,fim[...,:3])
        Image.fromarray(fim).save(d/"face-clean.png");fcname="face-clean.png"
    else:fcname=fcfile
    nr_dy=p.get("nose_dy",0)*hh;nose=dict(src=[0,0,nr[2],nr[3]],dst=[round(headDst[0]+nr[0]*sH,2),round(headDst[1]+nr[1]*sH+nr_dy,2),round(nr[2]*sH,2),round(nr[3]*sH,2)])
    top=headDst[1];out=dict(nose=nose,id=cid+"-puppet",view="front",feet=[0,0],height=round(-top,1),headPivot=[0,chinY],parts=parts,face=face,
        order=["tail","legL","legR","body","armL","armR","scarf","head"],atlases={**{k:v["file"] for k,v in rig["atlases"].items()},"face":fcname,"nose":"nose.png"},
        note="Gerado por tools/film/build-puppets.py. Só vista frontal; perfis ainda não montados.")
    json.dump(out,open(d/"puppet.json","w"),indent=1);print(cid,"ok height",out["height"],"faces",{k:list(v) for k,v in face.items()})
for cid in (sys.argv[1:] or P):build(cid)
