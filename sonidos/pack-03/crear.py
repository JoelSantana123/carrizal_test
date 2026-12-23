"""Contactos secos. Las capas de roce y compresión se mezclan antes de normalizar."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import sintesis as s
from sintesis import start, drum, dust, save, rng
s.out=Path(__file__).resolve().parent

def body(base,width,edge):
    # Breve presión inicial, seguida del desplazamiento de la ropa.
    drum(.001,.56,base*1.95,base,.004,.021*width,.0015)
    dust(.001,.42,72,410,.024*width,.0018)
    dust(.003,.32,285,1120,.014*width)
    dust(0,edge,940,4100,.006)
    dust(.012,.085,420,1760,.025*width,.007)

for name,base,width,edge,peak in [
    ('nudillos',116,.74,.36,.57),('directo',92,1.04,.42,.67),
    ('gancho',74,1.5,.43,.78),('patada',87,1.14,.33,.68),
    ('talon',70,1.62,.39,.79),('peso',59,1.82,.3,.81)]:
    start(.33)
    body(base,width,edge)
    if name in ('talon','patada'):
        dust(.009,.39,570,3500,.018)
        dust(.027,.11,930,3650,.031,.009)
        dust(.017,.24,100,730,.026)
    if width>1.3:
        drum(.016,.44,120,54,.01,.042)
        dust(.023,.18,95,540,.037)
    save(name,peak,1.42,.045)

for name,base,width,peak in [('manopla',104,.85,.58),('felpa',91,1,.62),('relleno',67,1.63,.8),('orejas',116,.65,.51)]:
    start(.37)
    dust(0,.29,170,865,.015*width,.002)
    dust(.003,.46,54,315,.038*width,.004)
    drum(.002,.36,base*1.4,base,.013,.024*width,.004)
    for i in range(7):
        dust(.003+i*.006,.096,510,2450,.027*width,.009)
    if name=='orejas':dust(.047,.3,110,920,.025,.003)
    if name=='relleno':dust(.035,.31,65,363,.036,.007)
    save(name,peak,1.36,.026)
start(.28)
for d in [0,.032,.069]:
    dust(d,.27,130,710,.022,.009)
    dust(d,.08,700,2450,.018,.009)
save('roce',.32,1.12,0)

start(.27)
body(93,1,.24)
for h,g in [(154,.52),(204,.49),(327,.24)]:
    drum(.006,g,h*1.28,h,.005,.062)
dust(.003,.32,740,2600,.01)
save('balon',.69,1.22,.13)

start(.28)
body(110,.85,.32)
for d in [0,.019]:
    dust(d,.32,1270,5160,.007)
    drum(d,.37,387,170,.004,.012)
save('chola',.65,1.23,.055)

start(.31)
for d in [0,.017,.041]:
    dust(d,.35,220,2300,.009)
    for h in (233,475,831):
        drum(d,.21,h*1.08,h,.004,.023)
save('muleta',.63,1.14,.08)
start(.44)
body(70,1.65,.32)
for d,g in [(0,1),(.029,.45),(.081,.3)]:
    dust(d,g*.3,510,4900,.022)
    for h in (135,296,482,861,1634):
        drum(d,g*.16,h*1.05,h,.01,.061)
save('tambor',.73,1.36,.21)
start(.27)
for d in (0,.033):
    dust(d,.31,800,5400,.006)
    dust(d+.005,.26,210,970,.018)
    drum(d,.32,388,151,.006,.014)
for i in range(11):
    dust(rng.uniform(.012,.075),.14,1100,4050,.003)
save('mordisco',.6,1.35,.04)
start(.25)
for d,g in [(0,1),(.037,.55)]:
    drum(d,.5*g,723,292,.003,.009)
    dust(d,.42*g,540,4700,.005)
    dust(d,.31*g,200,730,.017)
save('pico',.55,1.18,.06)
start(.31)
body(96,1,.24)
for i in range(27):
    dust(rng.uniform(.002,.116),.12,1150,6600,.007)
save('ramas',.62,1.27,.05)
start(.21)
for d in (0,.029):
    dust(d,.38,340,1850,.011)
    dust(d,.22,1270,5500,.005)
    drum(d,.28,310,134,.007,.012)
save('palmas',.56,1.3,.09)
start(.3)
body(89,1,.23)
dust(.015,.26,215,1000,.034,.009)
dust(.012,.15,860,3400,.031,.013)
save('guardia',.55,1.21,.05)
start(.29)
body(83,1,.18)
for d in (0,.04,.063):
    dust(d,.36,430,1850,.008)
    drum(d,.42,360,148,.007,.015)
save('plastico',.62,1.18,.08)
start(.4)
for i in range(23):
    dust(rng.uniform(0,.11),.17,690,5000,.009,.002)
dust(.004,.18,330,1450,.082,.021)
save('crujido',.4,1.2,.06)

start(.38)
for i in range(3):
    dust(.004+i*.016,.21,100+i*170,610+i*560,.057,.024)
save('salida',.29,1.15,.06)

events=[(0,'nudillos'),(.24,'patada'),(.59,'balon'),(1.16,'talon'),
         (1.95,'manopla'),(2.19,'felpa'),(2.54,'relleno'),(3.12,'orejas'),
         (3.77,'directo'),(4.23,'gancho'),(4.75,'peso'),(5.33,'guardia'),
         (5.87,'chola'),(6.31,'muleta'),(6.83,'tambor'),(7.46,'mordisco'),
         (7.94,'pico'),(8.42,'ramas'),(8.91,'palmas'),(9.42,'plastico'),(9.96,'crujido'),(1.19,'salida'),(2.57,'salida'),(2.38,'roce')]
s.mix('demo',10.42,[(d,key,1) for d,key in events])
s.wav('escucha',np.fft.irfft(np.fft.rfft(s.y)[:len(s.y)//4+1],len(s.y)//2)/2,22050)
print(len(s.bank),'efectos')
