"""Fighting Carrizal. Efectos originales de combate, PCM mono, sin muestras externas."""
from pathlib import Path
import numpy as np
import wave, json, base64
out=Path(__file__).resolve().parent
sr=44100
rng=np.random.default_rng(413)
tau=np.pi*2
bank={}
def start(duration):
    global t,y
    t=np.arange(round(duration*sr))/sr
    y=np.zeros_like(t)
def noise(lo,hi):
    f=np.fft.rfftfreq(len(t),1/sr)
    filt=(1-np.exp(-(f/lo)**4))*np.exp(-(f/hi)**4)
    a=np.fft.irfft(np.fft.rfft(rng.standard_normal(len(t)))*filt,len(t))
    return a/a.std()
def env(delay,attack,decay):
    x=np.maximum(t-delay,0)
    return (1-np.exp(-x/attack))*np.exp(-x/decay)
def dust(delay,vol,lo,hi,decay,attack=.00065):
    y[:]+=noise(lo,hi)*env(delay,attack,decay)*vol
def drum(delay,vol,top,base,fall,decay,attack=.00045):
    x=np.maximum(t-delay,0)
    phase=tau*(x*base+(top-base)*fall*(1-np.exp(-x/fall)))
    y[:]+=vol*(np.sin(phase)+.17*np.sin(phase*2.013))*env(delay,attack,decay)
def bell(delay,vol,note,decay):
    for mult,weight in [(1,1),(2.01,.31),(3.85,.13)]:
        drum(delay,vol*weight,note*mult*1.012,note*mult,.012,decay/mult)
def room(amount,tail):
    dry=y.copy()
    for echo,level in [(.012,.35),(.021,-.28),(.038,.23),(.054,.14)]:
        s=int(echo*sr)
        y[s:]+=dry[:-s]*level*amount
    ir=noise(270,5200)*env(.016,.01,tail)
    ir/=np.linalg.norm(ir)
    n=2*len(y)
    y[:]+=np.fft.irfft(np.fft.rfft(ir,n)*np.fft.rfft(dry,n),n)[:len(y)]*.36*amount
def wav(name,a,rate=sr):
    with wave.open(str(out/(name+'.wav')),'wb') as w:
        w.setparams((1,2,rate,0,'NONE','NONE'))
        w.writeframes((np.clip(a,-1,1)*32766).astype('<i2').tobytes())
def save(name,peak,drive=1.6,reverb=.18,tail=.04):
    y[:]=np.tanh(drive*y)
    if reverb:room(reverb,tail)
    freq=np.fft.rfftfreq(len(t),1/sr)
    a=np.fft.irfft(np.fft.rfft(y)*(1-np.exp(-(freq/34)**4)),len(t))
    a*=np.minimum(1,t/.0003)*np.clip((t[-1]-t)/.014,0,1)
    bank[name]=a*peak/max(abs(a))
    wav(name,bank[name])
def mix(name,duration,events):
    start(duration)
    for d,key,vol in events:
        pos=round(d*sr)
        a=bank[key][:len(y)-pos]
        y[pos:pos+len(a)]+=a*vol
    wav(name,y/max(1,abs(y).max()/.93))
