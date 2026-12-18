from lib import *
def phr(items,tot=16):
    o,d=seq(items)
    if d>tot+1e-9: raise AssertionError((d,items))
    if d<tot-1e-9: print('  frasa pendek',d,'dari',tot)
    return o
def put(T,lane,ph,start,fn,g=1.0,oct_=0,scale=None,root=None,**kw):
    for (b,d,du) in ph: T.add(lane,start+b,fn(sc(d+oct_*len(scale),scale,root),du*T.B,**kw),g)

# ---------- 1. Saluang Senja (Minang, pelan) ----------
def senja():
    T=Track(72,24); S=[0,3,5,7,10]; R=57
    P1=phr([(2,2),(3,1),(2,1),(0,2),(1,2),(0,4),(None,2)])
    P2=phr([(2,1),(3,1),(4,2),(3,2),(2,2),(3,1),(2,1),(1,2),(0,2)])
    P3=phr([(4,2),(5,1),(4,1),(3,2),(2,2),(3,2),(2,1),(1,1),(0,2),(None,0)][:-1]+[(None,0)] ) if False else phr([(4,2),(5,1),(4,1),(3,2),(2,2),(3,2),(2,1),(1,1),(0,2)])
    order=[(P1,0),(P2,0),(P1,0),(P3,0),(P2,0),(P1,0)]
    for k,(p,o) in enumerate(order):
        st=k*16
        for (b,d,du) in p: T.add('lead',st+b,sal(sc(d+5*o,S,R+12),du*T.B,grace=sc(d+5*o-1,S,R+12) if du>=2 else None,vib=.016,breath=.09),.8)
    for bar in range(24):
        b0=bar*4; rt=[0,0,-3,-5][bar%4]; T.add('bass',b0,pluck(midi(R-12+rt),3.2*T.B,2),.7)
        for j,dg in enumerate([0,2,4]): T.add('tal',b0+[0,1.5,2.5][j],tal(sc(dg+5,S,R),.8,5),.28)
        T.add('gnd',b0,thump(.5),.55); T.add('gnd',b0+2,thump(.4),.35); T.add('reb',b0+3,slap(),.25)
    T.finish('senja',{'lead':1.2,'bass':.8,'tal':.6,'gnd':.7,'reb':.5},rev=.4)
# ---------- 2. Talempong Pacik (Minang, riang cepat) ----------
def pacik():
    T=Track(128,32); S=[0,2,4,7,9]; R=60
    A=phr([(7,.5),(8,.5),(9,1),(8,.5),(7,.5),(6,1),(7,.5),(8,.5),(9,.5),(10,.5),(9,2),(None,0)][:-1]+[(None,0)] ) if False else phr([(7,.5),(8,.5),(9,1),(8,.5),(7,.5),(6,1),(7,.5),(8,.5),(9,.5),(10,.5),(9,1),(8,.5),(7,.5),(6,1),(5,1),(None,2),(7,1),(None,0)][:-1]+[(5,1)] ) if False else phr([(7,.5),(8,.5),(9,1),(8,.5),(7,.5),(6,1),(7,.5),(8,.5),(9,.5),(10,.5),(9,1),(8,.5),(7,.5),(6,1),(5,2),(None,2)])
    Bm=phr([(9,1),(10,1),(11,2),(10,1),(9,1),(7,2),(9,1),(7,1),(6,2),(5,1),(6,1),(7,2)])
    order=[A,A,Bm,A,A,Bm,A,Bm]
    for k,p in enumerate(order):
        st=k*16
        for (b,d,du) in p: T.add('lead',st+b,sal(sc(d,S,R),du*T.B*.95,vib=.01),.7)
        for bar in range(4):
            b0=st+bar*4
            for s8,dg in zip((0,1.5,3,4.5,6,7.5),(0,2,4,2,4,2)): T.add('t1',b0+s8*.5,tal(sc(dg+5,S,R),.45),.5)
            for s8,dg in zip((.5,2,3.5,5,6.5),(2,4,0,4,2)): T.add('t2',b0+s8*.5,tal(sc(dg+10,S,R),.4),.35)
            T.add('b',b0,pluck(midi(R-12+[0,-3,-5,-7][bar]),.7),.7); T.add('b',b0+2,pluck(midi(R-12+[0,-3,-5,-7][bar]),.5),.6)
            T.add('g',b0,thump(),1); T.add('g',b0+1.5,thump(.2),.5); T.add('g',b0+2.5,thump(),.8); T.add('g',b0+3.5,thump(.2),.5)
            T.add('r',b0+1,slap(),.6); T.add('r',b0+3,slap(),.7)
            for s8 in range(8): T.add('sh',b0+s8*.5,tick(1 if s8%2 else .5),.35)
    T.finish('pacik',{'lead':1,'t1':.9,'t2':.7,'b':.8,'g':.9,'r':.6,'sh':.5},rev=.2)
