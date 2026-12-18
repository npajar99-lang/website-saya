# Musik bergaya Minang (sintesis): saluang, bansi, rabab, talempong, gandang, gong.
# Semua melodi dibangkitkan program (bukan lagu rakyat tertentu). Skala pentatonik.
import sys
from lib import *
import numpy as np

def mk_phrase(r, beats=16, cells=((1,1),(.5,.5,1),(2,),(1,.5,.5),(1,1,2)), lo=2, hi=9, start=None, rest_p=.12):
    """Melodi jalan acak berundak pada tangga nada, berakhir di nada pokok (derajat kelipatan 5)."""
    out=[]; t=0; d=start if start is not None else r.integers(lo+1,hi-2)
    while t<beats-1e-9:
        cell=cells[r.integers(len(cells))]
        for du in cell:
            if t>=beats-1e-9: break
            du=min(du,beats-t)
            if t+du>=beats-1e-9:           # nada terakhir: tenang di nada pokok
                d=min(range(lo,hi+1),key=lambda x:(abs(x-d)+ (0 if x%5==0 else 3)))
                out.append((d,du)); t+=du; break
            if r.random()<rest_p and du<=1: out.append((None,du))
            else:
                step=r.choice([-2,-1,-1,0,1,1,2,3,-3],p=[.1,.2,.2,.08,.2,.1,.06,.03,.03])
                d=int(np.clip(d+step,lo,hi)); out.append((d,du))
            t+=du
    return out

def place(T,lane,ph,start,fn,S,R,g=1.0,dur_scale=.97,**kw):
    b=start
    for d,du in ph:
        if d is not None: T.add(lane,b,fn(sc(d,S,R),du*T.B*dur_scale,**kw),g)
        b+=du

def bansi(f,dur,**k):   # suling bambu: napas lebih banyak, getar halus
    n=max(int(dur*SR),int(.12*SR)); t=np.arange(n)/SR
    v=1+.006*np.sin(2*np.pi*4.6*t)*np.clip((t-.2)/.4,0,1); ph=2*np.pi*np.cumsum(f*v*np.ones(n))/SR
    x=np.sin(ph)+.12*np.sin(2*ph)+.04*np.sin(3*ph)+.16*band(n,2600,1200)*np.clip(1-t*6,.35,1)
    return x*env(n,.06,min(.14,dur*.5))
def serunai(f,dur,**k): # serunai: bunyi nasal, harmonik ganjil
    n=max(int(dur*SR),int(.12*SR)); t=np.arange(n)/SR
    v=1+.012*np.sin(2*np.pi*5.5*t)*np.clip((t-.15)/.3,0,1); ph=2*np.pi*np.cumsum(f*v*np.ones(n))/SR
    x=sum(np.sin(k_*ph)/k_ for k_ in (1,3,5,7,9))*.7+.05*band(n,2200,900)
    return x*env(n,.03,min(.12,dur*.5))
def tal_pattern(T,lane,b0,S,R,pat,g=.4,k=6,off=5):
    for s8,dg in pat:
        if dg is not None: T.add(lane,b0+s8*.5,tal(sc(dg+off,S,R),.5,k),g)

def build(name,bpm,S,R,order,lead,melodies,feel,seed,w,rev=.3,drive=1.4):
    r=np.random.default_rng(seed); ph={k:mk_phrase(r,**v) for k,v in melodies.items()}
    bars=len(order)*4; T=Track(bpm,bars)
    for k,key in enumerate(order):
        st=k*16; p=ph[key]
        place(T,'lead',p,st,lead[0],S,R,.85,**lead[1])
        if feel.get('echo'): place(T,'lead2',p,st+.5,lead[0],S,R,.3,**lead[1])
        for bar in range(4):
            b0=st+bar*4; rt=feel['root'][bar%len(feel['root'])]
            if feel.get('bass',True):
                T.add('bass',b0,pluck(midi(R-12+rt),2.0*T.B,3),.7)
                if feel.get('bass2',True): T.add('bass',b0+2,pluck(midi(R-12+rt+(0 if bar%2 else 7)),1.5*T.B,3.5),.55)
            if feel.get('tal'): tal_pattern(T,'t1',b0,S,R,feel['tal'][bar%len(feel['tal'])],.42)
            if feel.get('tal2'): tal_pattern(T,'t2',b0,S,R,feel['tal2'][bar%len(feel['tal2'])],.3,off=10)
            for item in feel.get('drum',[]):
                bt,kind,g=item; fn={'thump':thump,'slap':slap,'tung':tung,'tak':tak}[kind]
                T.add('gnd',b0+bt,fn(),g)
            if feel.get('shaker'):
                for s8 in range(8): T.add('sh',b0+s8*.5,tick(1 if s8%2 else .5),.28)
        if feel.get('gong') and k%2==0: T.add('gong',st,gong(midi(R-24),5),.55)
    T.finish(name,w,rev=rev,drive=drive); return name

