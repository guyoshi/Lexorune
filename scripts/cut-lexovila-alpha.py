#!/usr/bin/env python3
"""Recorta as folhas transparentes de assets/lexovila/sprites em WebP (ordem linha a coluna)."""
import os,sys,cv2,numpy as np,scipy.ndimage as ndi
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")
S=os.path.join(R,"assets/lexovila/sprites");P=os.path.join(R,"public/lexovila")
def cut(sheet,names,cols,out,maxw=640,maxh=None):
    im=np.array(Image.open(os.path.join(S,sheet)).convert("RGBA"));al=im[:,:,3]
    fg=ndi.binary_closing(al>24,iterations=7);lab,n=ndi.label(fg);sz=ndi.sum(fg,lab,range(1,n+1))
    idx=np.argsort(sz)[::-1][:len(names)]+1;bx=[]
    for i in idx:
        ys,xs=np.where(lab==i);bx.append((xs.min(),ys.min(),xs.max(),ys.max(),i))
    bx.sort(key=lambda b:(b[1]+b[3])/2);rows=[sorted(bx[r*cols:(r+1)*cols],key=lambda b:b[0]) for r in range(len(names)//cols)]
    os.makedirs(os.path.join(P,out),exist_ok=True)
    for nm,(x0,y0,x1,y1,i) in zip(names,[b for r in rows for b in r]):
        c=im[y0:y1+1,x0:x1+1].copy();c[:,:,3]=np.where(ndi.binary_dilation(lab[y0:y1+1,x0:x1+1]==i,iterations=3),c[:,:,3],0)
        s=min(1,maxw/c.shape[1],(maxh or 9999)/c.shape[0])
        if s<1:c=cv2.resize(c,(round(c.shape[1]*s),round(c.shape[0]*s)),interpolation=cv2.INTER_AREA)
        Image.fromarray(c).save(os.path.join(P,out,nm+".webp"),quality=92)
if __name__=="__main__":
    cut("outdoor-props.png","tree-oak tree-fruit palm bush-flower hydrangea wildflowers bench fountain lamp fence signpost arch boat shells picnic stage".split(),4,"decor",300)
    cut("interactive-items.png","menu-board plate glass-empty glass-water basket market-stall book cash-register keys suitcase toolbox parcel envelope postcard telescope star-chart".split(),4,"items",420)
    cut("rocks-and-cliffs.png",[f"rock-{k}" for k in range(1,7)]+[f"wall-{k}" for k in range(1,4)],3,"rocks",420)
    cut("establishments.png","restaurant cafe market library hotel workshop post travel observatory".split(),3,"buildings",640)
    cut("resident-homes.png","atlas charlie oliver milo sahara alina nova fiona baxter hazel corbin piper octavia ash orion lexo".split(),4,"_homes_tmp",640)
    cut("commercial-interiors.png","restaurant cafe market library hotel workshop post travel observatory".split(),3,"interiors/art",640)
    cut("residential-interiors.png","goat dog parrot cat camel otter butterfly rabbit beaver squirrel elephant raven octopus wolf owl lexo".split(),4,"interiors/art",640)
    cut("furniture-01.png",["f%02d"%k for k in range(1,17)],4,"furniture",420)
