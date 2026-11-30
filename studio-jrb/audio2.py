import json,sys,numpy as np,wave
ev=json.loads(sys.argv[1]); out=sys.argv[2]; bed=(sys.argv[3] if len(sys.argv)>3 else 'A')
P={'A':dict(bpm=104,ch=(220,277.18,329.63),pl=None,h16=False,seed=1),
   'B':dict(bpm=92,ch=(261.63,329.63,392.0),pl=(523.25,659.25,783.99,659.25),h16=False,seed=2),
   'C':dict(bpm=122,ch=(196.0,246.94,293.66),pl=None,h16=True,seed=3),
   'D':dict(bpm=84,ch=(174.61,220.0,261.63,329.63),pl=(349.23,440.0,523.25,440.0),h16=False,seed=4,vinyl=True)}[bed]
sr=44100; n=int(ev['dur']*sr); a=np.zeros(n); rng=np.random.default_rng(P['seed'])
def add(sig,t):
    i=int(t*sr); j=min(n,i+len(sig))
    if i<n: a[i:j]+=sig[:j-i]
beat=60/P['bpm']
tk=np.arange(int(.18*sr))/sr; kick=np.sin(2*np.pi*(55+90*np.exp(-tk*30))*tk)*np.exp(-tk*18)*0.5
th=np.arange(int(.05*sr))/sr; hat=rng.standard_normal(len(th))*np.exp(-th*90)*0.06
ts=np.arange(int(.15*sr))/sr; snare=rng.standard_normal(len(ts))*np.exp(-ts*25)*0.18
for k in range(int(ev['dur']/beat)+1):
    t=k*beat
    if ev['dur']-t<1.2: break
    add(kick if k%2==0 else kick*0.5,t)
    if bed in 'CD' and k%2==1: add(snare,t)
    add(hat,t+beat/2)
    if P['h16']: add(hat*0.6,t+beat/4); add(hat*0.6,t+3*beat/4)
tt=np.arange(n)/sr
pad=sum(np.sin(2*np.pi*f*tt) for f in P['ch'])*0.03*(0.6+0.4*np.sin(2*np.pi*tt/4))
pad*=np.minimum(1,tt/1.0)*np.minimum(1,np.maximum(0,ev['dur']-tt)/0.8); a+=pad
if P['pl']:
    tp=np.arange(int(.3*sr))/sr
    for k in range(int(ev['dur']/beat)):
        f=P['pl'][k%len(P['pl'])]; sig=(np.sin(2*np.pi*f*tp)+0.3*np.sin(4*np.pi*f*tp))*np.exp(-tp*9)*0.08
        if ev['dur']-k*beat>1.2: add(sig,k*beat)
if P.get('vinyl'): a+=rng.standard_normal(n)*0.006
tp=np.arange(int(.09*sr))/sr; pop=np.sin(2*np.pi*(900+600*np.exp(-tp*40))*tp)*np.exp(-tp*45)*0.35
for t in ev['pops']: add(pop,t)
tw=np.arange(int(.35*sr))/sr; w=rng.standard_normal(len(tw)); w=np.convolve(w,np.ones(40)/40,'same')*np.sin(np.pi*tw/.35)*0.25
for t in ev['whoosh'][1:]: add(w,max(0,t-0.15))
a=a/np.max(np.abs(a))*0.8; d=(a*32767).astype(np.int16)
f=wave.open(out,'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(d.tobytes()); f.close()
