import numpy as np, wave
SR=48000; BPM=144; BT=60/BPM; BAR=4*BT; ST=BT/4; N=int((20*BAR+1.2)*SR); rng=np.random.default_rng(7)
tx=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=0,hi=1e9,sl=4):
    n=len(x)+SR//4; X=np.fft.rfft(x,n); f=np.fft.rfftfreq(n,1/SR)+1e-6; g=1/(1+(f/hi)**(2*sl))**.5
    if lo: g=g/(1+(lo/f)**(2*sl))**.5
    return np.fft.irfft(X*g,n)[:len(x)]
def note(n): return 440*2**((n-69)/12)
def put(buf,x,t,g=1.,pan=0.):
    i=int(round(t*SR)); 
    if i<0: x=x[-i:]; i=0
    m=min(len(x),N-i); 
    if m<=0: return
    buf[0,i:i+m]+=x[:m]*g*np.sqrt((1-pan)/2)*1.414; buf[1,i:i+m]+=x[:m]*g*np.sqrt((1+pan)/2)*1.414
def reverb(b,d=1.6,wet=.3,hi=6000):
    n=int(d*SR); out=b.copy()
    for c in range(2):
        ir=rng.normal(size=n)*np.exp(-np.arange(n)/SR*6.9/d); ir=filt(ir,250,hi,2); ir/=np.sqrt((ir**2).sum()); L=N+n; out[c]+=wet*np.fft.irfft(np.fft.rfft(b[c],L)*np.fft.rfft(ir,L),L)[:N]
    return out
def bell(n,d=.42):
    t=tx(d); f=note(n); sq=lambda f:np.tanh(5*np.sin(2*np.pi*f*t)); x=sq(f)*.6+sq(f*1.483)*.5+.25*np.sin(2*np.pi*f*2.01*t); e=np.exp(-t*11)*.75+np.exp(-t*60)*.6; return np.tanh(filt(x*e,f*.8,7500,2)*2.2)*.6*np.minimum(1,(d-t)*60)
def kick():
    t=tx(.36); ph=2*np.pi*np.cumsum(46+190*np.exp(-t*38))/SR; x=np.sin(ph)*np.exp(-t*8.5); x[:240]+=rng.normal(size=240)*.35*np.linspace(1,0,240); return np.tanh(x*3.2)*.95*np.minimum(1,(.36-t)*40)
def clap():
    t=tx(.3); x=rng.normal(size=len(t)); e=sum(np.where(t>=o,np.exp(-(t-o)*(140 if o<.02 else 19)),0) for o in(0,.009,.018,.027)); return np.tanh(filt(x*e,900,8500,2)*1.8)*.75
def hat(d=.05):
    t=tx(d*3); return filt(rng.normal(size=len(t))*np.exp(-t/d*2.6),7500,17000,3)*.8
def sub(n,d,n0=None):
    t=tx(d); f=note(n)*np.ones(len(t)); 
    if n0 is not None: f=note(n)+(note(n0)-note(n))*np.exp(-t*22)
    x=np.sin(2*np.pi*np.cumsum(f)/SR); e=np.minimum(1,t*300)*np.minimum(1,(d-t)*70)*np.exp(-t*1.2); y=np.tanh(x*e*5.5)+.35*np.tanh(np.sin(4*np.pi*np.cumsum(f)/SR)*e*8); return filt(y,28,2600,2)*.62
def vox(n,d=.22,fm=(720,1150,2500)):
    t=tx(d); f=note(n)*(1-.05*t/d); p=np.cumsum(f)/SR%1; s=(2*p-1)+.2*rng.normal(size=len(t)); S=sum(filt(s,a*.88,a*1.12,3)*g for a,g in zip(fm,(1,.7,.35))); return np.tanh(S*np.minimum(1,t*90)*np.exp(-t*7)*np.minimum(1,(d-t)*50)*5)*.6
def crash(d=2.2):
    t=tx(d); return filt(rng.normal(size=len(t))*np.exp(-t*2.3),2800,15000,2)*.7
def riser(d):
    t=tx(d); x=rng.normal(size=len(t)); a=filt(x,300,1500,2); b=filt(x,1500,9000,2); k=t/d; tone=np.sin(2*np.pi*np.cumsum(110*2**(k*2.5))/SR)*.25; return (a*(1-k)+b*k+tone)*k**2.2*.7