LS=(sal,{'vib':.015,'breath':.09}); LB=(bansi,{}); LR=(bow,{}); LSE=(serunai,{})
S1=[0,3,5,7,10]      # pentatonik minor (nuansa saluang)
S2=[0,2,4,7,9]       # pentatonik mayor (riang)
S3=[0,2,3,7,8]       # ragam sendu
C_LONG=((2,),(1,1),(2,1,1),(1,1,2)); C_MID=((1,1),(1,.5,.5),(2,),(.5,.5,1),(1,1,2)); C_FAST=((.5,.5,.5,.5),(.5,.5,1),(1,.5,.5),(.5,.5,.5,.5),(1,1))

TRACKS={
 'rabab':   dict(bpm=62,S=S3,R=57,order=list('ABABCA'),lead=LR,melodies={'A':dict(cells=C_LONG,lo=3,hi=9),'B':dict(cells=C_LONG,lo=4,hi=10),'C':dict(cells=C_LONG,lo=2,hi=8)},feel=dict(root=[0,0,-3,-5],tal=[[(0,2),(3,4),(6,2)]],gong=True,drum=[(0,'thump',.45)],echo=False),seed=11,w=dict(lead=1.25,bass=.75,t1=.55,gnd=.6,gong=.8),rev=.45),
 'bansi':   dict(bpm=84,S=S2,R=62,order=list('ABABCB'),lead=LB,melodies={'A':dict(cells=C_MID,lo=5,hi=11),'B':dict(cells=C_MID,lo=6,hi=12),'C':dict(cells=C_LONG,lo=5,hi=10)},feel=dict(root=[0,-3,-5,-3],tal=[[(0,2),(2,4),(4,2),(6,4)]],drum=[(0,'thump',.5),(2,'thump',.4),(3,'slap',.3)],echo=True),seed=23,w=dict(lead=1.25,bass=.7,t1=.6,gnd=.6,lead2=.7),rev=.4),
 'randai':  dict(bpm=138,S=S2,R=60,order=list('ABABCABA'),lead=LS,melodies={'A':dict(cells=C_FAST,lo=5,hi=11,rest_p=.08),'B':dict(cells=C_FAST,lo=6,hi=12,rest_p=.08),'C':dict(cells=C_MID,lo=4,hi=10)},feel=dict(root=[0,-3,-5,-7],tal=[[(0,0),(1,2),(2,4),(3,2),(4,4),(5,2),(6,4),(7,2)]],tal2=[[(.5,2),(2.5,4),(4.5,0),(6.5,4)]],drum=[(0,'thump',1),(1,'slap',.6),(1.5,'thump',.5),(2.5,'thump',.8),(3,'slap',.7)],shaker=True),seed=35,w=dict(lead=1.0,bass=.8,t1=.9,t2=.7,gnd=.9,sh=.5),rev=.2),
 'batimbo': dict(bpm=108,S=S2,R=60,order=list('ABABAB'),lead=LS,melodies={'A':dict(cells=C_MID,lo=5,hi=10),'B':dict(cells=C_MID,lo=6,hi=11)},feel=dict(root=[0,-3,0,-5],tal=[[(0,0),(1,2),(2,4),(3,2),(4,0),(5,2),(6,4),(7,2)],[(0,2),(1,4),(2,2),(3,0),(4,2),(5,4),(6,2),(7,0)]],tal2=[[(.5,4),(1.5,2),(2.5,4),(3.5,2),(4.5,4),(5.5,2),(6.5,4),(7.5,2)]],drum=[(0,'thump',.8),(2,'tung',.6),(3,'tak',.4)],shaker=True),seed=47,w=dict(lead=.9,bass=.7,t1=1,t2=.8,gnd=.7,sh=.4),rev=.25),
 'surau':   dict(bpm=54,S=S1,R=55,order=list('ABAC'),lead=LS,melodies={'A':dict(cells=C_LONG,lo=3,hi=8,rest_p=.15),'B':dict(cells=C_LONG,lo=4,hi=9),'C':dict(cells=C_LONG,lo=2,hi=7)},feel=dict(root=[0,0,-5,-3],gong=True,bass2=False,drum=[]),seed=59,w=dict(lead=1.3,bass=.8,gong=1),rev=.55,drive=1.1),
 'gadang':  dict(bpm=96,S=S2,R=57,order=list('ABABCB'),lead=LB,melodies={'A':dict(cells=C_MID,lo=5,hi=11),'B':dict(cells=C_MID,lo=5,hi=10),'C':dict(cells=C_FAST,lo=6,hi=12)},feel=dict(root=[0,-3,-5,-3],tal=[[(0,0),(2,2),(4,4),(6,2)],[(0,2),(2,4),(4,2),(6,0)]],drum=[(0,'thump',.7),(1.5,'tak',.35),(2,'tung',.5),(3,'slap',.45)],gong=True,echo=True),seed=71,w=dict(lead=1.2,bass=.75,t1=.6,gnd=.65,gong=.6,lead2=.6),rev=.35),
 'gandang': dict(bpm=150,S=S3,R=57,order=list('ABAB'*2),lead=LSE,melodies={'A':dict(cells=C_FAST,lo=4,hi=9,rest_p=.18),'B':dict(cells=C_MID,lo=5,hi=10,rest_p=.18)},feel=dict(root=[0,0,-3,-5],drum=[(0,'thump',1),(.5,'tak',.35),(1,'slap',.6),(1.5,'thump',.55),(2,'tung',.6),(2.5,'tak',.4),(3,'slap',.7),(3.5,'thump',.5)],shaker=True,tal=[[(0,2),(3,4),(5,2),(7,0)]]),seed=83,w=dict(lead=.85,bass=.8,gnd=1.1,sh=.6,t1=.6),rev=.15,drive=1.7),
 'malam':   dict(bpm=72,S=S1,R=57,order=list('ABCABA'),lead=LS,melodies={'A':dict(cells=C_LONG,lo=4,hi=9),'B':dict(cells=C_MID,lo=5,hi=10),'C':dict(cells=C_LONG,lo=3,hi=8)},feel=dict(root=[0,-3,-5,-2],tal=[[(0,2),(3,4),(6,2)]],drum=[(0,'thump',.45),(2,'thump',.3)],echo=True,gong=True),seed=97,w=dict(lead=1.2,lead2=.8,bass=.75,t1=.5,gnd=.6,gong=.7),rev=.5),
 'pasa':    dict(bpm=118,S=S2,R=62,order=list('ABABCB'),lead=LS,melodies={'A':dict(cells=C_FAST,lo=5,hi=11,rest_p=.1),'B':dict(cells=C_MID,lo=6,hi=12),'C':dict(cells=C_MID,lo=4,hi=10)},feel=dict(root=[0,-5,-3,-7],tal=[[(0,0),(1,4),(2,2),(3,4),(4,0),(5,4),(6,2),(7,4)]],tal2=[[(1,2),(3,0),(5,2),(7,4)]],drum=[(0,'thump',.9),(1,'slap',.55),(2,'thump',.7),(3,'slap',.6)],shaker=True),seed=101,w=dict(lead=1.0,bass=.75,t1=.8,t2=.6,gnd=.8,sh=.45),rev=.25),
 'piriang': dict(bpm=132,S=S3,R=60,order=list('ABCABA'),lead=LB,melodies={'A':dict(cells=C_FAST,lo=5,hi=11),'B':dict(cells=C_MID,lo=6,hi=12),'C':dict(cells=C_FAST,lo=4,hi=10)},feel=dict(root=[0,-3,-5,-3],tal=[[(0,0),(1,2),(2,4),(3,2),(4,0),(5,2),(6,4),(7,2)]],tal2=[[(.5,2),(2.5,4),(4.5,2),(6.5,0)]],drum=[(0,'thump',.9),(1,'tak',.4),(2,'tung',.6),(2.5,'thump',.5),(3,'slap',.6)],shaker=True,echo=True),seed=113,w=dict(lead=1.1,lead2=.6,bass=.75,t1=.8,t2=.6,gnd=.8,sh=.4),rev=.28),
}

if __name__=='__main__':
    names=sys.argv[1:] or list(TRACKS)
    for n in names:
        c=TRACKS[n]
        build(n,c['bpm'],c['S'],c['R'],c['order'],c['lead'],c['melodies'],c['feel'],c['seed'],c['w'],c.get('rev',.3),c.get('drive',1.4))
