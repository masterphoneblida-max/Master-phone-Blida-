"""Cut list -> src/honor/edl.json, plus voice track, footage proxy and sound effects.
usage: prepare.py SOURCE.mp4"""
import json, subprocess, sys
import numpy as np
SRC = sys.argv[1]; FPS = 30; SR = 48000
# (chapter, source in, source out) - pauses, repeats and false starts are left out
CUTS = [
 ("hook",18.45,24.20),
 ("intro",0.12,6.32),
 ("exchange",7.50,18.45),
 ("topics",24.20,25.56),("topics",26.12,29.95),
 ("place",36.20,41.18),("place",41.55,43.86),
 ("bought",45.38,47.20),("bought",47.64,49.60),("bought",49.84,52.80),("bought",53.40,54.90),
 ("global",64.10,66.42),("global",66.76,68.66),
 ("keyboard",71.10,79.60),("world",82.96,85.98),
 ("review",91.28,101.36),("review",101.56,103.84),
 ("gift",103.92,108.12),("gift",108.30,112.84),
 ("bye",134.66,140.00),("bye",158.84,162.10),
]
raw = subprocess.run(["ffmpeg","-v","error","-i",SRC,"-vn","-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
a = np.frombuffer(raw,np.float32).reshape(-1,2)
m = np.abs(a).mean(1); h = SR//100
e = np.convolve(m[:len(m)//h*h].reshape(-1,h).mean(1),np.ones(5)/5,"same")
def snap(t,r=.12):
    i0=max(0,int((t-r)*100)); i1=min(len(e),int((t+r)*100)+1)
    return (i0+int(e[i0:i1].argmin()))/100
edl=[]; out=[]; frame=0; fade=int(.012*SR); ramp=np.linspace(0,1,fade)[:,None]
for ch,i,o in CUTS:
    i,o=snap(i),snap(o); n=round((o-i)*FPS)
    x=a[int(i*SR):int(i*SR)+n*SR//FPS].copy()
    x=np.pad(x,((0,n*SR//FPS-len(x)),(0,0))); x[:fade]*=ramp; x[-fade:]*=ramp[::-1]
    out.append(x); edl.append(dict(chapter=ch,src=round(i,3),from_=frame,frames=n)); frame+=n
for c in edl: c["from"]=c.pop("from_")
json.dump(edl,open("src/honor/edl.json","w"),indent=1)
voice=np.concatenate(out).astype(np.float32).tobytes()
# only a low-cut and loudness levelling: the voice itself is untouched
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af","highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11","-ar",str(SR),"public/honor/voice.wav"],input=voice,check=True)
# sound effects, synthesised here so there is no licensing question
def wav(name,x):
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-",f"public/sfx/{name}.wav"],input=(x/np.abs(x).max()*.8).astype(np.float32).tobytes(),check=True)
rng=np.random.default_rng(1); n=int(.55*SR); t=np.arange(n)/SR; y=0.; z=np.zeros(n); w=rng.normal(size=n)
k=.01+.25*np.exp(-((t-.27)/.11)**2)
for j in range(n): y+=k[j]*(w[j]-y); z[j]=y
wav("whoosh",z*np.exp(-((t-.27)/.13)**2))
n=int(.7*SR); t=np.arange(n)/SR
wav("hit",np.sin(2*np.pi*(45*t+ (110/18)*(1-np.exp(-18*t))))*np.exp(-6*t)+.25*rng.normal(size=n)*np.exp(-60*t))
n=int(.12*SR); t=np.arange(n)/SR
wav("pop",np.sin(2*np.pi*(500*t+2500*t*t))*np.exp(-35*t))
print(frame/FPS,"s"); [print(c) for c in edl]
