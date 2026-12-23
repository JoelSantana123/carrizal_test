"""Efectos de personaje originales para Fighting Carrizal."""
from pathlib import Path
import sys
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import sintesis as s
from sintesis import start, drum, bell, dust, save, rng, tau, sr
s.out=Path(__file__).resolve().parent

# Alba. Resonancia de la cámara de aire y golpe de goma.
start(.38)
drum(0,.71,290,92,.007,.054)
for h,v in [(176,.43),(231,.32),(388,.17),(521,.07)]:
    drum(.002,v,h*.94,h,.018,.063)
dust(0,.38,650,5100,.008)
dust(.006,.21,130,680,.024)
save('bote',.74,1.3,.54,.07)
start(.61)
dust(0,.29,320,3800,.023)
drum(0,.53,320,103,.015,.08)
for h in (372,613,914,1631):
    drum(.007,.16,h,h,.01,.111)
for i in range(10):
    dust(.04+i*.012,.15,1000,4800,.055,.014)
dust(.18,.09,420,1500,.062,.015)
save('aro',.73,1.35,.49,.09)
start(.31)
for d,h in [(0,1260),(.108,970)]:
    x=np.maximum(s.t-d,0)
    phase=np.cumsum(h*(1+.18*np.sin(x*47)+.035*np.sin(x*270)))*tau/sr
    s.y+=np.sin(phase)*s.env(d,.011,.029)*.31
    dust(d,.2,570,3700,.038,.007)
save('suela',.46,1.1,.37)

# Metal ligero de la jaula y trino del canario.
start(.38)
for d,g in [(0,1),(.029,.62),(.073,.34),(.112,.19)]:
    dust(d,.26*g,1200,8200,.011)
    drum(d,g*.28,550,216,.006,.02)
    for h in (808,1295,1877,2822,3471):
        drum(d,.092*g,h*rng.uniform(.97,1.03),h,.017,.05)
save('jaula',.55,1.45,.25)
start(.63)
for d,h,j,w in [(0,1710,2930,.098),(.118,2480,1950,.055),(.199,1960,3250,.129),(.353,2590,2110,.095)]:
    x=np.clip((s.t-d)/w,0,1)
    phase=np.cumsum(h+(j-h)*x+104*np.sin(x*12))*tau/sr
    s.y+=(np.sin(phase)+.12*np.sin(phase*2))*np.sin(np.pi*x)**1.4*.18
    dust(d,.03,2300,6000,.034,.01)
save('canario',.32,1,.45,.064)

start(.57)
for i,d in enumerate([0,.146,.278,.391]):
    g=1-i*.17
    dust(d,g*.45,85,392,.041,.013)
    dust(d+.012,g*.19,740,3600,.024,.009)
    dust(d+.067,g*.14,510,4900,.022,.006)
    drum(d,g*.15,183,58,.028,.049,.008)
save('alas',.61)

# Pala, almohada y campana.
start(.26)
dust(0,.31,920,7100,.009)
drum(0,.54,711,402,.008,.033)
drum(0,.39,310,175,.006,.036)
drum(.004,.23,856,787,.015,.028)
save('padel',.69,1.6,.59,.056)
start(.36)
dust(0,.49,75,275,.047,.005)
dust(.01,.12,550,3000,.079,.023)
drum(0,.32,182,72,.015,.046)
save('pillow',.58)
start(1.02)
dust(0,.16,510,3400,.013)
for h,g in [(322,.22),(642,.24),(772,.12),(952,.09),(1293,.13),(1798,.07),(2750,.044)]:
    drum(0,g,h,h,.01,.21)
    drum(.001,g*.46,h+4,h+4,.01,.24)
save('campana',.54,1.1,.49,.1)

# Ladrido con formantes cambiantes.
for key,pitch,length in [('bark',1,.21),('mini',1.45,.155)]:
    start(.41)
    x=np.clip(s.t/length,0,1)
    f=pitch*(156+193*np.sin(np.pi*x**.62)+rng.normal(0,39,len(x)))
    phase=np.cumsum(f)*tau/sr
    for i in range(1,13):
        g=np.exp(-((f*i-696*pitch)/360)**2)+.55*np.exp(-((f*i-1470*pitch)/440)**2)
        s.y+=np.sin(phase*i)*g*.33*np.sin(np.pi*x**.58)**1.2
    dust(.005,.19,280,2100,.058,.01)
    dust(length*.61,.1,182,810,.037,.006)
    save(key,.53,1.84,.32)

start(.55)
for d,h,g in [(0,1280,.27),(.055,1590,.17)]:
    dust(d,.18,2200,8800,.006)
    bell(d,g,h,.116)
    drum(d,.12,h*2.7,h*2.7,.01,.073)
save('cristal',.48,1.14,.28)
start(.51)
for i in range(17):
    d=rng.uniform(0,.189)
    dust(d,.13,1600,7900,.011)
    drum(d,.13,rng.uniform(700,3000),rng.uniform(600,1800),.005,.028)
drum(0,.55,417,118,.009,.038)
dust(0,.44,750,6100,.031)
save('plato',.65)
start(.56)
for i in range(22):
    dust(rng.uniform(0,.24),.076,1200,6500,.029,.006)
for i,h in enumerate([784,988,1318]):
    bell(.018+i*.074,.106,h,.083)
save('brote',.45,1.16,.41)
start(.39)
for d,g in [(0,1),(.054,.65),(.092,.51),(.122,.38)]:
    dust(d,.34*g,340,1850,.023,.005)
    dust(d+.011,.16*g,2300,7300,.017,.003)
    drum(d+.019,.27*g,421,140,.009,.026)
save('hojas',.54)

keys=list(s.bank)
s.mix('demo',9.9,[(d,k,1) for d,k in zip([.08,.61,1.42,2,2.52,3.37,4.14,4.64,5.25,6.45,6.99,7.53,8.1,8.76,9.42],keys,strict=True)])
s.wav('escucha',np.fft.irfft(np.fft.rfft(s.y)[:len(s.y)//4+1],len(s.y)//2)/2,22050)
print(keys)
