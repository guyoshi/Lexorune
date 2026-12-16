#!/usr/bin/env python3
"""Vectoriza public/worlds/02-village/lexovila/map/ground.webp (pixel art) em ground.svg liso, com praia e águas rasas ao redor.
Uso: python3 scripts/vectorize-ground.py [origem.webp] [saida.svg]"""
import sys,cv2,numpy as np
src=sys.argv[1] if len(sys.argv)>1 else 'assets/worlds/02-village/lexovila/ground-pixel.webp'
out=sys.argv[2] if len(sys.argv)>2 else 'public/worlds/02-village/lexovila/map/ground.svg'
im=cv2.imread(src)[:,:,::-1].astype(np.int32);H,W=im.shape[:2]
pal={'water':[(27,207,214),(96,245,247),(69,206,216),(61,146,154)],'sand':[(251,230,157),(214,224,129)],'grass':[(152,219,67),(132,205,65),(167,195,91)],'dark':[(103,185,59)],'bright':[(175,238,79)],'outline':[(98,60,102)]}
names=list(pal);cent=[];own=[]
for i,n in enumerate(names):
    for c in pal[n]:cent.append(c);own.append(i)
cent=np.array(cent);own=np.array(own)
d=((im[:,:,None,:]-cent[None,None])**2).sum(-1);lab=own[d.argmin(-1)]
# outline -> vizinho válido mais próximo
bad=(lab==names.index('outline')).astype(np.uint8)
_,idx=cv2.distanceTransformWithLabels(bad,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
# mapa de labels->coordenadas dos pixels válidos
ys,xs=np.where(bad==0);lbl=cv2.distanceTransformWithLabels(bad,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1]
valid_lab=lab[bad==0];order=np.argsort(lbl[bad==0]);table={}
fy,fx=np.where(bad==0);ll=lbl[bad==0]
tab=np.zeros(ll.max()+1,dtype=np.int32);tab[ll]=lab[fy,fx]
lab=np.where(bad==1,tab[lbl],lab)
m={n:(lab==i).astype(np.uint8) for i,n in enumerate(names)}
# água do mar = conectada à borda
water=m['water'];nl,cc=cv2.connectedComponents(water)
edge=set(np.unique(np.concatenate([cc[0],cc[-1],cc[:,0],cc[:,-1]])))-{0}
sea=np.isin(cc,list(edge)).astype(np.uint8);inland=water&(1-sea)
land=1-sea
def smooth(mask,sig=3.2,thr=.5,minarea=60):
    f=cv2.GaussianBlur(mask.astype(np.float32),(0,0),sig);b=(f>thr).astype(np.uint8)
    n,c,st,_=cv2.connectedComponentsWithStats(b)
    for k in range(1,n):
        if st[k,4]<minarea:b[c==k]=0
    return b
def grow(mask,r):
    dist=cv2.distanceTransform(1-mask,cv2.DIST_L2,5);return smooth((dist<=r).astype(np.uint8),6,.5,0)
def path(mask):
    up=cv2.resize(mask.astype(np.float32),(W*2,H*2),interpolation=cv2.INTER_CUBIC)
    up=cv2.GaussianBlur(up,(0,0),2.6);b=(up>.5).astype(np.uint8)
    cs,h=cv2.findContours(b,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    d=[]
    for c in cs:
        if len(c)<20:continue
        p=cv2.approxPolyDP(c,2.0,True)[:,0,:]/2.0
        n=len(p)
        if n<3:continue
        s="M%.1f %.1f"%tuple(p[0])
        for i in range(n):
            p0,p1,p2,p3=p[(i-1)%n],p[i],p[(i+1)%n],p[(i+2)%n]
            c1=p1+(p2-p0)/6;c2=p2-(p3-p1)/6
            s+="C%.1f %.1f %.1f %.1f %.1f %.1f"%(c1[0],c1[1],c2[0],c2[1],p2[0],p2[1])
        d.append(s+"Z")
    return "".join(d)
L=smooth(land,5,.5,300)
grass=smooth(m["grass"]|m["dark"]|m["bright"],4.5,.5,80)
dark=smooth(m["dark"],5,.5,200)&grass
bright=smooth(m['bright'],2.5,.5,50)&grass
rv=smooth(inland,1.8,.38,60)
# marcas de onda
wv=cv2.connectedComponentsWithStats((lab==0).astype(np.uint8)*0+((im[:,:,0]>80)&(im[:,:,1]>235)&(sea>0)).astype(np.uint8))
waves=[(int(c[0]),int(c[1])) for k,c in enumerate(wv[3]) if k>0 and 4<wv[2][k,4]<80]
# tufos: componentes brilhantes pequenas dentro da grama
tf=cv2.connectedComponentsWithStats(((im[:,:,0]>165)&(im[:,:,1]>225)&(m['grass']|m['bright']>0)).astype(np.uint8))
tufts=[(int(c[0]),int(c[1])) for k,c in enumerate(tf[3]) if k>0 and 6<tf[2][k,4]<60]
sh1,sh2,beach=grow(L,52),grow(L,30),grow(L,15)
S=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">'%(W,H,W,H),
'<rect width="%d" height="%d" fill="#22c6d6"/>'%(W,H)]
S.append('<g fill="none" stroke="#8cf0f2" stroke-width="2.2" stroke-linecap="round" opacity=".8">'+"".join('<path d="M%d %dq5 -5 10 0t10 0"/>'%(x-10,y) for x,y in waves)+'</g>')
S.append('<path fill="#4fdbe3" fill-rule="evenodd" d="%s"/>'%path(sh1))
S.append('<path fill="#86ecee" fill-rule="evenodd" d="%s"/>'%path(sh2))
S.append('<path fill="#f3fdf7" fill-rule="evenodd" d="%s"/>'%path(grow(L,19)))
S.append('<path fill="#fdeeb8" fill-rule="evenodd" d="%s"/>'%path(beach))
S.append('<path fill="#fbe29b" fill-rule="evenodd" d="%s"/>'%path(L))
S.append('<path fill="#8ed03f" stroke="#78bd36" stroke-width="3" stroke-linejoin="round" fill-rule="evenodd" d="%s"/>'%path(grass))
S.append('<path fill="#82c93c" fill-rule="evenodd" d="%s"/>'%path(dark))
S.append('<path fill="#b3ee55" fill-rule="evenodd" d="%s"/>'%path(bright))
S.append('<path fill="#1fb5e6" fill-rule="evenodd" d="%s"/>'%path(rv))
S.append('<g fill="none" stroke="#c4f26a" stroke-width="2.4" stroke-linecap="round">'+"".join('<path d="M%d %dl-3 -6M%d %dl0 -7M%d %dl3 -6"/>'%(x,y+3,x,y+3,x,y+3) for x,y in tufts)+'</g>')
S.append('</svg>')
open(out,'w').write("\n".join(S))
import os;print(out,os.path.getsize(out)//1024,'KB',len(waves),'ondas',len(tufts),'tufos')
