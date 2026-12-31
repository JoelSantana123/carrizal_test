'use strict';
// Each skill has independent recovery and cooldown, in seconds.
const skills=[
 {name:'hat',title:'Gorra',keys:['H','3'],duration:1.04,cool:3.4},
 {name:'wheel',title:'Rueda',keys:['W','5'],duration:.63,cool:4.7},
 {name:'drink',title:'Corona',keys:['E','6'],duration:.92,cool:12},
 {name:'press',title:'Flexión',keys:['Q','7'],duration:.78,cool:3},
 {name:'ult',title:'Dominada',keys:['T','8'],duration:1.21,cool:0},
 {name:'taunt',title:'Burla',keys:['Y','9'],duration:.64,cool:2}
];
let shots=[];
function skillDef(f,i){return f.p.moves?.[i]??skills[i]}
function skillName(f,i){
 if(f.p.id===7&&i===0&&shots.some(s=>s.owner===f&&s.name==='tray'))return 'Soltar';
 if(f.p.id===3&&i===3&&f.cornetto<100)return 'Pastilla';
 if(f.p.id===4&&i===3&&marucaNearWasher(f))return 'Disparar';
 if(f.p.id===9&&i===3&&f.plushReady)return 'Lanzar';
 if(f.p.id===12&&i===2&&f.cameraMode)return 'Guardar';
 if(f.p.id===12&&i===3&&f.move?.name==='instaStone')return 'Salir';
 if(f.p.id===14&&i===0&&shots.some(s=>s.owner===f&&s.name==='jdPearl'))return 'TP Perla';
 if(f.p.id===14&&i===3&&f.move?.name==='jdCape'&&f.move.stage===1)return 'Tajo!';
 return skillDef(f,i).title
}
function notice(f,text,time=.8){
 f.notice=text;f.display=time
}
function cast(f,i){
 const s=skillDef(f,i);
 if(f.p.id===10&&i===0&&!f.ground){notice(f,'EN EL SUELO',.42);return}
 if(f.p.id===3&&f.pharma>0){
  const b=nearestEnemy(f);
  const tx=!cpuSlot(f.i)&&pointer.active?camX+(pointer.x-320)/zoom:b.x;
  const ty=!cpuSlot(f.i)&&pointer.active?300+(pointer.y-camY)/zoom:b.y-60;
  carmenFirePharma(f,tx,ty);return
 }
 if(i===1){
  const ax=remote(f)?(remoteOf(f).a?.axis||0):cpuSlot(f.i)?f.axis:Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  startRescue(f,ax);return
 }
 if(f.p.id===9&&i===3&&f.plushReady){
  plushThrowBear(f,f.face);return
 }
 if(f.p.id===14&&i===0&&jdPearlTeleport(f))return;
 if(f.p.id===7){
  if(i===0&&dropTray(f))return;
  if(i===3&&(!f.gems||f.armed)){notice(f,f.armed?'YA CARGADO':'SIN PROTOGEMAS');return}
 }
 const airborne=!f.ground&&i<=4;
 if(f.p.id===4&&i===3&&marucaNearWasher(f)){
  f.move={name:'kickWasher',airborne,deck:f.ground,time:0,duration:.26,skill:3,stage:0};
  f.cd[3]=Math.max(f.cd[3],.8);f.chain=0;f.duck=false;f.vx=0;
  notice(f,'DISPARAR!',.5);sound('swing');return
 }
 if(f.p.id===3&&i===3&&f.cornetto<100){
  if(f.cd[3]>0){notice(f,Math.ceil(f.cd[3]/(mode==='training'?2:1))+' S',.45);return}
  f.move={name:'pillQuick',airborne,deck:f.ground,time:0,duration:.34,skill:3,stage:0};
  f.cd[3]=1.8;f.chain=0;f.duck=false;f.vx=0;
  notice(f,!f.crutch?'PASTILLA (-1S MULETA)':'PASTILLA',.55);sound('open');return
 }
 if(!f.ground&&!airborne||f.cd[i]>0||i===4&&f.energy<100){
 notice(f,!f.ground&&!airborne?'EN EL SUELO':i===4?'CARGA '+Math.floor(f.energy)+'/100':Math.ceil(f.cd[i]/(mode==='training'?2:1))+' S',.45);return
 }
 if(f.p.id===6&&s.name==='taunt')f.face=Math.sign(nearestEnemy(f).x-f.x)||f.face;
 f.move={name:s.name,airborne,deck:f.ground,time:0,duration:s.duration,skill:i,stage:0};
 f.cd[i]=s.name==='lift'?0:s.cool;f.chain=0;f.duck=false;f.vx=0;
 if(i===4)f.energy=0;
 notice(f,i===4?(['BARRAS DEL BARRIO','PUNTO DE ORO','LLUVIA DE GALLETAS!','RECETA DE FARMACIA!','LLUVIA DE ARRETRANCOS!','CUBATAZO!','REPIQUE!','IMPACTO!','JARDIN!','PELUCHES!','TRIPLE!','RELEVO!','ESTRENO 5 ESTRELLAS!','ESCUADRON ARCOIRIS!','DEPLOY DIAMANTE!','GRAN PASO!'][f.p.id]||'FINAL'):skillName(f,i),s.duration);
 sound(s.sfx||['swing','engine','open','jump','super','ok'][i])
}
function skillMotion(f,b){
 const m=f.move,a=m.time/m.duration;
 if(f.p.id===15)return duoCast(f,m,a);
 if(f.p.id===14)return jdCast(f,b,m,a);
 if(f.p.id===13)return moyaCast(f,b,m,a);
 if(f.p.id===12)return belenCast(f,b,m,a);
 if(f.p.id===11)return flockCast(f,m,a);
 if(f.p.id===10)return albaSpecial(f,m,a);
 if(f.p.id===9)return plushCast(f,m,a);
 if(f.p.id===8)return herbMotion(f,b,m,a);
 if(f.p.id===7)return robMotion(f,m,a);
 if(f.p.id===6)return litaMotion(f,b,m,a);
 if(f.p.id===1)return carloMotion(f,b,m,a);
 if(f.p.id===2)return nalaMotion(f,b,m,a);
 if(f.p.id===3)return carmenMotion(f,b,m,a);
 if(f.p.id===5)return leoMotion(f,b,m,a);
 if(f.p.id===4)return marucaMotion(f,b,m,a);
 if(m.name==='hat'){
 if(a>.16&&m.stage===0){
 shots.push({name:'hat',owner:f,dir:f.face,start:f.x,x:f.x+f.face*39,base:f.y-99,y:f.y-102,time:0,leg:0,hit:false});
 m.stage++;sound('whizz')
 }
 }
 if(m.name==='wheel'&&a>.24&&!m.stage){
 shots.push({name:'wheel',owner:f,dir:f.face,x:f.x+35*f.face,deck:f.ground,y:f.y-22,vy:0,time:0,hit:false});
 m.stage++;sound('engine')
 }
 if(m.name==='drink'&&a>.68&&!m.stage){
 const heal=Math.min(10,f.damage);f.damage-=heal;f.buff=4.5;f.rush=Math.max(f.rush,2.5);m.stage++;
 notice(f,(heal>0?'-'+heal+'% / ':'')+'RITMO +25%',1.2);sound('heal')
 }
 if(m.name==='press'&&a>.52&&!m.stage){f.vx=286*f.face;m.stage++;sound('swing')}
 if(m.name==='ult'){
 if(a>.18&&!m.stage){f.vy=-391;f.vx=f.face*300;m.stage++;sound('jump')}
 if(a>.54&&m.stage===1){if(cpuSlot(f.i)&&b)f.face=f.x<b.x?1:-1;f.vx=f.face*420;m.stage++;sound('whizz')}
 }
}
function skillStrike(f,b){
 if(!b)return;
 if(f.p.id===14)return jdStrike(f,b,f.move,(b.x-f.x)*f.face,b.y-f.y);
 if(f.p.id===13)return moyaStrike(f,b,f.move,(b.x-f.x)*f.face,b.y-f.y);
 if(f.p.id===12)return belenStrike(f,b,f.move,(b.x-f.x)*f.face,b.y-f.y);
 if(f.p.id===11)return flockContact(f,b,f.move);
 if(f.p.id>=7)return;
 const m=f.move,a=f.phase,dx=(b.x-f.x)*f.face,dy=b.y-f.y;
 if(f.p.id===6){
  if(m.name==='clog'&&a>=.25&&a<.7&&!m.hit){
   hitWashers(f,f.x+f.face*84,f.y-87,56,40,f.face);
   if(dx>=-8&&dx<145&&dy>=-101&&dy<53){
    m.hit=true;impact(f,b,{name:'clog',damage:19,launch:true,lift:248,knockback:1.14},f.face,b.y-78)
   }
  }
  return
 }
 if(f.p.id===1)return carloStrike(f,b,m,dx,dy);
 if(f.p.id===2)return nalaStrike(f,b,m,dx,dy);
 if(f.p.id===3)return carmenStrike(f,b,m,dx,dy);
 if(f.p.id===5)return leoStrike(f,b,m,dx,dy);
 if(f.p.id===4)return marucaStrike(f,b,m,dx,dy);
 if(m.name==='press'&&!m.hit&&a>=.61&&a<.83&&dx>=0&&dx<86&&dy>-94&&dy<52){
 m.hit=true;impact(f,b,{name:'press',damage:21,launch:true,lift:310,knockback:1.18},f.face,b.y-74)
 }
 if(m.name==='ult'&&dx>=0&&dx<105&&dy>=-105&&dy<=114){
 if(!m.first&&a>.18&&a<.43){
 m.first=true;impact(f,b,{name:'ult',damage:12,lift:332,stun:.58},f.face,b.y-78)
 }
 if(!m.hit&&a>.59&&a<.86){
 m.hit=true;impact(f,b,{name:'ult',damage:30,launch:true,lift:220,knockback:1.25},f.face,b.y-65)
 }
 }
}
function settleSpecial(s,dt,offset){
 const old=s.y+offset;s.vy+=1040*dt;s.y+=s.vy*dt;
 for(const deck of decks){
  const [l,r,y]=deck;
  if(s.x>=l&&s.x<=r&&old<=y&&s.y+offset>=y){
   s.y=y-offset;s.deck=deck;s.vy=0;return true
  }
 }
 return false
}
function advanceShots(dt){
 const spawn=[];
 shots=shots.filter(s=>{
 if(winner)return false;
 const f=s.owner,b=nearestEnemy(f,s);
 s.time+=dt;
 if(f.p.id===15)return duoCube(s,dt);
 if(f.p.id===14)return jdShot(s,b,dt);
 if(f.p.id===13)return moyaShot(s,b,dt,spawn);
 if(f.p.id===12)return belenShot(s,b,dt,spawn);
 if(f.p.id===11)return flockShot(s,dt);
 if(f.p.id===10)return advanceBasketball(s,dt);
 if(f.p.id===9)return plushShot(s,dt,spawn);
 if(f.p.id===8)return herbShot(s,b,dt);
 if(f.p.id===7){if(s.name!=='cloud')hitWashers(f,s.x,s.y,18,18,s.dir,s);return robShot(s,b,dt)}
 if(s.name==='spill')return s.time<1;
 if(s.name==='bin')return advanceBin(s,b,dt,spawn);
 if(s.name!=='washer'&&s.name!=='puddle'&&s.name!=='heap'&&s.name!=='wrapper'&&s.name!=='droppedCrutch'){
  hitWashers(f,s.x,s.y,18,18,Math.sign(s.vx||s.dir)||f.face,s);
 }
 if(f.p.id===6)return litaShot(s,b,dt);
 if(f.p.id===1)return carloProjectile(s,b,dt,spawn);
 if(f.p.id===2)return nalaProjectile(s,b,dt,spawn);
 if(f.p.id===3)return carmenProjectile(s,b,dt,spawn);
 if(f.p.id===4)return marucaProjectile(s,b,dt,spawn);
 if(s.name==='wheel'){
 s.x+=s.dir*385*dt;
 if(s.deck&&(s.x<s.deck[0]-12||s.x>s.deck[1]+12))s.deck=null;
 if(!s.deck&&!settleSpecial(s,dt,22)&&s.y>780)return false;
 if(s.time>4)return false;
 if(Math.abs(s.x-b.x)<(b.p.id===2?31:39)&&s.y>=b.y-hurtHeight(b)-14&&s.y<=b.y+14){
 impact(f,b,{name:'wheel',damage:16,launch:true,lift:210,knockback:1.10},s.dir,s.y);return false
 }
 }else{
 const t=s.time/.68,dist=Math.min(259,s.dir>0?870-s.start:s.start+230);
 if(t>=1){sound('ok');return false}
 if(t<.5){
 s.x=s.start+s.dir*(38+(dist-38)*Math.sin(t*Math.PI));
 s.y=s.base-14*Math.sin(t*6.28)
 }else{
 if(!s.leg){s.leg=1;s.hit=false}
 const k=t*2-1;
 s.x=(s.start+s.dir*dist)*(1-k)+(f.x+s.dir*12)*k;
 s.y=s.base*(1-k)+(f.y-124)*k-12*Math.sin(k*Math.PI)
 }
 const height=hurtHeight(b);
 if(!s.hit&&Math.abs(s.x-b.x)<(b.p.id===2?25:34)&&s.y>b.y-height&&s.y<b.y+3){
 s.hit=true;
 const pullDir=s.leg?(Math.sign(f.x-b.x)||-s.dir):s.dir;
 impact(f,b,s.leg?{name:'hat',damage:7,stun:.28,lift:155,knockback:.55}:{name:'hat',damage:8,stun:.24,knockback:.65},pullDir,s.y)
 }
 }
 return true
 });
 shots.push(...spawn)
}
function low(f){
 return f.duck||f.move?.name==='slide'||f.move?.name==='sweep'&&f.phase<.8||f.move?.name==='press'&&f.phase<.59||f.move?.name==='wheel'&&f.phase<.8||f.move?.name==='poop'&&f.phase<.8
}
function hurtHeight(f){
 if(f.p.id===12&&f.move?.name==='instaStone'&&(f.move.stage===1||f.move.stage===2))return 76;
 return low(f)?(f.p.hurtLow||70):(f.p.hurtH||136)
}
function drawShots(){
 for(const s of shots){
 if(s.name==='bin'||s.name==='spill'){drawBin(s);continue}
 if(s.owner.p.id===15){drawDuoCube(s);continue}
 if(s.owner.p.id===14){drawJdShot(s);continue}
 if(s.owner.p.id===13){drawMoyaShot(s);continue}
 if(s.owner.p.id===12){drawBelenShot(s);continue}
 if(s.owner.p.id===11){drawFlockShot(s);continue}
 if(s.owner.p.id===10){basketball(s.x,s.y,s.time*15*s.dir,s.strong?15:11);continue}
 if(s.owner.p.id===9){drawPlushShot(s);continue}
 if(s.owner.p.id===8){drawHerbShot(s);continue}
 if(s.owner.p.id===7){drawRobShot(s);continue}
 if(s.owner.p.id===6){
  ctx.save();ctx.translate(s.x,s.y);
  if(s.name==='flyingClog'){
   ctx.scale(s.dir,1);ctx.rotate(Math.atan2(s.vy,465));
   for(let i=-1;i<=1;i++)line(ctx,-47+Math.abs(i)*10,i*8,-13,i*8,i?paper:'#c4ea63',3);
   ctx.rotate(17*s.time);litaCell(31,0,12,.135)
  }else if(s.name==='bell'){
   if(s.finale){ctx.scale(1.7,1.7);ctx.shadowColor=gold;ctx.shadowBlur=22}
   for(let i=-1;i<=1;i++)line(ctx,i*18,-86+Math.abs(i)*22,i*18,-24,gold,3);
   ctx.rotate(Math.sin(14*s.time)*.16);litaCell(30,0,35,.26)
  }else{ctx.rotate(s.time*11);litaCell(29,0,14,.14)}
  ctx.restore();continue
 }
 if(s.owner.p.id===1){drawCarloShot(s);continue}
 if(s.owner.p.id===2){drawNalaShot(s);continue}
 if(s.owner.p.id===3){drawCarmenShot(s);continue}
 if(s.owner.p.id===4){drawMarucaShot(s);continue}
 ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir*(s.leg?-1:1),1);
 for(let i=0;i<3;i++)rect(ctx,-42-i*7,-6+i*6,27+i*5,1.5,i===1?paper:gold);
 if(s.name==='wheel'){
 ctx.rotate(s.time*16);
 for(const [r,c] of [[22,'#17101c'],[20,'#34303d'],[16,ink],[14,'#bdcada'],[12,'#45495b']])oval(ctx,0,0,r,r,c);
 for(let i=0;i<12;i++){
 ctx.rotate(Math.PI/6);rect(ctx,-1,-21,3,4,'#635d69');
 if(i%2===0)rect(ctx,-2,-13,4,10,'#b0b8c5')
 }
 rect(ctx,-10,-3,20,6,paper);rect(ctx,-4,-6,8,12,paper);
 rect(ctx,-9,-2,18,4,gold);rect(ctx,-3,-5,6,10,gold)
 }else if(!s.owner.p.id){
 const hs=joelHatStyle(s.owner.skin);
 if(hs==='beanieDark'||hs==='beanieWhite'){
  // Gorro de punto girando (negro en Noche, blanco en Rayas)
  const w=hs==='beanieWhite';
  ctx.rotate(s.time*18);
  oval(ctx,0,-1,14,12,ink);oval(ctx,0,-2,12,10,w?'#e7eaf0':'#24252e');
  rect(ctx,-14,2,28,7,ink);rect(ctx,-12,3,24,5,w?'#f5f7fa':'#353744');
  for(let j=-9;j<=9;j+=6)rect(ctx,j,3,2,5,w?'#b4bac7':'#191a22');
  line(ctx,-8,-7,0,-9,w?'#ffffff':'#585b6d',2);line(ctx,0,-9,7,-6,w?'#ffffff':'#585b6d',2);
 }else if(hs==='capPink'){
  ctx.rotate(Math.sin(s.time*35)*.24);
  oval(ctx,-3,0,14,10,'#d8487a');rect(ctx,-17,0,31,6,'#d8487a');rect(ctx,4,3,20,4,'#a82d59');
  line(ctx,-11,-5,-5,-8,'#ff9ac0',2);line(ctx,-5,-8,3,-7,'#ff9ac0',2);rect(ctx,4,3,18,1,'#ff9ac0')
 }else{
  ctx.rotate(Math.sin(s.time*35)*.24);
  oval(ctx,-3,0,14,10,ink);rect(ctx,-17,0,31,6,ink);rect(ctx,4,3,20,4,'#161420');
  line(ctx,-11,-5,-5,-8,'#67617c',2);line(ctx,-5,-8,3,-7,'#67617c',2);rect(ctx,4,3,18,1,'#787187')
 }
 }else{
 ctx.rotate(s.time*14);
 for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);line(ctx,0,0,1,16,blue,4);line(ctx,0,0,1,13,paper,2)}
 }
 ctx.restore()
 }
}
function skillHud(f){
 const col=tint(f.i),x0=party()&&(players.length>2||rules.lives!==3)?168:f.i?326:8;
 if(f.p.id===1&&f.pose==='taunt')item('bottle',Math.max(33,Math.min(607,320+(f.x+f.face*76-camX)*zoom)),camY+(f.y-382)*zoom,45);
 if(f.p.id===2&&f.pose==='taunt')nalaItem('goldBone',Math.max(33,Math.min(607,320+(f.x+f.face*48-camX)*zoom)),camY+(f.y-366)*zoom,36,Math.sin(elapsed*6)*.22);
 if(f.p.id===3&&f.pose==='taunt')carmenItem('pill',Math.max(33,Math.min(607,320+(f.x+f.face*62-camX)*zoom)),camY+(f.y-385)*zoom,34,Math.sin(elapsed*5)*.25);
 if(f.p.id===4&&f.pose==='taunt')marucaItem('puzzle',Math.max(33,Math.min(607,320+(f.x+f.face*62-camX)*zoom)),camY+(f.y-385)*zoom,34,Math.sin(elapsed*5)*.3);
 for(let i=0;i<5;i++){
 const x=x0+i*61,slot=i;
 const release=f.p.id===7&&i===0&&skillName(f,i)==='Soltar'||f.p.id===4&&i===3&&skillName(f,i)==='Disparar'||f.p.id===9&&i===3&&f.plushReady;
 const upSlot=true;
 const used=upSlot&&i===1&&!f.rescue;
 const cd=release?0:f.cd[i];
 const cornettoBar=f.p.id===3&&i===3&&f.cornetto<100;
 const locked=f.p.id===7&&i===3&&(!f.gems||f.armed)||used||cd>0||i===4&&f.energy<100;
 const n=f.p.id===6&&i===3&&f.carrying?'Lanzar':skillName(f,i);
 const key=f.i!==mine()?actor(f):['← →',upSlot?'↑':tactile?'EXTRA':'W','CENTRO','↓',tactile?'FINAL':'T'][i];
 const focus=f.i===mine()&&i<4&&['side',upSlot?'up':'extra','near','down'][i]===aim(f).zone;
 rect(ctx,x,308,59,23,ink);rect(ctx,x+2,310,55,17,locked?'#303248':focus?'#694321':'#292e47');
 label(key,x+30,311,1,locked?'#aea9ad':col);
 label(used?'USADO':cd>0?Math.ceil(cd/(mode==='training'?2:1))+' S':i===4&&locked?Math.floor(f.energy)+'/100':n,x+30,321,1,locked?'#d7cdbb':paper);
 const cool=skillDef(f,slot).cool;
 const fill=used?0:cornettoBar?f.cornetto/100:i===4?f.energy/100:cool>0?1-cd/cool:1;
 rect(ctx,x,329,59*fill,2,col)
 }
 if((f.display>0||f.buff>0||f.slow>0||f.rush>0||f.pharma>0)&&f.y>247){
 const str=f.display>0?f.notice:f.pharma>0?'FARMACIA ('+f.pharmaAmmo+')':f.slow?'LENTO':f.rush?(f.p.id===2?'PANICO!':'HIPERACTIVO'):'FUERZA +25';
 const x=f.i?488:152;
 plaque(x,88,Math.max(108,str.length*6+18),18,ink);label(str,x,94,1,col)
 }
}



