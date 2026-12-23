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
def blow(name,low,length,peak,crack,weight):
    start(length)
    # Piel y tejido, resonancia corporal y un golpe hueco desplazado.
    dust(0,.39*crack,1300,10600,.004)
    dust(.001,.28,350,2450,.018*weight)
    dust(.006,.29,100,580,.034*weight)
    drum(.001,.86,low*3.35,low,.008*weight,.033*weight)
    drum(.004,.39,low*2.16,low*1.33,.019,.036*weight)
    for i in range(5):
        d=.002+.0032*i+rng.uniform(0,.0018)
        dust(d,.3*crack/(i+1)**.68,800,7600,.006*weight)
    if weight>1:
        dust(.019,.15,850,4000,.023)
        drum(.023,.42,143,low*.77,.016,.047*weight)
    save(name,peak,1.55,.17*weight,.04*weight)
blow('tap',136,.151,.51,.89,.68)
blow('hit',99,.233,.65,1,.97)
blow('kick',84,.30,.71,1.25,1.12)
blow('slam',66,.41,.81,1.09,1.55)
for name,length,peak in [('swing',.15,.34),('whizz',.235,.41),('windup',.185,.49)]:
    start(length)
    p=t/length
    for i,(l,h) in enumerate([(920,5600),(400,2150),(115,760),(52,320)]):
        y[:]+=noise(l,h)*(.064+.056*i)*np.exp(-((p-(.27+i*.098))/(.15+.018*i))**2)
    if name=='windup':drum(.042,.23,540,81,.021,.032)
    save(name,peak,1.22,.13)
start(.28)
dust(0,.49,700,7650,.008)
dust(.003,.22,300,1200,.017)
drum(.001,.44,480,171,.004,.024)
for hz,level in [(748,.23),(1119,.16),(1773,.07),(2643,.05)]:
    bell(.003,level,hz,.041)
save('block',.59,1.43,.26)
start(.79)
p=t/.79
# Pulsos acelerados siguiendo la duración real de la carga.
pulse=.5+.5*np.cos(tau*(5*t+6*t*t))
for f in [91,92.4,182,273]:
    phase=tau*np.cumsum(f*(1+1.6*p*p))/sr
    y[:]+=.12*np.sin(phase)*(.28+.72*pulse)*p**.65
y[:]+=(noise(85,580)*.17+noise(750,4800)*.05)*(.25+.75*pulse)*p**.8
save('charge',.38,1.5,0)
start(.39)
for delay,note in [(0,880),(.049,1320),(.085,1760)]:bell(delay,.19,note,.058)
dust(0,.10,3300,9900,.028)
save('ready',.44,1,.43,.062)
for name,critical in [('crush',False),('finish',True)]:
    start(1.02 if critical else .59)
    dust(0,.74,1150,11500,.009)
    dust(.002,.52,150,2100,.035)
    drum(0,.89,317,63,.013,.067)
    for i in range(8):
        d=.007+i**1.5*.004
        dust(d,.38/(1+i*.36),600,7800,.01)
    drum(.03,.61,139,47,.032,.083)
    dust(.026,.32,53,440,.068)
    if critical:
        # Segundo acento tras la pausa de impacto.
        drum(.155,.79,178,42,.038,.113)
        dust(.152,.44,120,1640,.072)
        dust(.154,.47,1100,9700,.021)
        for f in [523,784,1046]:bell(.158,.088,f,.145)
    save(name,.91 if critical else .865,1.87,.74 if critical else .5,.127 if critical else .078)
start(.51)
for i,(l,h) in enumerate([(1100,6500),(470,2500),(140,950),(55,450)]):
    y[:]+=noise(l,h)*(.067+i*.016)*env(.025+i*.027,.049,.073+i*.013)
drum(.038,.099,782,136,.077,.102,.018)
save('launch',.39,1.28,.53,.085)
def mix(name,duration,events):
    start(duration)
    for d,key,vol in events:
        pos=round(d*sr)
        a=bank[key][:len(y)-pos]
        y[pos:pos+len(a)]+=a*vol
    wav(name,y/max(1,abs(y).max()/.93))
mix('combo',1.17,[(0,'swing',1),(.074,'tap',1),(.222,'swing',1),(.30,'hit',1),(.465,'whizz',1),(.59,'slam',1),(.59,'launch',1)])
mix('cargado',1.89,[(0,'charge',1),(.79,'ready',1),(1.05,'windup',1),(1.145,'crush',1),(1.145,'launch',1)])
mix('demo',6.55,[(.12,'swing',1),(.54,'swing',1),(.62,'block',1),(1.12,'swing',1),(1.195,'tap',1),(1.34,'swing',1),(1.425,'hit',1),(1.62,'whizz',1),(1.73,'kick',1),(1.73,'launch',1),(2.55,'charge',1),(3.34,'ready',1),(3.60,'windup',1),(3.69,'crush',1),(3.69,'launch',1),(4.68,'swing',1),(4.76,'block',1),(5.14,'whizz',1),(5.27,'finish',1),(5.27,'launch',1)])
# Copia ligera para el reproductor del chat.
wav('escucha',np.fft.irfft(np.fft.rfft(y)[:len(y)//4+1],len(y)//2)/2,22050)
print(len(bank),'efectos',round(sum(map(len,bank.values()))/sr,2),'s')