def boom(d=1.7):
    t=tx(d); ph=2*np.pi*np.cumsum(28+75*np.exp(-t*9))/SR; return np.tanh((np.sin(ph)*2.6+filt(rng.normal(size=len(t)),40,500,2)*1.5*np.exp(-t*6))*np.exp(-t*2.4))*.95*np.minimum(1,(d-t)*8)
def whoosh(d=.4):
    t=tx(d); x=rng.normal(size=len(t)); e=np.sin(np.pi*(t/d)**2)**2; return filt(x,500,5200,2)*e*.75
def roar(d=1.1,f0=62):
    t=tx(d); f=f0*(1+.5*np.exp(-t*5))*(1+.05*np.sin(2*np.pi*31*t)); s=(2*(np.cumsum(f)/SR%1)-1)+.9*rng.normal(size=len(t))*.6; S=filt(s,120,420,2)+.7*filt(s,600,1100,2)+.3*filt(s,1800,2800,2); return np.tanh(S*np.minimum(1,t*9)*np.exp(-t*2.2)*4)*.6*np.minimum(1,(d-t)*10)
def ting(n,d=2.4):
    t=tx(d); f=note(n); return sum(np.sin(2*np.pi*f*r*t)*g*np.exp(-t*q) for r,g,q in((1,.6,2),(2.76,.25,4),(5.4,.12,8)))*.5
mel=np.zeros((2,N)); drum=np.zeros((2,N)); bass=np.zeros((2,N)); fx=np.zeros((2,N)); air=np.zeros((2,N)); duck=np.ones(N)
K,C=kick(),clap()
def dk(t,a=.75,r=.16):
    i=int(t*SR); m=min(int(r*2.2*SR),N-i); 
    if m>0: duck[i:i+m]=np.minimum(duck[i:i+m],1-a*np.exp(-np.arange(m)/SR/r*1.6))
# F sharp minor. (step, note)
A=[(0,73),(2,73),(3,76),(6,73),(8,71),(10,73),(12,69),(14,68)]; B=[(0,73),(2,73),(3,78),(6,76),(8,73),(10,71),(11,69),(12,71),(14,73)]
Cc=[(0,69),(2,69),(3,73),(6,69),(8,68),(10,69),(12,66),(14,65)]; D=[(0,66),(2,69),(3,73),(6,78),(8,77),(10,73),(12,77),(13,78),(14,80)]
SEQ=[A,B,Cc,D]; ROOT=[30,30,26,25]
for b in range(20):
    t0=b*BAR
    if b<4: # intro: far away and slow
        for s,n in SEQ[b]:
            if s in(0,3,6,8,12): put(air,filt(bell(n-12,.9),0,1500 if b<3 else 2600,2),t0+s*ST,.55,.25*(-1)**s)
        for n in (ROOT[b]+24,ROOT[b]+31,ROOT[b]+36+(3 if b<2 else 4)):
            t=tx(BAR+.3); put(air,filt(sum(2*((note(n)*q*t)%1)-1 for q in(.996,1,1.005)),80,520,2)*np.minimum(1,t*3)*np.minimum(1,(BAR+.3-t)*4)*.12,t0)
        put(fx,boom(1.6),t0,.55 if b else .8)
    drop=4<=b<12 or 14<=b<18
    if drop:
        second=b>=14; r=ROOT[b%4 if not second else (b-14)%4]; q=SEQ[b%4 if not second else (b-14)%4]
        for s,n in q: put(mel,bell(n),t0+s*ST,.62,.12*(-1)**s); 
        if second or b>=8:
            for s,n in q: put(mel,bell(n+12,.25),t0+s*ST,.2,.5*(-1)**s)
        ks=[0,4,8,12,14] if b%2 else [0,4,8,10,12]
        if b in(7,11,17): ks=[0,4,8,10,12,13,14,15]
        for s in ks: put(drum,K,t0+s*ST,1.); dk(t0+s*ST)
        for s in(4,12): put(drum,C,t0+s*ST,.8)
        for s in range(16):
            if s%4==2: put(drum,hat(.13),t0+s*ST,.42,.2)
            else: put(drum,hat(.035),t0+s*ST,.3 if s%2==0 else .17,-.2)
        if b%2: 
            for j in range(6): put(drum,hat(.025),t0+(14+j/3)*ST,.28,.4)
        for s,d in((0,2.8),(3,1),(6,1.8),(8,1.8),(10,1),(11,1),(14,1.9)): put(bass,sub(r+(12 if s in(11,) else 0),d*ST,r+12 if s==14 else None),t0+s*ST,.85)
        for s in((6,14) if b%2==0 else (3,6,11)): put(mel,vox(54+(0 if s!=11 else 3)),t0+s*ST,.5,.35*(-1)**s)
    if 12<=b<14: # break
        for s,n in SEQ[b-12]:
            if s%4 in(0,2) or s==3: put(air,ting(n),t0+s*ST,.42,.3*(-1)**s)
        for n in (ROOT[2+b-12]+24,ROOT[2+b-12]+31,ROOT[2+b-12]+40): 
            t=tx(BAR+.2); put(air,filt(sum(2*((note(n)*q*t)%1)-1 for q in(.996,1,1.005)),80,900,2)*np.minimum(1,t*3)*np.minimum(1,(BAR+.2-t)*5)*.13,t0)
        if b==13:
            for j in range(16): put(drum,C,t0+j*ST if j<8 else t0+(8+(j-8)*.75)*ST,.12+.035*j)
    if b>=18:
        for n in ((42,49,54,58,61) if b==18 else ()): 
            t=tx(2.9); put(air,filt(sum(2*((note(n)*q*t)%1)-1 for q in(.996,1,1.005)),60,1700,2)*np.minimum(1,t*30)*np.exp(-t*.9)*np.minimum(1,(2.9-t)*3)*.13,t0)
        if b==18:
            for s,n in((0,78),(3,82),(6,85),(10,90)): put(air,ting(n,3),t0+s*ST,.5,.3*(-1)**s)
