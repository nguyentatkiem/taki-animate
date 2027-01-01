# Tổng hợp 12 tiếng động cho phim 3D bằng công thức sóng âm. Chạy từ gốc dự án: python3 scripts/tong-hop-tieng.py
import numpy as np, subprocess, os
R=24000; rng=np.random.default_rng(7)
def T(d): return np.arange(int(R*d))/R
def env(t,a,d): return np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/d)
def quet(f): return np.sin(2*np.pi*np.cumsum(f)/R)
def loc(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/R); F*=1/(1+np.exp(-(f-lo)/(lo*.15+5)))*1/(1+np.exp((f-hi)/(hi*.1+5))); return np.fft.irfft(F,len(x))
nh=lambda t: rng.normal(size=len(t))
def boing():
    t=T(.75); f=190+150*np.exp(-t*3)*(1+.45*np.sin(2*np.pi*(13-7*t)*t)); return (quet(f)+.35*quet(2*f)+.15*quet(3*f))*env(t,.004,.22)
def sam():
    t=T(2.6); x=loc(nh(t),30,260)*env(t,.02,.8)*4+loc(nh(t),30,120)*(.6+.4*np.sin(2*np.pi*2.3*t))*env(t,.3,.9)*3; c=loc(nh(t),700,5000)*env(t,.002,.07); return x+c*2
def tl(a,b,d): 
    t=T(d); f=a*(b/a)**(t/d)*(1+.012*np.sin(2*np.pi*6.5*t)); return (quet(f)+.12*quet(2*f)+.03*loc(nh(t),1500,5000))*np.minimum(t/.03,1)*np.minimum((d-t)/.07,1)
def xi():
    t=T(1.0); return loc(nh(t),2500,8000)*np.minimum(t/.05,1)*np.exp(-np.maximum(t-.5,0)*7)*(1+.25*np.sin(2*np.pi*17*t))+.25*quet(1900+300*t)*np.minimum(t/.05,1)*np.exp(-np.maximum(t-.5,0)*9)
def ao():
    t=T(1.8); return sum(np.sin(2*np.pi*f*t+.9*np.sin(2*np.pi*(1.1+i*.3)*t))*a for i,(f,a) in enumerate([(392,1),(494,.7),(587,.6),(880,.3)]))*np.sin(np.pi*t/1.8)**1.4
def ngay():
    t=T(2.0); e=np.where(t<.95,np.sin(np.pi*t/.95)**2,.45*np.sin(np.pi*np.clip((t-1.05)/.9,0,1))**2); g=(np.sin(2*np.pi*31*t)>.2)*1.; return (loc(nh(t),90,650)*(.4+.6*g)*3+.12*loc(nh(t),1200,3500))*e
def ting():
    t=T(1.0); x=np.zeros_like(t)
    for s,f in((0,1318.5),(.13,1760)):
        k=t-s; x+=np.where(k>0,(np.sin(2*np.pi*f*k)+.4*np.sin(2*np.pi*2.76*f*k)*np.exp(-np.maximum(k,0)*18))*np.exp(-np.maximum(k,0)*6)*np.minimum(np.maximum(k,0)/.003,1),0)
    return x
def trap():
    t=T(.35); x=np.zeros_like(t)
    for s,a in((0,1),(.075,.8),(.11,.35)):
        k=t-s; x+=np.where(k>0,loc(nh(t),1500,7500)*np.exp(-np.maximum(k,0)*110)*a,0)
    return x
def coi():
    t=T(.75); g=((t<.22)|(t>.32))*1.; g=np.convolve(g,np.ones(150)/150,'same'); x=sum(np.sign(np.sin(2*np.pi*f*t))*.4+np.sin(2*np.pi*f*t) for f in(415,523)); return loc(x,250,3200)*g*np.minimum((.75-t)/.05,1)
def nuoc():
    t=T(.8); x=loc(nh(t),500,5000)*env(t,.006,.13)
    for _ in range(9):
        s=rng.uniform(.05,.55); k=np.maximum(t-s,0); x+=.45*np.sin(2*np.pi*(500+rng.uniform(0,700)+2600*k)*k)*np.exp(-k*38)*(t>s)
    return x
def dem():
    t=T(1.1); x=np.zeros_like(t)
    for i in range(9):
        k=t-i*.115; x+=np.where(k>0,loc(nh(t),2200,9000)*np.exp(-np.maximum(k,0)*75)*(.7+.3*(i%2)),0)
    return x
D={'boing':boing,'sam':sam,'truot_len':lambda:tl(520,1500,.55),'truot_xuong':lambda:tl(1400,280,.9),'xi_hoi':xi,'hoi_ao':ao,'ngay_ngu':ngay,'tinh_ting':ting,'man_trap':trap,'coi_xe':coi,'nuoc_ban':nuoc,'dem_tien':dem}
for k,f in D.items():
    x=f(); x=x-np.mean(x); x=x/np.max(np.abs(x))*.8; n=min(120,len(x)//8); x[-n:]*=np.linspace(1,0,n)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(R),'-ac','1','-i','-',f'du-lieu/tieng-dong/{k}.flac'],input=(x*32767).astype('<i2').tobytes(),check=True)
    print(k,round(len(x)/R,2),'rms',round(float(np.sqrt(np.mean(x**2))),3))