# ---------- 3. Degung Sunda ----------
def degung():
    T=Track(84,24); S=[0,1,5,7,8]; R=62
    A=phr([(5,2),(6,1),(5,1),(3,2),(4,2),(5,2),(7,2),(5,2)])
    Bp=phr([(7,2),(8,1),(7,1),(6,2),(5,2),(3,2),(4,1),(3,1),(2,2)])
    C=phr([(5,1),(6,1),(7,2),(8,2),(7,1),(6,1),(5,2),(3,1),(4,1),(5,2)])
    order=[A,Bp,A,C,Bp,A]
    for k,p in enumerate(order):
        st=k*16
        for (b,d,du) in p: T.add('lead',st+b,sal(sc(d,S,R),du*T.B*.97,grace=sc(d-1,S,R) if du>=2 else None,vib=.014),.8)
        for bar in range(4):
            b0=st+bar*4; fig=[0,2,1,2,3,2,1,2]
            for s8,dg in enumerate(fig): T.add('bon',b0+s8*.5,gam(sc(dg+10,S,R)*1.0,.5,6),.38 if s8%2 else .5)
            for s,dg in ((0,0),(2,1)): T.add('sar',b0+s,gam(sc(dg+5,S,R),1.4,3),.5)
            T.add('kd',b0,thump(.5,70),.9); T.add('kd',b0+1.5,tak(),.5); T.add('kd',b0+2,tung(),.7); T.add('kd',b0+3,tak(),.45); T.add('kd',b0+3.5,tak(),.35)
        T.add('gong',st,gong(midi(R-24)),.9); T.add('gong',st+8,gong(midi(R-24+7)),.6)
    T.finish('degung',{'lead':1.15,'bon':.8,'sar':.7,'kd':.85,'gong':.9},rev=.35)
# ---------- 4. Kecapi Suling (Sunda, tenang) ----------
def kecapi():
    T=Track(64,24); S=[0,1,5,7,8]; R=55
    M1=phr([(7,3),(8,1),(7,2),(5,2),(6,3),(5,1),(3,4)])
    M2=phr([(5,2),(6,2),(8,4),(7,2),(5,2),(6,2),(5,2)])
    M3=phr([(8,2),(9,2),(8,2),(7,2),(5,3),(6,1),(5,4)])
    order=[M1,M2,M1,M3,M2,M1]
    for k,p in enumerate(order):
        st=k*16
        for (b,d,du) in p: T.add('lead',st+b,sal(sc(d,S,R),du*T.B*.98,grace=sc(d-1,S,R) if du>=3 else None,vib=.015,breath=.1),.75)
        for bar in range(4):
            b0=st+bar*4; ch=[[0,2,4],[0,2,3],[1,3,4],[0,2,4]][bar]
            pat=[ch[0],ch[1],ch[2],ch[1],ch[0],ch[1],ch[2],ch[2]+1]
            for s8,dg in enumerate(pat): T.add('kec',b0+s8*.5,kec(sc(dg+5,S,R),1.4),.6 if s8%2==0 else .42)
            T.add('kec',b0,kec(sc(ch[0],S,R),2.2),.55)
        T.add('gong',st,gong(midi(R-24),5),.5)
    T.finish('kecapi',{'lead':1.2,'kec':1,'gong':.6},rev=.5,drive=1.2)
