import numpy as np, subprocess, wave, os
SR=32000
rng=np.random.default_rng(7)
def midi(m): return 440*2**((m-69)/12)
def sc(deg,scale,root):
    o,i=divmod(deg,len(scale)); return midi(root+scale[i]+12*o)
def seq(items,start=0):
    b=start;out=[]
    for d,du in items:
        if d is not None: out.append((b,d,du))
        b+=du
    assert abs(b-start-sum(x[1] for x in items))<1e-9
    return out,b-start
def env(n,a,r):
    t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.clip((t[-1]-t)/max(r,1e-4),0,1)
def band(n,c,w):
    sp=np.fft.rfft(rng.standard_normal(n)); fr=np.fft.rfftfreq(n,1/SR)
    x=np.fft.irfft(sp*np.exp(-((fr-c)/w)**2),n); return x/(x.std()+1e-9)
def tal(f,dur=.5,k=7):
    n=int(dur*SR); t=np.arange(n)/SR
    x=np.sin(2*np.pi*f*t)*np.exp(-t*k)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*(k+4))+.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*(k+9))
    return x*np.minimum(1,t/.003)
def gam(f,dur=1.2,k=3):  # logam gamelan, peluruhan panjang
    n=int(dur*SR); t=np.arange(n)/SR
    x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*(k+d)) for a,r,d in ((1,1,0),(.45,2.01,1),(.3,2.92,2.5),(.18,4.1,4)))
    return x*np.minimum(1,t/.004)
def gong(f,dur=4.5):
    n=int(dur*SR); t=np.arange(n)/SR
    x=np.sin(2*np.pi*f*t*(1+.02*np.exp(-t*3)))*np.exp(-t*.9)+.4*np.sin(2*np.pi*f*1.51*t)*np.exp(-t*1.4)+.2*np.sin(2*np.pi*f*2.3*t)*np.exp(-t*2)
    return x*np.minimum(1,t/.01)
def sal(f,dur,grace=None,vib=.012,breath=.07):
    n=max(int(dur*SR),int(.12*SR)); t=np.arange(n)/SR
    fr=np.full(n,f)
    if grace:
        k=int(.07*SR); fr[:k]=grace; fr=np.convolve(np.pad(fr,(200,200),'edge'),np.ones(400)/400,'same')[200:-200]
    v=1+vib*np.sin(2*np.pi*5.2*t)*np.clip((t-.25)/.5,0,1)
    ph=2*np.pi*np.cumsum(fr*v)/SR
    x=np.sin(ph)+.2*np.sin(2*ph)+.08*np.sin(3*ph)+breath*band(n,2000,900)
    return x*env(n,.05,min(.15,dur*.5))
def bow(f,dur):  # rebab / biola: gesek
    n=max(int(dur*SR),int(.15*SR)); t=np.arange(n)/SR
    v=1+.01*np.sin(2*np.pi*5.6*t)*np.clip((t-.15)/.3,0,1); ph=2*np.pi*np.cumsum(f*v*np.ones(n))/SR
    x=sum(np.sin(k*ph)/k for k in range(1,9))+.05*band(n,3000,1500)
    return x*env(n,.08,min(.2,dur*.5))*.6
def pluck(f,dur,k=4.5):
    n=int(dur*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.exp(-t*k)*np.minimum(1,t/.004)
def kec(f,dur=1.0):  # kecapi
    n=int(dur*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.25*np.sin(6*np.pi*f*t)+.1*np.sin(8*np.pi*f*t))*np.exp(-t*3.2)*np.minimum(1,t/.002)
def oud(f,dur=.5):  # gambus
    n=int(dur*SR); t=np.arange(n)/SR
    x=sum(np.sin(2*np.pi*f*k*t)/k**.8 for k in range(1,7))*np.exp(-t*6)
    return x*np.minimum(1,t/.002)+.1*band(n,2500,1500)*np.exp(-t*80)
def angk(f,dur=.5):  # angklung: tabung bambu digoyang
    n=int(dur*SR); t=np.arange(n)/SR
    base=np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2*t)+.15*np.sin(2*np.pi*f*3*t)
    trem=.55+.45*(np.sin(2*np.pi*13*t)>0)
    return base*trem*np.exp(-t*5)*np.minimum(1,t/.004)
def thump(dur=.35,f0=55):
    n=int(dur*SR); t=np.arange(n)/SR
    ph=2*np.pi*np.cumsum(f0+20*np.exp(-t*9))/SR
    return np.sin(ph)*np.exp(-t*9)+.12*band(n,600,300)*np.exp(-t*60)
def slap():
    n=int(.16*SR); t=np.arange(n)/SR
    return (band(n,1800,1200)*.6+np.sin(2*np.pi*210*t)*.5)*np.exp(-t*28)
def tung():
    n=int(.25*SR); t=np.arange(n)/SR
    return np.sin(2*np.pi*(190-30*t)*t)*np.exp(-t*14)*.9+.1*band(n,900,400)*np.exp(-t*50)
def tak():
    n=int(.08*SR); t=np.arange(n)/SR
    return band(n,3200,1500)*np.exp(-t*55)*.8
def tick(a=1.0):
    n=int(.06*SR); t=np.arange(n)/SR
    return band(n,7000,3000)*np.exp(-t*70)*a
class Track:
    def __init__(s,bpm,bars,beats=4):
        s.B=60/bpm; s.L=int(round(bars*beats*s.B*SR)); s.bars=bars; s.beats=beats; s.l={}
    def add(s,lane,beat,sig,g=1.0):
        a=s.l.setdefault(lane,np.zeros(s.L)); i=int(round(beat*s.B*SR))%s.L
        n=len(sig); e=min(n,s.L-i); a[i:i+e]+=sig[:e]*g
        if n>e: m=min(n-e,s.L); a[:m]+=sig[e:e+m]*g
    def finish(s,name,w,rev=.25,lpf=9000,drive=1.5):
        mix=np.zeros(s.L)
        for k,v in s.l.items(): mix+=v*w.get(k,1.0)
        n=int(.8*SR); ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*5); ir[0]=0
        r=np.convolve(mix,ir/np.abs(ir).sum()*3,'full')[:s.L]
        # gema dilipat agar sambungan ulang tidak terputus
        tail=np.convolve(mix,ir/np.abs(ir).sum()*3,'full')[s.L:s.L+n]; r[:len(tail)]+=tail
        mix=mix+rev*r
        sp=np.fft.rfft(mix); fr=np.fft.rfftfreq(len(mix),1/SR); sp[fr>lpf]=0; mix=np.fft.irfft(sp,len(mix))
        mix=np.tanh(mix/np.abs(mix).max()*drive)*.85
        mix*=0.2/np.sqrt((mix**2).mean())*1.0; mix=np.clip(mix,-.97,.97)
        pcm=(mix*32767).astype(np.int16)
        with wave.open(name+'.wav','wb') as wv: wv.setnchannels(1);wv.setsampwidth(2);wv.setframerate(SR);wv.writeframes(pcm.tobytes())
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',name+'.wav','-ac','1','-b:a','64k',name+'.mp3'],check=True)
        os.remove(name+'.wav'); print(name,round(s.L/SR,1),'s',os.path.getsize(name+'.mp3')//1024,'KB')
