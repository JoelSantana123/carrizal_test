'use strict';
const lab={cpu:0,percent:0,boxes:false,paths:true,rate:0};
const labRates=[1,.5,.25],bots=['Quieta','Defensiva','Agresiva'];
function resetLabStats(){
 lab.hit=null;lab.path=[];lab.areas=[];
 if(mode==='training')players[1].damage=lab.percent
}
function practiceBot(f,b,dt){
 if(lab.cpu===2)return brain(f,b,dt);
 f.axis=0;f.down=false;f.block=lab.cpu===1&&f.shield>12?.08:0
}
function labSound(){
 if(!enabled){
  enabled=true;
  try{localStorage.fcSound='on'}catch{}
 }
 unlockMenuAudio();
 const f=players[0];
 const id=['hojas','padel','bark','pillow','mini','cristal','campana','plato','brote','canario','aro','alas','open','tip','cut','palmas'][f.p.id];
 sound(id);
 if(page==='fight')notice(f,audio?.state==='running'?'SONIDO ON':'ACTIVA AUDIO',.85)
}
function labList(){
 return ['Continuar','Reiniciar / Z','CPU / '+bots[lab.cpu],'Daño CPU / '+lab.percent+'%','Colisiones / '+(lab.boxes?'ON':'OFF'),'Trayectoria / '+(lab.paths?'ON':'OFF'),'Tiempo / x'+labRates[lab.rate],'Controles','Menú principal',enabled?'Probar sonido / M':'Activar sonido / M']
}
function labChange(n,dir=1){
 if(n===0)return change('fight');
 if(n===1)return startFight();
 if(n===2){lab.cpu=(lab.cpu+dir+3)%3;players[1].cpuCharge=null;players[1].queue=[];players[1].brain=0}
 if(n===3){lab.percent=(lab.percent+dir*10+310)%310;players[1].damage=lab.percent}
 if(n===4)lab.boxes=!lab.boxes;
 if(n===5)lab.paths=!lab.paths;
 if(n===6)lab.rate=(lab.rate+dir+3)%3;
 if(n===7){prev='pause';return change('controls')}
 if(n===8)return change('home');
 if(n===9)labSound();
 if(page==='pause')syncPad()
}
function recordHit(f,b,m,damage,frames){
 const last=lab.hit;
 const count=f.combo;
 lab.hit={damage,frames,count,sum:count>1&&last?last.sum+damage:damage,stun:Math.round(b.stun*60),sweet:m.sweet};
 lab.path=flightPath(b).points
}
function labHud(){
 plaque(320,42,232,34,ink);
 const h=lab.hit;
 label(h?'GOLPE '+h.damage+' / '+h.count+(h.count===1?' HIT / ':' HITS / ')+h.sum+'%'+(h.sweet?' PUNTA':''):(enabled?'ESC / AJUSTES   M / PROBAR SONIDO':'SIN AUDIO   M / ACTIVAR SONIDO'),320,49,1,h?.sweet?gold:paper);
 label((h?'PAUSA '+h.frames+'F / ATURD. '+h.stun+'F':bots[lab.cpu])+' / X'+labRates[lab.rate],320,62,1,blue);
 if(!tactile)footer('Z REINICIO   B CAJAS   V TRAYECTORIA   N TIEMPO   I CPU   - + DAÑO   ESC AJUSTES')
}
function labWorld(){
 if(lab.paths)for(const [x,y] of lab.path){
  oval(ctx,x,y-60,5,5,ink);oval(ctx,x,y-60,3,3,gold)
 }
 if(!lab.boxes)return;
 ctx.save();ctx.lineWidth=2;
 for(const f of players){
  const w=bodyWidth(f),h=hurtHeight(f);
  rect(ctx,f.x-w,f.y-h,w*2,h,'#26caff55');ctx.strokeStyle=f.inv?paper:'#5efaff';ctx.strokeRect(f.x-w,f.y-h,w*2,h);
  const m=f.move;
  if(!m)continue;
  const shapes=m.powered?heavyShape(f,m):basicShapes(f,m);
  for(const z of shapes){
   ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,Math.PI*2);ctx.strokeStyle=z.tip?gold:'#ff5868';ctx.fillStyle='#ff223f77';ctx.fill();ctx.stroke()
  }
 }
 for(const a of lab.areas){
  ctx.strokeStyle='#ff6387';ctx.strokeRect(a.x-a.w,a.y-a.h,2*a.w,2*a.h)
 }
 ctx.restore()
}
function labKey(k){
 const n={KeyM:9,KeyZ:1,KeyI:2,Minus:3,Equal:3,NumpadAdd:3,NumpadSubtract:3,KeyB:4,KeyV:5,KeyN:6}[k];
 if(!n)return false;
 labChange(n,k==='Minus'||k==='NumpadSubtract'?-1:1);return true
}