# ---------- 5. Jaipongan Riang ----------
def jaipong():
    T=Track(122,32); S=[0,2,5,7,9]; R=62
    A=phr([(7,1),(None,.5),(7,.5),(8,1),(9,1),(8,.5),(7,.5),(5,1),(6,1),(7,2),(None,1),(7,.5),(8,.5),(9,1),(10,1),(9,1),(8,2),(7,1),(None,1)][:-1]+[(None,1)]) if False else phr([(7,1),(None,.5),(7,.5),(8,1),(9,1),(8,.5),(7,.5),(5,1),(6,1),(7,2),(7,.5),(8,.5),(9,1),(10,1),(9,1),(8,2),(7,1)])
    Bp=phr([(9,.5),(10,.5),(11,1),(10,1),(9,1),(10,.5),(9,.5),(8,1),(7,1),(8,.5),(9,.5),(10,1),(9,1),(8,1),(7,2),(5,2)])
    order=[A,A,Bp,A,A,Bp,A,Bp]
    for k,p in enumerate(order):
        st=k*16
        for (b,d,du) in p: T.add('lead',st+b,bow(sc(d,S,R),du*T.B*.95),.55)
        for bar in range(4):
            b0=st+bar*4; rt=[0,0,-3,-5][bar]
            T.add('b',b0,pluck(midi(R-12+rt),.6),.8); T.add('b',b0+1.5,pluck(midi(R-12+rt),.4),.5); T.add('b',b0+2.5,pluck(midi(R-12+rt+7),.4),.6)
            T.add('k',b0,thump(.4,80),1); T.add('k',b0+.75,tak(),.55); T.add('k',b0+1,tung(),.7); T.add('k',b0+1.75,tak(),.5)
            T.add('k',b0+2.5,thump(.3,80),.8); T.add('k',b0+3,tung(),.7); T.add('k',b0+3.5,tak(),.55); T.add('k',b0+3.75,tak(),.4)
            for s8 in range(8): T.add('ket',b0+s8*.5+.25*(s8%2==1)*0,gam(sc(10+(s8%2)*2,S,R),.25,16),.28)
            for s in (0,1.5,2.5): T.add('bon',b0+s,gam(sc([5,7,9][int(s*2)%3 if s<2 else 2],S,R),.9,5),.4)
    T.finish('jaipong',{'lead':1,'b':.85,'k':1,'ket':.7,'bon':.8},rev=.25)
# ---------- 6. Angklung Riang ----------
def angklung():
    T=Track(108,32); S=[0,2,4,7,9]; R=67
    A=phr([(5,1),(7,1),(9,2),(8,1),(7,1),(5,2),(4,1),(5,1),(7,2),(5,2),(3,2)])
    Bp=phr([(7,1),(9,1),(10,2),(9,1),(7,1),(9,2),(10,1),(11,1),(12,2),(10,2),(9,2)])
    order=[A,A,Bp,A,A,Bp,A,Bp]
    for k,p in enumerate(order):
        st=k*16
        for (b,d,du) in p: T.add('ang',st+b,angk(sc(d,S,R-12),max(du*T.B*1.05,.3)),.7)
        for bar in range(4):
            b0=st+bar*4; rt=[0,-3,-5,-3][bar]
            for s,dg in zip((0,.5,1,1.5,2,2.5,3,3.5),(0,2,4,2,0,2,4,2)): T.add('ang2',b0+s,angk(sc(dg+10,S,R-12+rt*0),.2),.3)
            T.add('b',b0,pluck(midi(R-24+rt),.8),.8); T.add('b',b0+2,pluck(midi(R-24+rt+7),.6),.6)
            T.add('k',b0,thump(),.8); T.add('k',b0+2,thump(.3),.6); T.add('k',b0+1,tak(),.5); T.add('k',b0+3,tung(),.6); T.add('k',b0+3.5,tak(),.4)
            for s8 in range(8): T.add('sh',b0+s8*.5,tick(1 if s8%2 else .5),.3)
    T.finish('angklung',{'ang':1,'ang2':.8,'b':.8,'k':.8,'sh':.5},rev=.3)
