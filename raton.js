'use strict';
const pointer={x:0,y:0,active:false,down:false};
let held=null;
let springButton=null;
function springHeld(){return springButton!==null||keys.has('KeyL')||keys.has('KeyW')||[...fingers.values()].some(u=>u.spring)}
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,e=>{
 if(event!=='pointerup'||e.button===springButton)springButton=null
});
let biteMouse=false;
function biteHeld(){return keys.has('KeyH')||biteMouse||[...fingers.values()].some(u=>u.bite)}
function flightHeld(){return keys.has('Space')||keys.has('KeyE')||keys.has('KeyT')||[...fingers.values()].some(u=>u.id==='jump'||u.id==='ult'||u.id==='special')}
window.addEventListener('pointerup',()=>biteMouse=false);
window.addEventListener('blur',()=>biteMouse=false);
function glideHeld(){
 return pointer.down||keys.has('Space')||keys.has('KeyW')||keys.has('KeyF')||[...fingers.values()].some(u=>['strike','heavy','special','alt','jump'].includes(u.id))
}
const controls=['KeyA','KeyD','Space','KeyS','KeyF','KeyG','KeyR','KeyH','KeyW','KeyE','KeyQ','KeyT','KeyY','KeyC','KeyX','KeyL'];
function setPointer(e){
 const r=screenGame.getBoundingClientRect();
 pointer.x=(e.clientX-r.left)*640/r.width;pointer.y=(e.clientY-r.top)*360/r.height;
 pointer.active=true
}
function aim(f){
 if(remote(f))return remoteOf(f).a||{dir:f.face,zone:'near',axis:0};
 const x=320+(f.x-camX)*zoom,y=camY+(f.y-(f.p.id===2?350:375))*zoom;
 const dx=pointer.x-x,dy=pointer.y-y;
 const dir=pointer.active&&Math.abs(dx)>5?Math.sign(dx):f.face;
 const axis=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
 let zone=!pointer.active||Math.hypot(dx,dy)<32?'near':Math.abs(dy)>Math.abs(dx)*.88?(dy<0?'up':'down'):'side';
 if(zone==='near'&&!f.ground){
  if(keys.has('KeyS'))zone='down';
  else if(keys.has('KeyW'))zone='up';
 }
 if(tactile&&!pointer.active)return {x,y,...mobileAim(f,axis)};
 return {x,y,dir,zone,axis}
}
function moveTitle(f,a,charge=0){
 if(f.p.id===15&&!f.ground&&a.zone==='near')return 'Giro doble';
 if(f.p.id===11&&!f.ground&&a.zone==='near')return 'Remolino';
 if(f.p.id===10&&!f.ground&&a.zone==='near')return 'Doble patada';
 if(f.p.id===12&&f.cameraMode&&!charge)return 'Flash!';
 if(f.p.id===9&&f.plushReady&&!charge)return 'Lanzar osito';
 if(f.p.id===3&&f.pharma>0)return 'Soltar recetas';
 if(hasCustomAir(f.p)&&!f.ground&&a.zone!=="near")return airRowNames(f.p)[airType(f,a)];
 if(charge)return heavyBook[f.p.id][heavyIndex(a.zone)][0];

 if(!f.ground)return {near:'Giro',side:a.axis===-a.dir?'Talón':'Voladora',up:'Elevador',down:'Picado'}[a.zone];
 if(f.p.id===10&&a.zone==='up')return 'Patada alta';
 if(f.p.id===10&&a.zone==='down')return 'Barrida';
 if(f.p.id===11&&a.zone==='up')return 'Abanico';
 if(f.p.id===11&&a.zone==='down')return 'Picotazo bajo';
 if(f.p.id===12&&a.zone==='down')return 'Patada baja';
 if(f.p.id===13&&a.zone==='down')return 'Barrida rejilla';
 if(f.p.id===15&&a.zone==='down')return 'Puño bajo';
 if(f.p.id===14&&a.zone==='up')return 'Espada diamante';
 if(f.p.id===14&&a.zone==='down')return 'Barrida larga';
 if(f.p.id===0&&a.zone==='down')return 'Flexión';
 if(f.p.id===1&&a.zone==='down')return 'Barrida';
 if(f.p.id===2&&a.zone==='down')return 'Coz baja';
 if(f.p.id===3&&a.zone==='up')return 'Almohada';
 if(f.p.id===3&&a.zone==='down')return f.crutch?'Muleta baja':'Puño bajo';
 if(f.p.id===4&&a.zone==='up')return 'Paño';
 if(f.p.id===4&&a.zone==='down')return 'Zapatilla baja';
 if(f.p.id===4&&a.zone==='side'&&!(a.axis===a.dir&&f.stride*a.dir>.8))return 'Tablet';
 if(f.p.id===5&&a.zone==='down')return 'Derrape';
 if(f.p.id===6&&a.zone==='down')return 'Chola baja';
 if(f.p.id===7&&a.zone==='down')return 'Golpe bajo';
 if(f.p.id===8&&a.zone==='down')return 'Patada baja';
 if(f.p.id===9&&a.zone==='down')return 'Barrido peluche';
 return {near:'Combo',side:a.axis===a.dir&&f.stride*a.dir>.8?'Embestida':'Directo',up:'Gancho',down:'Patada baja'}[a.zone]
}
function specialIndex(f,a){
 return {near:9,side:7,up:15,down:10}[a.zone]
}
function enqueue(n,a,charge=0){
 if(online()&&net.side)return sendControls({n,charge});
 const f=players[mine()];if(!f)return;
 if(f.queue.length<3)f.queue.push({n,a,charge,until:elapsed+.11})
}
function input(code){
 let n=controls.indexOf(code);
 const f=players[mine()];
 if(!f||n<0||[0,1,3,6].includes(n)||n===15&&f.p.id<9)return;
 if(n===5&&f.ground&&!(f.p.id===12&&f.cameraMode)){held={time:elapsed,player:f,keyboard:true};return}
 if(n===2)held=null;
 if(f.p.id===3&&f.pharma>0&&[4,5,7,8,9,10,11].includes(n)){
  const b=nearestEnemy(f);
  const tx=pointer.active?camX+(pointer.x-320)/zoom:b.x;
  const ty=pointer.active?300+(pointer.y-camY)/zoom:b.y-60;
  carmenFirePharma(f,tx,ty);return
 }
  enqueue(n,aim(f))
}
function pointerAttack(e){
 if(e.button===1){e.preventDefault();setPointer(e);input('KeyW');return}
 if(e.button!==0&&e.button!==2)return;
 e.preventDefault();setPointer(e);
 if(e.button===0)pointer.down=true;
 const f=players[mine()];if(!f)return;
 const a=aim(f);
 if(f.ledge){held=null;enqueue(4,a);return}
 if(f.p.id===3&&f.pharma>0){
  carmenFirePharma(f,camX+(pointer.x-320)/zoom,300+(pointer.y-camY)/zoom);
  return
 }
 if(e.button===2||e.shiftKey||keys.has('ShiftLeft')||keys.has('ShiftRight')){
 const n=specialIndex(f,a);
 if(n===15&&f.p.id===9)springButton=e.button;
 if(f.p.id===2&&n===7)biteMouse=true;
 held=null;enqueue(n,a);return
 }
 if(f.move?.name==='slide'&&a.zone==='up'){enqueue(4,a);return}
 if(f.guard||keys.has('KeyR')){enqueue(13,a);return}
 if(!f.ground||f.p.id===12&&f.cameraMode){enqueue(4,a);return}
 held={time:elapsed,player:f};
 screenGame.setPointerCapture(e.pointerId)
}
function chargeLevel(){
 if(!held||!held.player.ground)return 0;
 const d=held.heavy?.04:.14;
 return elapsed-held.time>=d?Math.max(.01,saturate((elapsed-held.time-d)/.79)):0
}
function autoRelease(){
 if(!held)return;
 const f=held.player,meF=players[mine()];
 if(!meF||f.stun||f!==meF){held=null;return}
 if(f.move||f.lag||f.stop){held.time=elapsed;return}
 if(f.ground&&!f.carrying&&!f.pharma&&elapsed-held.time>=1.38)releaseAttack()
}
function releaseAttack(){
 const meF=players[mine()];
 if(page==='fight'&&held&&meF&&held.player===meF){
 const c=chargeLevel();enqueue(c||held.keyboard?5:4,aim(meF),c)
 }
 held=null
}
screenGame.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch'&&e.button===0){pointer.down=false;if(held){setPointer(e);releaseAttack()}}
});
screenGame.addEventListener('pointercancel',()=>{pointer.down=false;biteMouse=false;held=null});
screenGame.addEventListener('contextmenu',e=>e.preventDefault());
function directional(f,b,q){
 const {a,n,charge}=q;
 f.face=a.dir;
 if(n===14){
 if(f.dodge||(!f.ground&&!f.airDodge))return;
 if(!f.ground)f.airDodge=false;
 f.dodge=.82;f.inv=Math.max(f.inv,.235);
 f.vx=(a.axis||a.dir)*(f.ground?1420:715);
 if(!f.ground)f.vy=a.zone==='up'?-280:a.zone==='down'?325:0;
 f.move={name:'evade',duration:.31,time:0,hit:true};sound('whizz');return
 }
 if(n===13){
 if(!f.ground)return;
 f.move={name:'grab',duration:.48,time:0,hit:true};
 if(!b.inv&&Math.abs(b.x-f.x)<78&&Math.abs(b.y-f.y)<56){
 f.face=Math.sign(b.x-f.x)||a.dir;
 if(b.i===mine())held=null;
 if(b.carrying)throwCabinet(b,true);
 b.stun=.35;b.move=null;b.guard=false;b.duck=false;b.gliding=false;b.climb=null;
 if(b.ledge){b.ledge=null;b.ledgeCd=.65;b.ground=null}
 b.pharma=0;b.pharmaAmmo=0;b.vx=0;b.vy=0;
 f.move.target=b.i;f.move.caught=true;notice(f,'APUNTA PARA LANZAR',.38);sound('block')
 }else notice(f,'FUERA DE ALCANCE',.42);
 return
 }
 if(n===16||n===17){
 if(!f.airRush){notice(f,'ATERRIZA PRIMERO');return}
 f.airRush=false;
 f.vx=n===16?a.dir*813:0;f.vy=n===16?-70:760;
 f.move={name:'air',duration:.42,time:0,damage:n===16?12:16,launch:true,spike:n===17,style:n===16?'rush':'dive'};
 sound('whizz');return
 }
 const air=!f.ground,up=a.zone==='up',down=a.zone==='down';
 if(f.p.id===12&&f.cameraMode&&(n===4||n===5))return belenShootFlash(f,a.dir);
 if(f.p.id===9&&f.plushReady&&n===4)return plushThrowBear(f,a.dir);
 const dash=a.zone==='side'&&a.axis===a.dir&&f.stride*a.dir>.8;
 if(f.p.id===10&&!air&&up&&n===4)return albaRise(f);
 if(!air&&down&&n===4){
  const joelTilt=f.p.id===0,nalaTilt=f.p.id===2,carmenTilt=f.p.id===3,marucaTilt=f.p.id===4,leoTilt=f.p.id===5,litaTilt=f.p.id===6,robTilt=f.p.id===7,starTilt=f.p.id===8,plushTilt=f.p.id===9,albaTilt=f.p.id===10,flockTilt=f.p.id===11,belenTilt=f.p.id===12,moyaTilt=f.p.id===13,jdTilt=f.p.id===14;
  if(belenTilt||moyaTilt||jdTilt||f.p.id===15){
   f.move={name:'lowKick',duration:.27,time:0,damage:7,launch:false,
    lift:235,stun:.32,knockback:.45,style:'low'};
   f.chain=0;f.duck=false;f.vx=a.dir*185;sound('swing');return
  }
  if(albaTilt||flockTilt){
   f.move={name:'lowKick',duration:flockTilt?.25:.26,time:0,damage:6,launch:false,
    lift:flockTilt?230:235,stun:.31,knockback:.44,style:'low'};
   f.chain=0;f.duck=false;f.vx=a.dir*(flockTilt?205:210);sound('whizz');return
  }
  if(carmenTilt){
   f.move={name:'lowKick',duration:f.crutch?.34:.24,time:0,damage:f.crutch?8:3,launch:false,
    lift:f.crutch?225:130,stun:f.crutch?.32:.24,knockback:.5,style:'low'};
   f.chain=0;f.duck=false;f.vx=a.dir*(f.crutch?120:145);sound('swing');return
  }
  if(marucaTilt||starTilt||plushTilt){
   f.move={name:'lowKick',duration:plushTilt?.29:starTilt?.28:.30,time:0,damage:plushTilt?8:7,launch:false,
    lift:plushTilt?240:235,stun:.32,knockback:starTilt?.45:.46,style:'low'};
   f.chain=0;f.duck=false;f.vx=a.dir*(plushTilt?185:starTilt?175:150);sound('swing');return
  }
  if(leoTilt){
   f.move={name:'lowKick',duration:.34,time:0,damage:8,launch:false,
    lift:255,stun:.33,knockback:.45,style:'low'};
   f.chain=0;f.duck=false;f.vx=a.dir*360;sound('whizz');return
  }
  if(litaTilt||robTilt){
   f.move={name:'lowKick',duration:robTilt?.34:.30,time:0,damage:robTilt?9:8,launch:false,
    lift:robTilt?245:235,stun:robTilt?.33:.32,knockback:.48,style:'low'};
   f.chain=0;f.duck=false;f.vx=a.dir*(robTilt?155:160);sound('swing');return
  }
  f.move={name:joelTilt?'press':nalaTilt?'lowKick':'sweep',duration:joelTilt?.38:nalaTilt?.26:.34,time:0,damage:nalaTilt?7:8,launch:false,
   lift:joelTilt?265:nalaTilt?235:245,stun:joelTilt?.32:nalaTilt?.31:.34,knockback:joelTilt?.55:nalaTilt?.45:.48,style:'low'};
  f.chain=0;f.duck=false;f.vx=a.dir*(joelTilt?160:nalaTilt?165:340);sound('swing');return
 }
 if(!air&&(n===5||dash))return groundAttack(f,a,charge,n!==5);
 const combo=!air&&a.zone==='near';
 const step=combo&&f.chain?f.next:0;
 const name=up?'rise':down?'lowKick':air?'air':step===2?'hook':step||a.zone==='side'?'cross':'jab';
 const duration=f.p.id===15&&combo&&step<2?.225:f.p.id===4&&up?.56:f.p.id===2&&up?.28:air?.32:combo&&step<2?(f.p.id===2?.155:f.p.id===1?.225:f.p.id===3?(f.crutch?.24:.17):f.p.id===4?.20:.178):.33;
 const damage=up?(f.p.id===3?11:f.p.id===2?8:f.p.id<=1?9:11):down||air?10:a.zone==='side'?9:[5,6,f.p.id===9?14:10][step];
 f.move={name,duration,time:0,damage,launch:step===2||up,
 style:up?'rise':down?'low':air?'spin':a.zone==='side'?'straight':'normal',
 lift:up?(f.p.id===2?320:f.p.id===3?335:f.p.id===11?345:f.p.id<=1||f.p.id===5?350:365):0,knockback:up?.78:1};
 f.next=(step+1)%3;f.chain=combo?duration+.32:0;f.duck=false;
 if(f.p.id===3&&up){
  f.glideReady=true;
  if(!air&&(charge>0||(remote(f)?remoteOf(f).lift:keys.has('Space')))){f.vy=-380;f.ground=null}
  for(let i=0;i<6;i++)sparks.push({x:f.x+(Math.random()-.5)*40,y:f.y-95,vx:(Math.random()-.5)*120,vy:-90-Math.random()*70,life:.28,col:paper});
  sound('roce');return
 }
 if(!air)f.vx=a.dir*(a.zone==='side'?260:128);
 sound(f.p.id===9?'roce':'swing')
}
function throwAction(f,b){
 const m=f.move;
 if(!m.caught||m.time<.27)return;
 m.caught=false;
 b=players[m.target];if(!b?.lives||b.inv)return;
 const a=aim(f);if(!remote(f))throwAim=null;f.face=a.dir;
 b.x=f.x+a.dir*49;b.ground=null;
 const upT=a.zone==='up',dnT=a.zone==='down';
 impact(f,b,dnT?{name:'throw',damage:10,launch:false,stun:.42,lift:215,knockback:.62,style:'normal'}:{name:'throw',damage:upT?13:14,launch:true,lift:upT?465:235,knockback:upT?1.10:1.16,style:upT?'rise':'normal'},a.dir,b.y-80)
}
function aimHud(f){
 if(f.ledge){
  const spec=ledgeAttackSpec(f);
  const hint=tactile?'BORDE: '+spec.title.toUpperCase()+' / SUBIR / RODAR / SALTO / SOLTAR':'ADENTRO SUBIR / ESPACIO SALTO / X RODAR / CLIC '+spec.title.toUpperCase()+' / S SOLTAR';
  plaque(320,278,Math.min(612,hint.length*6+22),22,ink);
  label(hint,320,285,1,gold,'center',1);
  return
 }
 const a=aim(f),c=chargeLevel(),n=specialIndex(f,a);
 const title=f.carrying?'Lanzar':moveTitle(f,a,c);
 const special=f.carrying&&n!==15?(n===10?'Lanzar':'Ropero'):n>=15?[rescueNames[f.p.id],'Impulso','Caída'][n-15]:skillName(f,n-7);
 const side=a.dir>0?'→':'←',arrow={near:'+',side,up:'↑',down:'↓'}[a.zone];
 plaque(320,278,232,22,ink);
 label(arrow+'  '+title+'   /   '+special,320,285,1,c?orange:paper,'center',1);
 if(c)rect(ctx,210,297,220*c,4,gold);
 if(!pointer.active)return;
 const x=pointer.x,y=pointer.y;
 for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
 line(ctx,x+u*5,y+v*5,x+u*10,y+v*10,ink,4);
 line(ctx,x+u*5,y+v*5,x+u*10,y+v*10,c?orange:gold,2)
 }
 rect(ctx,x-1,y-1,3,3,paper)
}

