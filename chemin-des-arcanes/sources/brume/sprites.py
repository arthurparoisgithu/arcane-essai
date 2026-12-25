import numpy as np
from PIL import Image
B='/home/claude/brume-tmp/brut/';O='/home/claude/lieux/brume/chemin-des-arcanes/sources/brume/final/'
def fini(im,h,nom,sat=.8,coul=40,bas=0,lum=1.0):
    a=np.asarray(im,float).copy()
    g=a[...,:3]@[.3,.59,.11]
    a[...,:3]=g[...,None]+(a[...,:3]-g[...,None])*sat
    if bas:
        n=int(a.shape[0]*bas);g=a[-n:,:,:3]@[.3,.59,.11];w=np.linspace(0,1,n)[:,None,None]**.5;a[-n:,:,:3]=a[-n:,:,:3]*(1-w)+g[...,None]*w*.75
    a[...,:3]=np.clip(a[...,:3]*lum,0,255)
    al=a[...,3:]/255;pm=np.concatenate([a[...,:3]*al,a[...,3:]],2)
    w=round(im.width*h/im.height)
    ch=[np.asarray(Image.fromarray(pm[...,k].astype('float32')).resize((w,h),Image.BOX)) for k in range(4)]
    A=ch[3];rgb=np.stack([np.where(A>1,ch[k]/np.maximum(A,1)*255,0) for k in range(3)],-1)
    from PIL import ImageFilter
    r=Image.fromarray(np.clip(rgb,0,255).astype('uint8')).filter(ImageFilter.UnsharpMask(1,70,2)).quantize(coul,Image.MEDIANCUT,dither=Image.NONE).convert('RGB')
    out=np.dstack([np.asarray(r),np.where(A>118,255,0).astype('uint8')]);Image.fromarray(out,'RGBA').save(O+nom+'.webp',lossless=True);print(nom,w,h)
def rogne(im,s=128):
    a=np.asarray(im)[...,3]>s;y=np.where(a.any(1))[0];x=np.where(a.any(0))[0];return im.crop((x[0],y[0],x[-1]+1,y[-1]+1))
def morceaux(im,s=140,mini=20):
    a=(np.asarray(im)[...,3]>s).any(0);r=[];d=None
    for x,v in enumerate(list(a)+[False]):
        if v and d is None:d=x
        if not v and d is not None:
            if x-d>mini:r.append((d,x))
            d=None
    return r
fini(rogne(Image.open(B+'chevalier.png'),150),128,'chevalier',.72,48,.12)
im=Image.open(B+'soi.png');m=morceaux(im);print(m)
for n,(a,b) in zip(['soi_face','soi_dos'],m): fini(rogne(im.crop((a,0,b,im.height))),132,n,.85,40)
im=Image.open(B+'procession.png');
from scipy import ndimage as nd
A=np.asarray(im).copy();al=A[...,3]>170;L,n=nd.label(al,np.ones((3,3)));t=nd.sum(al,L,range(1,n+1));print(sorted(t)[-8:])
Y=np.where(al.any(1))[0];yb=Y[-1]
# on coupe l'ombre au sol, puis on garde les composantes assez grosses
al2=al.copy();al2[yb-7:]=0;L,n=nd.label(al2,np.ones((3,3)));t=nd.sum(al2,L,range(1,n+1));g=[k+1 for k in range(n) if t[k]>6000];g.sort(key=lambda k:np.where((L==k).any(0))[0][0]);print(len(g))
R=[]
for k in g:
    B2=A.copy();m=nd.binary_dilation(L==k,iterations=2);B2[...,3]=np.where(m,B2[...,3],0);R.append(rogne(Image.fromarray(B2),150))
H=max(c.height for c in R)
for i,c in enumerate(R): print(c.size);fini(c,round(130*c.height/H),f'mort{i}',.6,24,0,1.0)