# ---------- 7. Gamelan Tenang (Jawa, slendro) ----------
def gamelan():
    T=Track(56,16); S=[0,2.4,4.8,7.2,9.6]; R=60
    bal=[1,2,3,2, 5,3,2,1, 1,2,3,5, 3,2,1,0]  # balungan per ketukan (derajat 0..)
    bal=[b for b in [2,3,4,3, 2,1,0,1, 2,3,4,3, 2,1,0,1]]
    full=[]
    for rep in range(4): full+= [ (x+(0 if rep%2==0 else 0)) for x in bal ]
    nb=len(full)
    for i,dg in enumerate(full[:T.bars*4]): T.add('sar',i,gam(sc(dg,S,R),T.B*1.6,2.5),.6)
    for i in range(T.bars*4):
        dg=full[i]
        if i%2==0: T.add('bon',i+.5,gam(sc(dg+5,S,R),T.B*1.2,3.5),.38); T.add('bon',i+1.0,gam(sc((dg+2)%5+5,S,R),T.B*1.2,3.5),.3)
        else: T.add('bon',i+.5,gam(sc(dg+5,S,R),T.B*1.2,3.5),.3)
    for c in range(T.bars//2):
        T.add('gong',c*8,gong(midi(R-24)),.9)
        T.add('ken',c*8+4,gam(sc(2,S,R-12),1.8,2.5),.6); T.add('ken',c*8+2,gam(sc(3,S,R-12),1.5,3),.4); T.add('ken',c*8+6,gam(sc(1,S,R-12),1.5,3),.4)
    for bar in range(T.bars):
        T.add('kd',bar*4,thump(.5,75),.4); T.add('kd',bar*4+2,tung(),.35); T.add('kd',bar*4+3.5,tak(),.25)
    T.add('suling',0,sal(sc(4,S,R+12),8*T.B,vib=.012,breath=.1),.0)
    # suling melodi lembut
    M=phr([(5,3),(4,1),(3,2),(2,2),(3,4),(2,2),(1,2)]) if False else None
    mel=[(9,4),(8,2),(7,2),(8,4),(7,2),(6,2),(7,4),(6,2),(5,2),(6,4),(5,4)]
    o,d=seq(mel); assert d==32
    for rep in range(2):
        for (b,dg,du) in o: T.add('suling',rep*32+b,sal(sc(dg,S,R),du*T.B*.98,vib=.014,breath=.11),.6)
    T.finish('gamelan',{'sar':1,'bon':.9,'gong':.8,'ken':.7,'kd':.8,'suling':1},rev=.45,drive=1.2)
# ---------- 8. Zapin Melayu ----------
def zapin():
    T=Track(104,32); S=[0,2,3,5,7,8,11]; R=57
    A=phr([(7,1),(8,.5),(7,.5),(6,1),(5,1),(4,2),(2,1),(3,1),(4,1),(5,1),(4,2),(None,2)]) if False else phr([(7,1),(8,.5),(7,.5),(6,1),(5,1),(4,2),(5,1),(4,1),(3,2),(4,.5),(5,.5),(4,1),(2,2)])
    Bp=phr([(9,1),(10,.5),(9,.5),(8,1),(7,1),(8,2),(7,1),(6,1),(5,2),(6,.5),(7,.5),(5,1),(4,2)])
    order=[A,A,Bp,A,A,Bp,A,Bp]
    for k,p in enumerate(order):
        st=k*16
        for (b,d,du) in p: T.add('lead',st+b,sal(sc(d,S,R),du*T.B*.95,grace=sc(d-1,S,R) if du>=1.5 else None,vib=.013),.65)
        for bar in range(4):
            b0=st+bar*4; ch=[0,0,3,4][bar]; rt=[0,0,-4,-5][bar]
            osc=[0,2,4,2, 0,2,4,2][:8]
            for s8,dg in enumerate([ch,ch+2,ch+4,ch+2,ch,ch+2,ch+4,ch+5]): T.add('oud',b0+s8*.5,oud(sc(dg+7,S,R),.5),.55 if s8%2==0 else .4)
            T.add('b',b0,pluck(midi(R-12+rt),.7),.8); T.add('b',b0+2,pluck(midi(R-12+rt),.5),.6)
            T.add('r',b0,thump(.35,95),.85); T.add('r',b0+1,tak(),.6); T.add('r',b0+1.5,tak(),.4); T.add('r',b0+2,thump(.3,95),.65); T.add('r',b0+3,tung(),.6); T.add('r',b0+3.5,tak(),.45)
            for s8 in range(8): T.add('sh',b0+s8*.5,tick(1 if s8%2 else .5),.3)
    T.finish('zapin',{'lead':1,'oud':1,'b':.8,'r':.9,'sh':.5},rev=.25)
if __name__=='__main__':
    import sys
    for f in (senja,pacik,degung,kecapi,jaipong,angklung,gamelan,zapin):
        if len(sys.argv)<2 or f.__name__ in sys.argv[1:]: f()
