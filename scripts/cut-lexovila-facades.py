#!/usr/bin/env python3
"""Recorta a folha 3x3 de fachadas (fundo escuro) em 9 WebP transparentes.
Uso: python3 scripts/cut-lexovila-facades.py <folha.png>  -> public/lexovila/buildings/<id>.webp
Ordem da folha (esquerda->direita, cima->baixo): restaurant, cafe, market / library, hotel, workshop / post, travel, observatory."""
import sys,os,numpy as np,cv2
from scipy import ndimage as ndi
import argparse
ap=argparse.ArgumentParser();ap.add_argument("sheet");ap.add_argument("--kind",default="facades",choices=["facades","houses","interiors","homeints"]);a_=ap.parse_args()
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","public","lexovila")
if a_.kind=="homeints":
    ORDER="goat dog parrot cat camel otter butterfly rabbit beaver squirrel elephant raven octopus wolf owl lexo".split();COLS=4;out=os.path.join(ROOT,"interiors","art");os.makedirs(out,exist_ok=True)
elif a_.kind in("facades","interiors"):
    ORDER=["restaurant","cafe","market","library","hotel","workshop","post","travel","observatory"];COLS=3;out=os.path.join(ROOT,"buildings" if a_.kind=="facades" else "interiors")
    if a_.kind=="interiors":out=os.path.join(out,"art");os.makedirs(out,exist_ok=True)
else:
    # animal -> casa (ordem da folha 4x4): elephant,dog,rabbit,cat / camel,goat,butterfly,otter / beaver,squirrel,raven,parrot / octopus,wolf,owl,lexo
    import json;lay=json.load(open(os.path.join(ROOT,"map","layout.json")));home={r["id"]:r["home"] for r in lay["residents"]};home["lexo"]="home-16"
    ORDER=[home[a] for a in "elephant dog rabbit cat camel goat butterfly otter beaver squirrel raven parrot octopus wolf owl lexo".split()] if False else None
    NAMES="atlas charlie oliver milo sahara alina nova fiona baxter hazel corbin piper octavia ash orion lexo".split()
    ANIMAL=dict(atlas="elephant",charlie="dog",oliver="rabbit",milo="cat",sahara="camel",alina="goat",nova="butterfly",fiona="otter",baxter="beaver",hazel="squirrel",corbin="raven",piper="parrot",octavia="octopus",ash="wolf",orion="owl",lexo="lexo")
    ORDER=[home[ANIMAL[n]] for n in NAMES];COLS=4;out=os.path.join(ROOT,"houses");os.makedirs(out,exist_ok=True)
src=a_.sheet
im=cv2.imread(src,cv2.IMREAD_UNCHANGED);rgb=im[:,:,:3][:,:,::-1].copy()
H,W=rgb.shape[:2];mx=rgb.max(2)
fg=mx>=60
fg=ndi.binary_closing(fg,iterations=3);fg=ndi.binary_fill_holes(fg)
lab,n=ndi.label(fg);sizes=ndi.sum(fg,lab,range(1,n+1));NB=len(ORDER);idx=np.argsort(sizes)[::-1][:NB]+1
boxes=[]
for i in idx:
    ys,xs=np.where(lab==i);boxes.append((xs.min(),ys.min(),xs.max(),ys.max(),i))
# ordena por linha (cy) e coluna
boxes.sort(key=lambda b:(b[1]+b[3])/2);rows=[sorted(boxes[r*COLS:(r+1)*COLS],key=lambda b:b[0]) for r in range(NB//COLS)]
ordered=[b for r in rows for b in r]
for name,(x0,y0,x1,y1,i) in zip(ORDER,ordered):
    m=(lab==i);m=ndi.binary_fill_holes(m)
    # recupera bordas escuras escuras ligadas à silhueta
    m=ndi.binary_dilation(m,iterations=2)&(mx>=22)|m
    m=ndi.binary_opening(m,iterations=1)
    crop=rgb[y0:y1+1,x0:x1+1];mk=(m[y0:y1+1,x0:x1+1]*255).astype(np.uint8)
    mk=cv2.GaussianBlur(mk,(3,3),0)
    a=np.dstack([crop,mk]);
    s=640/a.shape[1] if a.shape[1]>640 else 1
    if s<1:a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    pad=np.zeros((a.shape[0]+8,a.shape[1]+8,4),np.uint8);pad[4:-4,4:-4]=a
    cv2.imwrite(os.path.join(out,name+".webp"),pad[:,:,[2,1,0,3]],[cv2.IMWRITE_WEBP_QUALITY,90])
    print(name,pad.shape[1],pad.shape[0])
