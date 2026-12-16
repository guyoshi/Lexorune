#!/usr/bin/env python3
"""Converte uma folha 3x4 de NPC (linhas: frente, costas, esquerda, direita; colunas: parado, passo, passo)
em public/worlds/02-village/lexovila/npc/<id>.webp (384x512, células 128). Uso: build-npc-sheet.py <id> <folha.png> [--mirror-step|--mirror-front]
--mirror-step: frente/costas usam o 2o passo espelhado como 3o (quando a folha repete o mesmo pe)."""
import sys,os
import numpy as np,cv2
from PIL import Image
nid,src=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGBA');arr=np.array(im);W,H=im.size
m=cv2.morphologyEx((arr[:,:,3]>24).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
n,lab,st,cen=cv2.connectedComponentsWithStats(m)
cells=[]
for r in range(4):
    for c in range(3):
        cand=[j for j in range(1,n) if c*W/3<=cen[j][0]<(c+1)*W/3 and r*H/4<=cen[j][1]<(r+1)*H/4 and st[j,4]>1500]
        j=max(cand,key=lambda j:st[j,4]);x,y,w,h=st[j][:4]
        s=arr[y:y+h,x:x+w].copy();s[:,:,3]=np.where(lab[y:y+h,x:x+w]==j,s[:,:,3],0);cells.append(Image.fromarray(s))
rows=(0,) if "--mirror-front" in sys.argv else (0,1)
if "--mirror-step" in sys.argv or "--mirror-front" in sys.argv:
    from PIL import ImageOps
    for r in rows: cells[r*3+2]=ImageOps.mirror(cells[r*3+1])
k=116/max(c.height for c in cells)
out=Image.new('RGBA',(384,512))
for i,c in enumerate(cells):
    t=c.resize((max(1,round(c.width*k)),max(1,round(c.height*k))),Image.LANCZOS)
    out.alpha_composite(t,((i%3)*128+(128-t.width)//2,(i//3)*128+122-t.height))
out.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","public","lexovila","npc",nid+".webp"),quality=92,method=6)
print(nid,"ok")
