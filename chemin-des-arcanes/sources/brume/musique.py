"""Musique de la Brume : la prise générée (cloches), compressée, posée sur des nappes synthétisées ici, le tout en boucle exacte de 88 s."""
import numpy as np, scipy.io.wavfile as w, scipy.signal as ss
r,x=w.read('zik.wav');x=x/32768.;L=88*r;rng=np.random.default_rng(3)
# boucle : les deux dernières secondes se fondent dans le début
f=2*r;y=x[:L].copy();k=np.sin(np.linspace(0,np.pi/2,f))[:,None];q=x[L:L+f] if len(x)>=L+f else np.pad(x[L:],((0,f-len(x[L:])),(0,0)));y[:f]=y[:f]*k+q*np.sqrt(1-k**2)
# compression lente
e=np.abs(y).max(1);b,a=ss.butter(1,3/(r/2));e=np.maximum(ss.filtfilt(b,a,np.tile(e,3))[L:2*L],1e-4);g=np.minimum((.05/e)**.45,5.);y*=g[:,None];y/=np.abs(y).max();y*=.55
t=np.arange(L)/r;pad=np.zeros((L,2));H=lambda n:440*2**((n-69)/12)
AC=[[38,45,50,57,64],[38,43,50,55,60],[38,45,52,55,60],[38,45,50,53,60]]
for i,A in enumerate(AC):
    c=(i+.5)*22;d=np.abs((t-c+44)%88-44);env=np.clip((15-d)/8,0,1);env=np.sin(env*np.pi/2)**2
    for j,n in enumerate(A):
        for dt in(-.06,0,.07):
            fq=round(H(n+dt)*88)/88 # nombre entier de périodes : la boucle ne claque pas
            ph=rng.random()*6.28;s=sum(np.sin(2*np.pi*fq*h*t+ph*h)/h**(1.9 if j<2 else 2.3) for h in range(1,9));lf=.75+.25*np.sin(2*np.pi*(round((.05+.03*j)*88)/88)*t+ph)
            p=.5+.35*np.sin(j*2.1+dt*30);a_=[.9,.7,.8,.5,.34][j];pad[:,0]+=s*env*lf*a_*(1-p);pad[:,1]+=s*env*lf*a_*p
pad/=np.abs(pad).max()
# souffle
n=rng.normal(size=(L,2));b,a=ss.butter(2,[300/(r/2),1500/(r/2)],'band');n=ss.lfilter(b,a,np.vstack([n,n,n]),axis=0)[L:2*L];n/=np.abs(n).max();n*=(.6+.4*np.sin(2*np.pi*2/88*t))[:,None]
# réverbération circulaire du tout
ir=rng.normal(size=(int(3.5*r),2))*np.exp(-np.arange(int(3.5*r))/r*1.7)[:,None];ir/=np.sqrt((ir**2).sum(0));F=np.fft.rfft(pad,axis=0)*np.fft.rfft(np.pad(ir,((0,L-len(ir)),(0,0))),axis=0);wet=np.fft.irfft(F,L,axis=0);wet/=np.abs(wet).max()
z=y+.2*pad+.26*wet+.02*n;z/=np.abs(z).max()/.8
print('raccord',np.abs(z[0]-z[-1]).max(),'pas moyen',np.abs(np.diff(z,axis=0)).mean(),'rms',20*np.log10(np.sqrt((z**2).mean())))
for a_ in range(0,88,8):print(a_,round(20*np.log10(np.sqrt((z[a_*r:(a_+8)*r]**2).mean())),1),end=' ')
z=np.vstack([z,z[:int(.3*r)]]) # un peu de rab : le jeu boucle de 0,06 à 88,06 s, sans dépendre du silence ajouté par le mp3
w.write('brume.wav',r,(z*32767).astype('int16'))