put(fx,riser(2*BAR),2*BAR-.02,.6); put(fx,riser(2*BAR),12*BAR-.02,.75)
for t in(4,14): put(fx,crash(),t*BAR,.8); put(fx,boom(),t*BAR,.9)
put(fx,crash(),8*BAR,.5); put(fx,crash(3),18*BAR,.8); put(fx,boom(2.4),18*BAR,1.); put(fx,boom(1.8),12*BAR,.9)
import json,os
for t in json.load(open('cuts.json')) if os.path.exists('cuts.json') else []:
    if t['k']=='w': put(fx,whoosh(),t['t']-.36,.42)
    if t['k']=='r': put(fx,roar(f0=t.get('f',62)),t['t'],.5)
    if t['k']=='h': put(fx,boom(.7),t['t'],.55); put(fx,C,t['t'],.45)
# silence just before each drop
gate=np.ones(N)
for d in(4,14): i=int((d*BAR-BT*.75)*SR); j=int(d*BAR*SR); gate[i:j]=np.linspace(1,0,j-i)**2*.5
# crackle
cr=np.where(rng.random(N)>.9996,rng.normal(size=N),0)*.35; cr=filt(cr,1200,6000,1)+filt(rng.normal(size=N),200,5000,1)*.004; cr[int(4*BAR*SR):]*=.25
air[:,:int(4*BAR*SR)]*=.6; mel=reverb(mel,.9,.22)*(.45+.55*duck); air=reverb(air,2.8,.7,5000); drum=reverb(drum,.5,.06); fx=reverb(fx,1.6,.18); bass=bass*duck
# the tape stops at the end of the first drop
mix=(mel*.62+air*.95+drum*.92+bass*.8)*gate+fx*.62*np.where(np.arange(N)>0,1,1)+cr*.5
i=int(11.5*BAR*SR); j=int(12*BAR*SR); L=j-i; k=np.arange(L)/L; pos=i+np.cumsum(np.maximum(0,1-k**1.4)); 
for c in range(2): mix[c,i:j]=np.interp(pos,np.arange(N),mix[c])*(1-k**5)
mix=np.tanh(mix*1.35)*.93; f=np.ones(N); f[-int(.8*SR):]=np.linspace(1,0,int(.8*SR)); mix*=f; mix/=abs(mix).max()/.94
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T*32767).astype('<i2').tobytes()); w.close()
for b in range(20): s=mix[:,int(b*BAR*SR):int((b+1)*BAR*SR)]; print(b,'rms %.2f'%np.sqrt((s**2).mean()),end=' ')
