'use strict';
const keys=new Set();
let players=[],sparks=[],winner=null,elapsed=0;

const pierDecks=[[-60,700,300],[26,222,155],[418,614,155],[239,401,26]];
const stadiumDecks=[[-60,700,300],[38,236,164],[404,602,164]];
let decks=pierDecks;let zoom=.56,camX=320,camY=255,burst=null,shake=0,countdown=0,goFlash=0;
function makePlayer(i,lives=3,prevStats=null){
 const p=roster[choices[i]];
 return {p,i,skin:clampSkin(p.id,choiceSkins[i]||0),lives,stain:0,gems:0,armed:0,out:0,sky:false,exit:null,glass:0,wear:0,x:choices.length===2?(i?490:150):55+i*530/(choices.length-1),y:300,face:i<choices.length/2?1:-1,damage:0,vx:0,vy:0,ground:decks[0],jumps:2,rescue:true,
 stun:0,hit:0,chain:0,combo:0,comboTime:0,move:null,pose:'idle',phase:0,walk:0,queue:[],guard:false,shield:100,shieldStun:0,
 duck:false,brain:0,axis:0,block:0,flair:0,rush:0,slow:0,energy:mode==='training'?100:0,cakes:0,blessing:0,buff:0,cd:skills.map(()=>0),
 display:0,dodge:0,airDodge:true,airRush:true,inv:0,drop:0,down:false,meteorCd:0,dives:0,panicCd:0,jumpHold:0,shortHopDone:false,
 crutch:true,crutchHits:0,crutchCd:0,cornetto:mode==='training'?100:0,gliding:false,glideReady:false,pharma:0,pharmaAmmo:0,pharmaCd:0,plushFill:0,plushReady:false,cameraMode:false,
 ledge:null,ledgeTime:0,ledgeMax:0,ledgeCd:0,ledgeLock:0,ledgeRegrab:false,ledgeCpu:0,
 climb:null,carrying:false,load:0,stop:0,flight:null,recoil:0,lag:0,land:0,brake:0,jumpFX:0,stride:0,chargeDir:'side',reaction:1,hitBy:null,lastHitBy:null,pausedHit:false,smokeAt:0,notice:'',
 parryUntil:0,respawnPlat:0,jdEnchant:0,
 recentMoves:[],stats:prevStats||{dmg:0,kos:0,maxCombo:0}}
}
function startFight(){
 decks=stage===1?[[-600,1240,300]]:stage===2?[pierDecks[0]]:stage===3?stadiumDecks:stage===4?[pierDecks[0],[215,425,152]]:pierDecks;
 wardrobes=[];plates=[];players=choices.map((_,i)=>makePlayer(i,(party()||online())?rules.lives:3));elapsed=shake=0;blows=[];finish=null;lastZoomAt=-9;resetLabStats();winner=burst=null;shots=[];sparks=[];
 countdown=mode==='training'?0:1.65;goFlash=0;
 zoom=stage===1?.62:.56;camX=320;camY=stage===1?265:255;cameraTime=0;
 if(typeof prewarmMatchSkins==='function')prewarmMatchSkins();
 change('fight')
}
function brain(f,b,dt){
 if(!b)return;
 const lvl=(party()||online())?rules.cpuLevel:1;
 const dx=b.x-f.x,d=Math.abs(dx),toward=Math.sign(dx);
 f.down=false;
 if(stage!==1&&(f.x<decks[0][0]+22||f.x>decks[0][1]-22)){
 f.axis=f.x<320?1:-1;
 if(!f.ground&&!f.stun&&!f.move&&f.vy>0&&f.y>240&&!f.queue.length){
  f.queue.push({n:f.jumps?2:15,a:{dir:f.axis,zone:'up',axis:f.axis},until:elapsed+.12})
 }
 if(!f.ground||f.x<decks[0][0]+10||f.x>decks[0][1]-10)return
 }
 f.brain-=dt;if(f.brain>0)return;
 const r=Math.random();
 const react=[.34,.17,.095,.055][lvl]??.17;
 f.brain=react+r*react*.85;
 f.axis=d>(lvl>=2?52:64)?toward:0;
 const use=n=>f.queue.push({n,until:elapsed+.16});
 if(f.stun||f.move||f.lag)return;
 // Hard / Boss CPU reacts to incoming enemy projectiles (shield, jump, or José Daniel Dimensional Cape ambush!)
 if(lvl>=2&&f.ground&&!f.carrying&&shots.some(s=>s.owner&&enemies(f,s.owner)&&Math.abs(s.x-f.x)<135&&Math.abs(s.y-(f.y-64))<72)){
  if(f.p.id===14&&!f.cd[3]&&r<.48){use(10);return}
  if(r<(lvl===3?.55:.32)){f.block=.22;return}
  if(r<(lvl===3?.82:.55)&&f.jumps){use(2);return}
 }
 // Hard / Boss CPU smart ledge edgeguarding (stands near ledge, pressures with charge/projectiles instead of walking off!)
 if(lvl>=2&&stage!==1&&f.ground===decks[0]&&!f.carrying&&(b.ledge||b.x<decks[0][0]-8||b.x>decks[0][1]+8)){
  const edgeX=b.x<320?decks[0][0]+26:decks[0][1]-26;
  const distEdge=edgeX-f.x;
  if(Math.abs(distEdge)>32){f.axis=Math.sign(distEdge);return}
  f.axis=0;f.face=b.x<320?-1:1;
  if(b.ledge&&r<(lvl===3?.55:.34)){
   f.cpuCharge={start:elapsed,duration:.22+Math.random()*.28,zone:r<.35?'down':'side',dir:f.face};return
  }
  if(!b.ledge&&r<(lvl===3?.46:.28)){
   const zIdx=f.p.id===14?0:f.p.id===13?2:f.p.id===12?0:f.p.id===10?2:0;
   if(!f.cd[zIdx]){use(7+zIdx);return}
  }
  return
 }
 // Character-specific airborne & tactical combos (José Daniel Toon Link Dair, Belén Stone/Whip, Moya safe Scooter/GTA Hub!)
 if(f.p.id===14){
  if(!f.ground&&d<64&&b.y>f.y+36&&r<(lvl>=2?.78:.48)){
   f.queue.push({n:4,a:{dir:toward||f.face,zone:'down',axis:toward},until:elapsed+.14});return
  }
  if(f.ground&&lvl>=1&&d>105&&d<235&&!f.cd[3]&&r<(lvl>=2?.34:.16)){use(10);return}
  if(f.ground&&d>150&&d<330&&!f.cd[0]&&r<.38){use(7);return}
 }
 if(f.p.id===13){
  const safeScooter=(toward>0&&f.x<decks[0][1]-165)||(toward<0&&f.x>decks[0][0]+165);
  if(f.ground&&d>110&&d<240&&!f.cd[0]&&safeScooter&&r<.36){use(7);return}
  if(f.ground&&d<165&&!f.cd[3]&&r<.30){use(10);return}
 }
 if(f.p.id===12){
  if(f.cameraMode&&d<340&&Math.abs(f.y-b.y)<95){use(4);return}
  if(f.ground&&d>100&&d<195&&!f.cd[0]&&r<(lvl>=2?.46:.28)){use(7);return}
 }
 if(lvl>=2&&!f.ground&&d<86&&Math.abs(f.y-b.y)<68&&r<.52){
  const aZone=b.y<f.y-28?'up':b.y>f.y+34?'down':'side';
  f.queue.push({n:4,a:{dir:toward||f.face,zone:aZone,axis:toward},until:elapsed+.14});return
 }
 if(f.ground&&d<105&&!f.carrying&&r>(lvl===0?.92:lvl===1?.78:lvl===2?.70:.62)&&Math.abs(f.y-b.y)<110){
  const zone=b.y<f.y-48?'up':r>.92?'down':'side';
  f.cpuCharge={start:elapsed,duration:(lvl>=2?.18:.25)+Math.random()*(lvl>=2?.42:.69),zone,dir:toward||f.face};
  f.axis=0;return
 }
 if(f.p.id===9){
  if(f.plushReady&&d<240&&Math.abs(f.y-b.y)<95){use(4);return}
  if(!f.plushReady&&!f.cd[3]&&shots.some(s=>s.owner!==f&&Math.abs(s.x-f.x)<155&&Math.abs(s.y-(f.y-60))<90)&&r<.65){use(10);return}
 }
 if(f.p.id===8&&f.ground&&f.energy<100){
  if(f.damage>35&&!f.cd[3]&&r<.22){use(10);return}
  if(d<155&&!f.cd[0]&&r<.35){use(7);return}
 }
 if(f.p.id===5&&f.ground){
  if(d<155&&b.move&&!f.cd[3]&&r<.6){use(10);return}
  if(d<180&&!f.cd[2]&&r<.2){use(9);return}
 }
 if(f.p.id===7){
  const tray=shots.find(s=>s.owner===f&&s.name==='tray');
  if(tray&&Math.abs(tray.x-b.x)<130){use(7);return}
  if(f.ground&&f.gems&&!f.armed&&d>100&&r<.6){use(10);return}
  if(f.ground&&d>85&&d<220&&!f.cd[2]&&r<.4){use(9);return}
 }
 if(f.carrying){if(f.load>.7||d<110)use(4);return}
 if(f.p.id===6&&f.ground&&!f.cd[3]&&d>145&&r<.4){use(10);return}
 if(f.ground&&f.y<b.y-75&&f.ground!==decks[0]){f.down=true;return}
 if(b.y<f.y-88&&d<220&&f.jumps&&f.vy>=0){use(2);return}
 if(f.p.id===3&&f.pharma>0){
 if(f.pharmaCd<=0)carmenFirePharma(f,b.x,b.y-60);
 return
 }
 if(f.ground&&f.energy>=100&&(d<100||f.p.id===1||f.p.id===2&&d<210||f.p.id>=3&&(f.p.id!==15||d<135))){use(11);return}
 if(f.p.id===3&&f.ground&&f.cornetto>=100&&f.damage>=24){use(10);return}
 if(f.p.id===4&&f.ground&&shots.some(s=>s.name==='washer'&&!s.launched&&Math.abs(s.x-f.x)<78&&Math.abs(s.y-f.y)<65)){use(4);return}
 if(f.p.id===12&&!f.ground&&f.y<b.y-55&&d<75&&!f.cd[3]&&r<.48){use(10);return}
 if(d<(f.p.id===3&&f.crutch?128:84)&&Math.abs(f.y-b.y)<75){
 if(r<.17)f.block=.24;else if(r>.87&&f.ground&&!f.cd[3])use(10);else use(r<.49?4:5)
 }else if(f.ground&&r<(f.p.id===4?.58:.42)){
 const i=f.p.id===15?(d<166?0:2):f.p.id===14?(d<130?3:d<220?0:2):f.p.id===13?(d<165?0:r<.58?2:3):f.p.id===12?(d<195?0:r<.62?2:3):f.p.id===11?(d<155&&r<.35?3:b.stain||r<.5?0:2):f.p.id===10?(d<165?0:r<.52?2:3):f.p.id===9?(r<.52?0:2):f.p.id===8?(d>170&&!f.cd[2]&&r<.55?2:0):f.p.id===7?(r<.62?0:2):f.p.id===6?(d>120?2:0):f.p.id===5?(r<.68?0:2):f.p.id===4?(r<.36?0:r<.72?2:3):f.p.id===3?(r<.4?0:r<.78?2:3):f.p.id===2?(d<160&&r<.22?2:r<.5?0:3):f.p.id<=1?(f.damage>55&&r<.09?3:r<.24?2:0):(f.damage>55&&r<.09?2:r<.24?0:1);
 if(!f.cd[i])use(7+i)
 }
}
function updateFighter(f,b,dt){
 if(f.glass>0){f.glass=Math.max(0,f.glass-dt);if(!f.glass){f.wear=0;sound('clink')}}
 if(f.p.id===5&&f.move?.name==='rescue'&&Math.random()<.44)spray(f.x,f.y-8,3,[gold,orange,paper]);
 if(f.carrying)f.load=Math.min(1,f.load+dt/1.65);
 const cpu=cpuSlot(f.i),r=remote(f),rem=r?remoteOf(f):null;
 const key=n=>r?(n===6&&rem.guard):!cpu&&keys.has(controls[n]);
 const hadCrutchCd=f.crutchCd>0,hadPharma=f.pharma>0;
 for(const k of ['stain','stun','hit','chain','comboTime','block','flair','blessing','buff','display','rush','slow','inv','drop','dodge','panicCd','meteorCd','crutchCd','pharma','pharmaCd','ledgeCd','shieldStun','jumpHold','respawnPlat','jdEnchant'])f[k]=Math.max(0,f[k]-dt);
 if(f.p.id===3&&hadCrutchCd&&!f.crutchCd&&!f.crutch){
 f.crutch=true;f.crutchHits=0;notice(f,'MULETA LISTA!',1.2);sound('ok')
 }
 if(f.p.id===3&&hadPharma&&!f.pharma)f.glideReady=true;
 for(let i=0;i<f.cd.length;i++)f.cd[i]=Math.max(0,f.cd[i]-dt*(mode==='training'?2:1));
 if(mode==='training'&&!f.move){f.energy=100;if(f.p.id===3)f.cornetto=100}
 if(!f.comboTime)f.combo=0;
 if(f.climb){advanceClimb(f,dt);return}
 if(f.ledge){
 const axisL=cpu?f.axis:r?(rem.a?.axis||0):Number(key(1))-Number(key(0)),downL=cpu?f.down:r?rem.down:key(3);
 updateLedge(f,b,dt,cpu,axisL,downL);return
 }
 if(f.move&&(f.move.time+=dt)>=f.move.duration)f.move=null;
 if(f.move?.powered){
  driveHeavy(f,f.move);
  if(f.move.landed&&f.move.time>f.move.start+f.move.active+(f.move.duration-f.move.start-f.move.active)*.76)f.move=null
 }
 if(f.move?.jumpCancel&&f.move.time/f.move.duration>=.38&&f.jumps&&f.queue.some(q=>q.n===2&&q.until>=elapsed)){
  f.move=null;f.queue=f.queue.filter(q=>q.n===2)
 }
 if(!cpu&&!r&&!f.move&&!f.queue.some(q=>q.n===13))throwAim=null;
 if(!f.move&&!f.stun&&(!hasCustomAir(f.p)||f.ground))f.face=!cpu&&(r||pointer.active||tactile)?aim(f).dir:b?(f.x<b.x?1:-1):f.face;
 if(cpu){
  if(f.stun||f.move||!f.ground||f.carrying||f.pharma||f.lag)f.cpuCharge=null;
  if(f.cpuCharge){
   const q=f.cpuCharge;
   f.face=q.dir;f.axis=0;f.down=false;
   if(elapsed-q.start>=q.duration){
    beginHeavy(f,q,saturate((elapsed-q.start-.14)/.79));f.cpuCharge=null
   }
  }else if(mode!=='training')brain(f,b,dt);else practiceBot(f,b,dt)
 }
 const gp=!cpu&&!r&&typeof padInput==='function'?padInput(f.i):null;
 const useKb=!cpu&&!r&&f.i===mine()&&!(gp&&gp.active);
 const axis=Number(cpu?f.axis:r?(rem.a?.axis||0):gp?.active?gp.axis:useKb?Number(key(1))-Number(key(0)):0)||0;
 const down=!!(cpu?f.down:r?rem.down:gp?.active?gp.down:useKb?key(3):false);
 const jumpHeldNow=!!(cpu?f.vy<-200:r?rem.jumpHeld:gp?.active?gp.jumpHeld:useKb?keys.has('Space'):false);
 f.queue=f.queue.filter(q=>q.until>elapsed);
 if(f.p.id===15&&f.move?.name==='duoRush')duoCancel(f,cpu);
 if(f.move?.name==='slide')albaCancel(f,cpu);
 if(f.move?.dunkLink)tryAlbaDunk(f,cpu);
 if(f.p.id===7&&!f.stun&&f.move?.name==='serveTray'&&f.queue[0]?.n===7&&dropTray(f))f.queue.shift();
 if(f.p.id===14&&!f.stun&&f.queue[0]?.n===7&&jdPearlTeleport(f))f.queue.shift();
 if(f.move?.name==='instaStone')belenStoneCancel(f,cpu);
 if(f.move?.name==='moyaScooter')moyaScooterCancel(f,cpu);
 if(f.move?.name==='rescue')updateRescue(f,b,axis,down,dt);
 const ready=!f.stun&&!f.move&&!f.pharma&&!f.lag&&!f.shieldStun;
 const defend=r?rem.guard:gp?.active?gp.guard:useKb?key(6):false;
 if(defend&&!f.defended){
  f.techUntil=elapsed+.145;
  if(f.ground&&!f.stun&&!f.move&&f.shield>=20)f.parryUntil=elapsed+.13
 }
 f.defended=defend;
 steerLaunch(f,axis,down);
 f.guard=!!(!f.carrying&&f.ground&&!f.stun&&!f.move&&!f.pharma&&!f.lag&&(f.shieldStun>0||defend||f.block));
 f.shield=Math.min(100,f.shield+dt*(f.guard?-26:17));
 if(f.shield<=0){f.guard=false;f.shieldStun=0;f.stun=1;f.shield=40;notice(f,'SIN ESCUDO',1)}
 if((ready||f.move?.skill!=null&&f.move.name!=='instaStone')&&down&&!f.stun&&f.ground&&f.ground!==decks[0]&&!f.guard){f.drop=.15;f.ground=null;f.vy=160}
 const curCharge=Number(r?rem.charging:gp?.active?gp.charging:useKb?chargeLevel():0)||0;
 f.duck=!!(ready&&f.ground&&down&&!f.guard&&(cpu||!curCharge));
 if(ready&&!f.cpuCharge&&f.queue.length&&(!f.guard||[13,14,2].includes(f.queue[0].n))){
 const q=f.queue.shift(),n=q.n;
 f.guard=false;
 if(!f.ground&&(n===4||n===5)&&down&&q.a&&q.a.zone==='near')q.a={...q.a,zone:'down'};
 const aerial=hasCustomAir(f.p)&&!f.ground&&(n===4||n===5)&&(cpu||f.p.id===10||f.p.id===11||f.p.id===15||q.a.zone!=="near");
 if(q.a&&n!==2&&!aerial)f.face=q.a.dir;
 if(f.carrying&&n!==2){
  if(q.a)f.face=q.a.dir;
  if(n===15){throwCabinet(f,true);startRescue(f,axis)}
  else if([4,5,10].includes(n))throwCabinet(f);else notice(f,"GOLPE PARA LANZAR",.6)
 }else if(aerial)startAir(f,q.a||{dir:b?Math.sign(b.x-f.x)||f.face:f.face,zone:b?(b.y<f.y-50?"up":b.y>f.y+50?"down":"side"):"side"});else
 if(!cpu&&[4,5,13,14,16,17].includes(n))directional(f,b,q);
 else if(n===15){
 if(f.p.id===10&&cpu)f.face=axis||f.face;
 if(f.p.id===1)f.face=axis||(b?Math.sign(b.x-f.x):0)||f.face;
 startRescue(f,axis)
 }else if(n>=7&&n<=12)cast(f,n-7);
 else if(n>=18)return;
 else if(n===2){
 if(f.jumps){
  const fromGround=!!f.ground;
  f.jumpFX=fromGround?0:.24;
  f.jumpHold=fromGround?.095:0;f.shortHopDone=false;
  f.vy=-f.p.jump*(f.carrying?.63:fromGround?1.27:1.12)*(f.cameraMode?.78:1)*(f.p.id===1&&f.rush>0?1.06:1);f.ground=null;f.jumps--;f.duck=false;sound('jump')
 }
 }else{
 if(f.p.id===12&&f.cameraMode&&(n===4||n===5)){belenShootFlash(f,f.face);return}
 const air=!f.ground,heavy=n===5,step=!air&&!heavy&&f.chain?f.next:0;
 const name=air?'air':heavy||step===2?'hook':step?'cross':'jab';
 const duration=air?.34:heavy?.46:step===2?.33:f.p.id===2?.16:f.p.id===1?.236:f.p.id===3?.26:f.p.id===4?.24:.18;
 if(heavy&&!air)groundAttack(f,{zone:'side'},.25,false);
 else{
 f.move={name,duration,time:0,damage:air?(heavy?14:10):heavy?17:[5,6,f.p.id===9?14:10][step],launch:heavy||step===2,spike:air&&down,hit:false};
 f.next=(step+1)%3;f.chain=air||heavy?0:duration+.31;f.duck=false;
 if(!air)f.vx=f.face*(heavy?96:135);
 sound('swing')
 }
 }
 }
 if(f.p.id===10&&f.move?.name==='hook'&&!f.move.powered&&!f.move.passed&&f.move.time>=.078){
  f.move.passed=true;albaPass(f)
 }
 if(f.move?.name==='grab')throwAction(f,b);
 if(f.move?.pillowLift&&f.move.time>=f.move.duration*.25){
  f.move.pillowLift=false;f.glideReady=true;f.vy=-380;f.ground=null
 }
 // Short Hop: releasing Jump quickly after liftoff trims upward momentum!
 if(!f.ground&&!f.stun&&f.jumpHold>0&&!f.shortHopDone&&f.vy<-200&&!jumpHeldNow){
  f.vy*=.68;f.shortHopDone=true
 }
 if(f.move?.name==='spring')springMotion(f,axis,cpu?f.move.time<.56:r?rem.spring:gp?.active?gp.spring:springHeld());
 if(f.p.id===15&&f.move?.row===3&&f.move.time>.09)f.vy=618;
 if(f.p.id===11&&f.move?.row!=null)flockFlight(f,f.move);
 if(f.p.id===9&&f.move?.row===3&&!f.move.bounced)f.vy=f.move.time<plushWindup?-45:970;
 if(f.move?.skill!=null)skillMotion(f,b);
 const spinning=f.move?.spinning;
 const sumFloat=f.move?.name==='sumPunch'&&f.move.airborne&&!f.move.stage;
 const bite=f.move?.name==='bite'?f.move:null;
 if(bite)nalaBite(f,bite,cpu?bite.time<.52:r?rem.bite:gp?.active?gp.bite:biteHeld());
 if(spinning){
  const lift=cpu?!!(b&&b.y<f.y-20):r?!!rem.lift:gp?.active?gp.lift:flightHeld();
  const max=f.move.name==='feast'?285:230;
  f.vy=down?230:lift?-max:-92;
  if(f.vy<0)f.ground=null;
  f.vx=cpu&&b?Math.sign(b.x-f.x)*260:0
 }
 const speed=recovering(f,11)||recovering(f,14)||f.lag||f.move?.name==='dunk'?0:f.pharma>0?f.p.speed*1.35:spinning?f.p.speed*1.28:(f.move?.skill!=null||f.stun||f.guard||f.duck||f.move&&f.ground?0:f.p.speed*1.52*(f.cameraMode?.68:1)*(f.rush?1.23:1)*(f.slow?.38:1));
 const steer=f.carrying?.39:recovering(f,1)?.45:recovering(f,5)?.42:recovering(f,6)?.40:recovering(f,7)?.35:recovering(f,8)?.45:recovering(f,12)||recovering(f,13)?.42:recovering(f,0)?1.16:1;
 const charging=f.cpuCharge?saturate((elapsed-f.cpuCharge.start)/.93)+.001:!f.carrying&&!cpu&&ready&&f.ground&&!f.duck&&!f.guard&&curCharge;
 if(charging>=1&&!f.charged)sound("ready");f.charged=charging>=1;
 const stride=footwork(f,axis,dt,charging);
 advanceSteps(f,stride*speed*steer*dt);
 f.x+=(stride*speed*steer+f.vx)*dt;f.vx*=Math.exp(-(f.stun?1.13:f.ground?f.move?.style==='dash'?6:12:4)*dt);
 const oldY=f.y;
 if(f.respawnPlat>0&&(Math.abs(axis)>0||down||f.move||f.queue.length||f.ground))f.respawnPlat=0;
 if(f.respawnPlat>0){
  f.ground=null;f.vx=0;f.vy=f.y<132?135:0;f.y=Math.min(132,f.y+f.vy*dt);f.inv=Math.max(f.inv,.35);
 }else if(f.move?.name==='dunk')advanceDunk(f);
 else if(f.pharma>0){
 f.ground=null;f.inv=Math.max(f.inv,.1);
 f.vy=Math.sin(elapsed*4)*22;f.y=Math.max(-135,Math.min(215,f.y+f.vy*dt));
 f.x=Math.max(-90,Math.min(730,f.x));
 }else{
 if(f.ground&&(f.x<f.ground[0]||f.x>f.ground[1]||f.vy<0)){f.ground=null;f.jumps=Math.min(f.jumps,1)}
 if(!f.ground){
 if(recovering(f,11)||recovering(f,14)||f.move?.name==='gale'||jdHidden(f)||f.p.id===14&&f.move?.name==='jdUlt'&&(f.move.stage===0||f.move.stage===1||f.move.stage===2)){/* Velocidad fijada por el vuelo o teletransporte. */}
 else if(f.move?.name==='instaStone'&&f.move.stage===0)f.vy=Math.min(f.vy,20);
 else if(f.move?.name==='instaStone'&&f.move.stage===1)f.vy=880;
 else if(f.p.id===14&&f.move?.name==='aerial3'&&!f.move.bounced){
  if(f.move.time<.11){f.vy=Math.min(f.vy,-65);f.vx*=.92}
  else{f.vy=690;f.vx*=.94}
 }
 else if(sumFloat)f.vy=down?360:Math.min(42,f.vy+1500*dt);
 else if(bite?.flying)f.vy=0;
 else if(!spinning)f.vy+=1040*dt;
 const wantGlide=f.p.id===3&&!f.stun&&!f.move&&f.vy>0&&f.glideReady&&(r?rem.glide:gp?.active?gp.glide:!cpu?glideHeld():f.y>150);
 f.gliding=wantGlide;
 if(f.move?.name==='spring'&&!f.move.fired&&!down)f.vy=Math.min(f.vy,245);
 else if(wantGlide)f.vy=Math.min(f.vy,68);
 else if(down&&!recovering(f,11)&&!recovering(f,14)&&!jdHidden(f)&&!spinning&&!f.stun&&f.vy>0)f.vy=Math.max(625,f.vy);
 f.y+=f.vy*dt; if(f.y< -224&&!f.stun&&f.vy<0)f.vy=0;
 for(const deck of [...plates.map(p=>p.deck).filter(Boolean),...decks]){
 const [left,right,h]=deck;
 if((f.drop||down&&(f.move?.skill!=null||f.p.id===14&&f.move?.name==='aerial3'&&!f.move.bounced)&&!f.stun)&&deck!==decks[0])continue;
 if(f.x>=left&&f.x<=right&&oldY<=h&&f.y>=h&&f.vy>=0){
 if(floorResponse(f,deck))break;
 if((f.move?.row!=null||f.move?.name==='air')&&!(f.move.name==='doubleKick'&&f.move.linked?.length&&f.move.time<.26)){
  const m=f.move;
  if(f.p.id===14&&m.row===3&&!m.bounced&&m.time>=.11&&typeof jdDiveLand==='function')jdDiveLand(f,deck);
  f.lag=f.p.id===14&&m.row===3&&!m.bounced?.18:f.p.id===9&&m.row===3?.22:f.p.id===2?([4,5,7,8][m.row]||5)/60*(m.hit?.72:1):f.p.id===4?([5,6,7,10][m.row]||6)/60*(m.hit?.72:1):f.p.id===5?([5,6,8,10][m.row]||6)/60*(m.hit?.72:1):f.p.id===6?([5,6,8,11][m.row]||6)/60*(m.hit?.72:1):f.p.id===7?([6,7,9,12][m.row]||7)/60*(m.hit?.72:1):f.p.id===8?([5,6,7,9][m.row]||6)/60*(m.hit?.72:1):f.p.id===12?([6,6,7,10][m.row]||6)/60*(m.hit?.72:1):f.p.id===0&&m.row===3?9/60*(m.hit?.72:1):([5,7,9,13][m.row]||6)/60*(m.hit?.72:1);
  f.move=null
 }
 if(recovering(f,11)||recovering(f,14)){f.lag=.12;f.vx*=.2;f.move=null}
 if(recovering(f,0))f.move=null;
 if(f.vy>135){f.land=.12;dust(f,5)}
 f.jumpFX=0;
 f.dives=0;f.y=h;f.vy=0;f.ground=deck;f.jumps=2;f.rescue=true;f.airDodge=true;f.airRush=true;f.gliding=false;f.glideReady=false;f.ledgeRegrab=false;break
 }
 }
 if(stage===1&&f.y>300){f.y=300;f.ground=decks[0];f.vy=0}
 if(!f.ground&&tryGrabLedge(f,b,down))return;
 }else{f.gliding=false;f.glideReady=false;f.ledgeRegrab=false}
 }
 if(f.pharma>0){f.pose='pharmaFloat';f.phase=0}
 else if(f.move){
 f.phase=f.move.time/f.move.duration;
 if(f.move.powered)f.pose='powerHit';
 else if(f.move.style==='dash')f.pose='dashHit';
 else if(f.move.name==='ledgeAttack')f.pose=f.move.subPose;
 else if(f.move.name==='ledgeRoll')f.pose='evade';
 else if(f.move.name==='ledgeGetup')f.pose=f.phase<.35?'duck':'idle';
 else f.pose=f.move.name==='rescue'&&f.p.id<9?(['rescue','rescue','rescue','pillow','rise','rescue','rescue','rescue','rescue'][f.p.id]):f.move.name;
 }
 else if(f.stun)f.pose='hurt';
 else if(f.gliding)f.pose='pillowGlide';
 else if(!f.ground){
  f.pose=f.jumpFX?'doubleJump':f.vy>82?'fall':'jump';
  f.phase=1-f.jumpFX/.24
 }
 else if(charging){f.pose='charge';f.phase=charging;f.chargeDir=f.cpuCharge?.zone||aim(f).zone}
 else if(f.guard)f.pose='guard';
 else if(f.duck)f.pose='duck';
 else if(f.land){f.pose='land';f.phase=1-f.land/.12}
 else if(f.brake){f.pose='brake';f.phase=1-f.brake/.105}
 else if(axis){f.pose=Math.abs(f.stride)>.8?'run':'walk';f.phase=f.walk}
 else if(f.p.id===0&&(f.flair>0||elapsed%5.8>5.05))f.pose=f.damage>=70?'back':'cap';
 else f.pose='idle'
}
function staleFactor(f,name){
 if(!name||['jab','cross','ult'].includes(name))return 1;
 const list=f.recentMoves||(f.recentMoves=[]);
 let seen=0;for(const n of list)if(n===name)seen++;
 return [1,.91,.83,.76][Math.min(3,seen)]
}
function recordStale(f,name){
 if(!name||['jab','cross','ult'].includes(name))return;
 const list=f.recentMoves||(f.recentMoves=[]);
 list.push(name);if(list.length>5)list.shift()
}
function resolveClanks(active){
 const activeMelee=f=>f.move&&!f.move.hit&&f.phase>=.18&&f.phase<=.65&&['jab','cross','hook','rise','lowKick','sweep','press','aerial0','aerial1','aerial2','aerial3','air','powerHit'].includes(f.pose);
 for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
  const a=active[i],b=active[j];
  if(a.pausedHit||b.pausedHit||!enemies(a,b)||!activeMelee(a)||!activeMelee(b))continue;
  if(Math.abs(a.x-b.x)>106||Math.abs(a.y-b.y)>84)continue;
  if(Math.abs((a.move.damage||10)-(b.move.damage||10))>7)continue;
  a.move.hit=true;b.move.hit=true;
  const d=Math.sign(b.x-a.x)||1;
  a.vx=-d*235;b.vx=d*235;
  stopPair(a,b,5);
  if(a.p.id===15||b.p.id===15)sound('guardia');else{sound('metal');sound('block')}
  spray((a.x+b.x)/2,(a.y+b.y)/2-72,16,[paper,gold,blue]);
  notice(a,'CHOQUE!',.45);notice(b,'CHOQUE!',.45)
 }
}
function strike(f,b){
 if(!b)return;
 const m=f.move;
 if(f.p.id===15&&m&&!m.powered&&!['air','ledgeAttack'].includes(m.name))return duoStrike(f,b,m);
 if(m?.name==='slide')return albaSlideHit(f,b,m);
 if(m?.row!=null)return airContact(f,b,m);
 if(m?.skill!=null)return skillStrike(f,b);
 if(!m||m.name==="spring")return;
 if(m.name==='rescue'&&f.p.id<3){
  if(f.p.id===1)carloRescueHit(f,b,m);
  return
 }
 if((f.p.id===8||f.p.id===7)&&m.name==='rescue'){
  if(m.hit||f.phase<.12||f.phase>.62)return;
  const dx=(b.x-f.x)*f.face;
  hitWashers(f,f.x+38*f.face,f.y-108,56,70,f.face);
  if(!b.inv&&dx>=-32&&dx<=104&&b.y>=f.y-178&&b.y-hurtHeight(b)<=f.y-35){
   m.hit=true;impact(f,b,{...m,style:'rise',lift:345},f.face,f.y-96);spray(f.x+42*f.face,f.y-110,12,[blue,paper])
  }
  return
 }
 if(m.name==='ledgeAttack')return ledgeAttackStrike(f,b,m);
 if(f.p.id===4&&!m.powered&&(m.name==='rise'||m.name==='rescue'))return marucaClothStrike(f,b,m);
 if(m.powered)return chargedContact(f,b,m);
 if(f.p.id===1&&m.style==='rise'&&m.name==='rise')return carloSweepHit(f,b,m);
 if(m.name==='rescue'){
  if(f.p.id===11&&m.time>.47)return;
  if(m.hit||b.inv||f.phase<(f.p.id===5||f.p.id===6?.15:.23)||f.phase>.68||Math.abs(b.x-f.x)>74||b.y-f.y< -128||b.y-f.y>42)return;
  m.hit=true;impact(f,b,m,Math.sign(b.x-f.x)||f.face,b.y-80);return
 }
 basicContact(f,b,m)
}
function impact(f,b,m,dir,hitY){
 if(!enemies(f,b)||b.inv||leoCounter(f,b,m))return;
 if(b.p.id===12&&b.move?.name==='instaStone'&&(b.move.stage===1||b.move.stage===2)){
  sound('metal');spray(b.x,hitY,10,['#feda75','#d62976',paper]);notice(b,'BLOQUE IG!',.4);return
 }
 if(f.p.id===7&&!b.guard){
  if(f.armed&&['jab','cross','hook','rise','lowKick','aerial0','aerial1','aerial2','aerial3'].includes(m.name)){
   m={...m,damage:m.damage+5*f.armed,launch:true,knockback:1+.08*f.armed};
   f.armed=0;sound('shatter');spray(b.x,hitY,20,[paper,blue,'#ffbcea'])
  }else if(m.launch&&f.gems<3&&(m.powered||m.row!=null||['hook','rise','throw','cross'].includes(m.name))){
   f.gems++;sound('heal');notice(f,'PROTOGEMA '+f.gems+'/3')
  }
 }
 if(f.p.id===14&&!b.guard&&(m.powered||m.name==='rise'))m=jdApplyEnchant(f,m);
 const weakFist=f.p.id===3&&!f.crutch&&['jab','cross','hook','air','lowKick','aerial1'].includes(m.name);
 const bottle=f.p.id===5&&(m.powered?m.k!==1:isRum(m.name));
 if(bottle&&f.glass)m={...m,damage:Math.ceil(m.damage*1.8),launch:m.launch||!['jab','cross'].includes(m.name)};
 const block=b.guard,protection=b.blessing&&!block?.65:1;
 const stale=block?1:staleFactor(f,m.name);
 const baseDamage=weakFist?Math.max(2,Math.round(m.damage*.3)):Math.round(m.damage*f.p.power*(f.buff>0?1.25:1)*stale);
 const damage=Math.round(baseDamage*protection*(b.stain&&!block?1.25:1));
 if(!block&&plushTryAbsorb(f,b,m,dir,damage))return;
 if(block){
  if(b.parryUntil>=elapsed&&f!==b){
   b.parryUntil=0;b.shieldStun=0;b.shield=Math.min(100,b.shield+15);b.energy=Math.min(100,b.energy+12);
   f.lag=Math.max(f.lag||0,.28);f.vx=-dir*115;stopPair(f,b,9);
   blows.push({kind:'parry',x:b.x-dir*bodyWidth(b)*.5,y:hitY,at:elapsed,life:.32,dir,size:58});
   spray(b.x,hitY,16,[gold,paper,'#5efaff']);sound('clink');sound('tip');notice(b,'PARRY!',.75);
   if(tactile&&typeof haptic==='function'&&(f.i===mine()||b.i===mine()))haptic(26);
   return
  }
  b.shield-=damage*1.6;b.shieldStun=Math.min(.26,.075+damage*.0055);b.vx=dir*132
 }
 else{
 if(b.i===mine())held=null;
 if(b.carrying)throwCabinet(b,true);
 if(bottle)rumHit(f,b);
 recordStale(f,m.name);
 const chained=b.stun>0&&b.hitBy===f.i;
 b.hitBy=f.i;b.lastHitBy=f.i;b.damage+=damage;b.move=null;b.guard=false;b.shieldStun=0;b.duck=false;b.pose='hurt';b.hit=.11;b.chain=0;b.flair=.86;b.gliding=false;
 if(f.stats)f.stats.dmg+=damage;
 b.climb=null;
 if(b.ledge){b.ledge=null;b.ledgeCd=.65;b.ground=null}
 const strong=!weakFist&&(m.launch||m.spike);
 b.flight=null;b.smokeAt=0;b.lag=0;
 if(strong){
  if(b.p.id===15&&b.partner)b.partner.apart=.56;
  launchVelocity(f,b,stale<1?{...m,knockback:(m.knockback??1)*(0.5+stale*0.5)}:m,dir,damage,protection);
  if(f.p.id===10&&f.move?.name==='rise'&&m.name==='rise'&&!f.move.dunkLink)
   f.move.dunkLink={target:b.i,at:f.move.time}
 }
 else{
  // En una cadena corta, cubrir hasta el primer fotograma activo del siguiente golpe.
  const link=f.chain>0&&f.move===m&&['jab','cross'].includes(m.name);
  b.stun=m.stun??(link?Math.max(.198,m.duration-m.time+(m.name==='cross'?.099:.075)):Math.min(.26,.139+damage*.009));
  b.vx=dir*(57+damage*3+b.damage*.35)*protection*(m.knockback??1);
  if(m.lift)b.vy=-m.lift;else if(!b.ground)b.vy=-100
 }
 if(m.name!=='ult'){
  const cake=f.p.id===6&&m.name==='cake';
  const gain=Math.min(100-f.energy,cake?34:damage*2);
  f.energy+=gain;
  if(cake&&++f.cakes===3){
   f.cakes=0;f.blessing=5;const heal=Math.min(12,f.damage);f.damage-=heal;
   sound('heal');sound('bell');spray(f.x,f.y-60,22,[paper,gold]);
   notice(f,heal>0?'BENDICION -'+heal+'%!':'BENDICION!',1.25)
  }else if(cake&&gain>0)notice(f,f.energy===100?'REPIQUE LISTO!':'FINAL +'+gain,.85)
 }
 if(f.p.id===3){
  const prevC=f.cornetto;
  f.cornetto=Math.min(100,f.cornetto+Math.max(6,damage*2.4));
  if(prevC<100&&f.cornetto>=100){notice(f,'CORNETTO LISTO!',1.2);sound('treat')}
  if(!f.crutch&&f.crutchCd>0)f.crutchCd=Math.max(0,f.crutchCd-.8);
 }
 b.energy=Math.min(100,b.energy+damage);
 if(b.damage>=70&&b.damage-damage<70&&b.p.id===0){b.energy=Math.min(100,b.energy+25);notice(b,'MI ESPALDA! +25',1.25)}
 f.combo=chained?(b.chainHits||1)+1:1;b.chainHits=f.combo;f.comboTime=b.stun+.48;
 if(f.stats&&f.combo>f.stats.maxCombo)f.stats.maxCombo=f.combo;
 if(f.p.id===1&&f.combo===3&&!f.rush){
 f.rush=2.5;for(let i=0;i<4;i++)f.cd[i]=Math.max(0,f.cd[i]-1);
 notice(f,'HIPERACTIVO!',1.2)
 }
 if(b.p.id===2&&(strong&&b.panicCd<=0||b.damage>=65&&b.damage-damage<65)){
 b.panicCd=4.5;b.rush=Math.max(b.rush,2.0);
 nalaAutoPee(b);notice(b,'QUE SUSTO!',1.15);sound('yelp')
 }
 if(b.p.id===3&&b.crutch){
 b.crutchHits+=strong?2:1;
 if(b.crutchHits>=5)carmenDropCrutch(b);
 }
 }
 hitEffect(f,b,m,dir,hitY,block,damage,!weakFist&&(m.launch||m.spike))
}
function tick(dt){
 if(burst?.final){
  elapsed+=dt;shake*=Math.exp(-12*dt);
  if(elapsed-burst.at>=.8){
   winner=competitors()[0]||null;
   if(online()&&!net.side&&winner&&typeof kothRecordWinner==='function')kothRecordWinner(winner.i);
   sound('win');change('ko')
  }
  return
 }
 if(countdown>0){
  const prevSec=Math.ceil(countdown/.55);
  countdown=Math.max(0,countdown-dt);
  const curSec=Math.ceil(countdown/.55);
  if(curSec<prevSec)sound(curSec>0?'tick':'ok');
  if(countdown===0)goFlash=.55;
  elapsed+=dt;return
 }
 if(goFlash>0)goFlash=Math.max(0,goFlash-dt);
 if(typeof updateMovingStage==='function')updateMovingStage(dt);
 if(finish){
  if(elapsed-finish.at>.52)finish=null;
  else if(elapsed-finish.at<.22)dt*=.38
 }
 blows=blows.filter(e=>elapsed-e.at<e.life);
 elapsed+=dt;shake*=Math.exp(-12*dt);
 if(mode==='training')lab.areas=[];
 if(held&&(!online()||!net.side))autoRelease();
 const active=competitors(),previous=players.map(f=>f.x);
 for(const f of active){
  f.pausedHit=f.stop>0;
  if(f.pausedHit){
   f.stop=Math.max(0,f.stop-dt);
   for(const q of f.queue)q.until+=dt;
   continue
  }
  motionTick(f,dt);updateFighter(f,nearestEnemy(f),dt);
  if(f.p.id===15)duoFollow(f,dt)
 }
 for(const a of active)for(const b of active){
 if(a.pausedHit||b.pausedHit||a.i>=b.i||!enemies(a,b))continue;
 if(a.ground&&a.ground===b.ground&&Math.abs(a.x-b.x)<44){
 const left=a.x<b.x?a:b,right=left===a?b:a;
 left.x=(a.x+b.x)/2-22;right.x=left.x+44
 }
 }
 resolveClanks(active);
 for(const f of active)if(!f.pausedHit)strikeGroup(f,active);
 advanceShots(dt);advancePlates(dt);advanceWood(dt,previous);
 for(const f of active){
 if(outside(f)){
 if(f.i===mine())held=null;
 if(f.lastHitBy!=null&&players[f.lastHitBy]?.stats)players[f.lastHitBy].stats.kos++;
 if(mode!=='training')f.lives--;
 burst={at:elapsed,i:f.i,px:320+(f.x-camX)*zoom,py:camY+(f.y-366)*zoom,edge:f.exit||'down',final:false};
 sound('blast');sound('slam');shake=6;
 shots=shots.filter(s=>s.owner!==f);
 if(!f.lives){
  if(players.length<=2){burst.final=true;return}
  f.move=null;f.carrying=false;f.cameraMode=false;f.ledge=null;f.climb=null;f.queue=[];
  if(f.i===mine())syncPad();
  continue
 }
 const next=makePlayer(f.i,f.lives,f.stats);
 if(mode==="training"&&next.i)next.damage=lab.percent;
 next.inv=1.9;next.ground=null;next.y=mode==="training"?184:8;next.vy=0;next.jumps=2;
 if(mode!=='training')next.respawnPlat=1.65;
 players[f.i]=next
 }
 }
 if(burst&&new Set(competitors().map(f=>sideOf(f.i))).size<=1)burst.final=true;
 sparks=sparks.filter(p=>(p.life-=dt)>0);
 for(let p of sparks){if(p.wood)p.vy+=940*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
}
function pier(t){
 ctx.drawImage(paseo,0,0,640,208,0,0,640,204);
 rect(ctx,0,204,640,130,'#118db7');
 for(let i=0;i<14;i++){
 rect(ctx,0,205+9*i,640,9,'rgba(9,43,105,'+i*.046+')');
 for(let j=0;j<13;j++)rect(ctx,(j*199+i*47+t*(5+i%4))%700-40,205+i*9+j%6,8+j*2,1,j%3?'#5ad6db77':'#a2fbfd88')
 }
 rect(ctx,0,0,640,306,'#11265125')
}
function drawDeck([x,r,y],i){
 const w=r-x,h=i?19:44;
 rect(ctx,x-3,y-2,w+6,h+6,ink);
 rect(ctx,x,y,w,h,'#48405a');rect(ctx,x,y+6,w,6,'#a8674d');
 rect(ctx,x,y,w,6,i?'#ffcf51':'#ff9641');rect(ctx,x,y,w,2,paper);
 for(let j=x+6;j<r-9;j+=24)rect(ctx,j,y+7,2,6,ink);
 if(!i){
 for(let j=x+6;j<r-40;j+=47){
 line(ctx,j,y+38,j+23,y+16,ink,7);line(ctx,j+23,y+16,j+46,y+38,ink,7)
 }
 for(const v of [x+40,r-64]){
 rect(ctx,v,y+44,24,460,ink);rect(ctx,v+5,y+46,6,456,'#495770')
 }
 plaque(320,315,201,26,ink);label('MUELLE CARRIZAL',320,321,2,gold)
 }
 for(const v of [x,r-14]){rect(ctx,v,y,14,h,ink);rect(ctx,v+3,y+1,8,h-4,blue)}
}
let cameraTime=0;
function arena(t){
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;
 if(stage===0)pier(t);else if(stage===2)vargasView(t);else if(stage===3)stadiumView(t);else if(stage===4)rooftopView(t);
 const visible=competitors().filter(f=>!jdHidden(f));if(!visible.length)visible.push(...competitors());if(!visible.length)visible.push(...players);
 const dunking=visible.some(f=>f.move?.name==='dunk');
 // La casa mantiene el mismo encuadre incluso en extremos opuestos.
 const dt=Math.min(.06,Math.max(0,t-cameraTime));cameraTime=t;
 if(stage===1){
  zoom=.62;camX=320;camY=265;streetView(t,true)
 }else{
  const follow=f=>f.ledge||f.climb?300:Math.max(-180,Math.min(540,Number.isFinite(f.y)?f.y:300));
  const top=Math.min(...visible.map(f=>follow(f)-(f.move?.name==='dunk'?195:153))),bottom=Math.max(300,...visible.map(f=>f.p.id===11&&(f.ledge||f.climb)?300+flockDepth:follow(f)))+12;
  const xs=visible.map(f=>Number.isFinite(f.x)?f.x:320),span=Math.max(...xs)-Math.min(...xs);
  const target=Math.max(.43,Math.min(.57,550/(span+65),243/(bottom-top)));
  if(!Number.isFinite(zoom)||zoom<=0)zoom=.56;
  zoom+=(target-zoom)*(1-Math.exp(-dt*(target<zoom?6:2)));
  const mid=(Math.min(...xs)+Math.max(...xs))/2,margin=Math.max(0,248/zoom-span/2);
  const focus=Math.max(mid-margin,Math.min(mid+margin,320));
  if(!Number.isFinite(camX))camX=320;
  camX+=(focus-camX)*(1-Math.exp(-dt*5));
  const y=Math.min(275,174+(300-(top+bottom)/2)*zoom);
  if(!Number.isFinite(camY))camY=255;
  camY+=(y-camY)*(1-Math.exp(-dt*4))
 }
 if(!Number.isFinite(shake))shake=0;
 ctx.save();cinematic(t);ctx.translate(320+(stage===1?0:shake*Math.sin(t*90)),camY+(stage===1?0:shake*Math.cos(t*115)));ctx.scale(zoom,zoom);ctx.translate(-camX,-300);
 if(stage===0||stage===3||stage===4)decks.forEach(drawDeck);else if(stage===2)vargasRock();drawPlates();
 for(const f of players){
 if(!f.lives||jdHidden(f))continue;
 const col=tint(f.i);
 if(f.climb){drawClimb(f,t);continue}
 if(f.ledge){
 drawLedgeHang(f,t);
 const y=decks[0][2]-76;
 rect(ctx,f.x-23,y,46,22,ink);label(actor(f),f.x,y+4,2,col);
 continue
 }
 if(f.move?.name==='dunk')drawHoop(f);
 if(f.respawnPlat>0){
  const pw=62,py=f.y+4,pulse=.75+.25*Math.sin(t*12);
  ctx.save();
  ctx.globalAlpha=Math.min(1,f.respawnPlat*2)*pulse;
  ctx.fillStyle=col+'55';ctx.beginPath();ctx.moveTo(f.x-pw*.7,py+6);ctx.lineTo(f.x+pw*.7,py+6);ctx.lineTo(f.x,py+28);ctx.closePath();ctx.fill();
  rect(ctx,f.x-pw/2-2,py-2,pw+4,10,ink);rect(ctx,f.x-pw/2,py,pw,6,col);rect(ctx,f.x-pw/2+4,py+1,pw-8,2,paper);
  ctx.restore()
 }
 if(f.ground)oval(ctx,f.x,f.y,f.p.id===2?30:39,4,'#14152a99');
 const fastTrail=Math.hypot(f.vx,f.vy)>390||f.dodge>0||f.move?.powered||f.move&&!f.ground&&f.move.time>f.move.duration*.16&&f.move.time<f.move.duration*.72||['ult','smash','tornado','feast','pharma','pharmaFloat'].includes(f.pose);
 if(fastTrail){
  const txDir=Math.abs(f.vx)>60?Math.sign(f.vx):f.face;
  const tyOff=Math.abs(f.vy)>140?Math.sign(f.vy)*8:0;
  for(let i=1;i<=3;i++){
   ctx.globalAlpha=(f.dodge>0?.32:.24)/i;
   fighter(f.p,f.x-i*12*txDir,f.y-i*tyOff,2,f.face,f.pose,f.phase,t,false,false,f)
  }
 }
 ctx.globalAlpha=f.inv?.55+.38*Math.cos(32*t):1;
 ctx.save();
 if(stage!==0){ctx.shadowBlur=5;ctx.shadowColor="#fff8d6";ctx.shadowOffsetY=1}
 drawReaction(f,t,f.buff>0||f.rush>0||f.pose==='ult'||f.pose==='smash'||f.pose==='feast'||f.pharma>0);ctx.restore();
 ctx.globalAlpha=1;
 if(typeof drawMoveSmear==='function')drawMoveSmear(f);
 if(f.blessing){
  ctx.save();ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.shadowColor=gold;ctx.shadowBlur=10;
  ctx.beginPath();ctx.arc(f.x,f.y-69,80,-Math.PI/2,Math.PI*(f.blessing*.4-.5));ctx.stroke();ctx.restore()
 }
 nalaOverlay(f,t);
 carmenOverlay(f,t);
 marucaOverlay(f,t);
 if(f.guard){
 const cy=f.p.id===2?44:68,rad=(f.p.id===2?35:47)+f.shield*(f.p.id===2?.28:.38);
 ctx.beginPath();ctx.arc(f.x,f.y-cy,rad,0,Math.PI*2);ctx.fillStyle=col+'44';ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=4;ctx.stroke()
 }
 const tagX=f.move?.name==='dunk'?f.x-54*f.face:f.x;
 if(f.stain)drawStain(f);
 const y=f.y-(f.p.id===15?(f.move?.powered?191:149):f.p.id===14?(recovering(f,14)?235:195):f.p.id===11?(f.move?.name==='gale'?245:f.ground&&!f.move?120:162):f.p.id===10?(f.move?.name==='dunk'?97:156):f.p.id===9&&['cage','aerial0','rise','powerHit'].includes(f.pose)?212:f.carrying?309:recovering(f,1)?225:recovering(f,0)?195:f.p.id===2?134:f.p.id===1?184:175);
 rect(ctx,tagX-23,y,46,22,ink);label(actor(f),tagX,y+4,2,col);
 for(let i=0;i<f.jumps;i++)rect(ctx,tagX-10+i*12,y+23,9,4,paper)
 }
 drawWood();drawShots();drawBlows(t);if(mode==="training")labWorld();
 for(const p of sparks)if(p.wood){
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.life*p.vx*.085);
  rect(ctx,-p.wood/2,-5,p.wood,10,ink);rect(ctx,-p.wood/2+1,-4,p.wood-2,8,p.col);
  rect(ctx,-p.wood/2+2,-3,p.wood-4,2,'#efaa64');ctx.restore()
 }else line(ctx,p.x,p.y,p.x+p.vx*.052,p.y+p.vy*.052,p.col,4);
 ctx.restore();
 if(burst)drawKnockout(burst,t-burst.at);
 if(countdown>0||goFlash>0){
  const txt=countdown>0?String(Math.min(3,Math.ceil(countdown/.55))):'LUCHA!';
  const col=countdown>0?gold:'#5efaff';
  plaque(320,126,countdown>0?84:180,46,ink,col);
  label(txt,320,136,4,col,'center',1)
 }
 if((party()||online())&&(rules.watch||players.length>2||rules.lives!==3||teams()))return partyHud(t);
 for(const f of players){
 const col=f.i?blue:gold,x=f.i?457:8;
 plaque(x+87,7,172,42,ink);
 portrait(f.p,x+5,9,42,37,f.skin);
 if(f.p.id===7&&robArt.gem.naturalWidth){
  for(let i=0;i<3;i++){ctx.globalAlpha=i<(f.armed||f.gems)?1:.23;ctx.drawImage(robArt.gem,x+4+i*15,38,16,16)}
  ctx.globalAlpha=1;if(f.armed)rect(ctx,x+5,53,15*f.armed,2,gold)
 }
 if(f.p.id===6)for(let i=0;i<3;i++)rect(ctx,x+6+14*i,44,11,4,f.blessing||i<f.cakes?gold:'#756457');
 if(f.p.id===15)menuText(f.p.short,x+51,17,10,col,'left',43);
 else label(f.p.short||f.p.name,x+52,14,1,col,'left',1);
 for(let j=0;j<f.lives;j++)rect(ctx,x+52+j*13,29,10,9,col);
 label(f.damage+'%',x+131,17,3,f.damage>=100?'#ff5743':f.damage>=60?gold:paper,'center',1);
 rect(ctx,x+48,44,114*f.shield/100,2,col);
 drawCarmenHud(f,x,col);
 if(f.p.id===5)bottleHud(f,x);
 if(f.p.id===9)plushHud(f,x);
 if(f.p.id===12)belenHud(f,x);
 if(f.p.id===14)jdHud(f,x);
 const comboY=f.p.id===5||f.p.id===9||f.p.id===12&&f.cameraMode||f.p.id===14&&f.jdEnchant>0?72:f.p.id===3?(f.crutch?73:90):51;
 if(f.combo>=2){plaque(x+84,comboY,114,18,ink);label(f.combo+' GOLPES',x+84,comboY+6,1,col)}
 }
 if(burst&&t-burst.at<1)banner((online()?slotName(burst.i):burst.i?'CPU':'J1')+' FUERA!',14);
 else if((mode==='training'||t<3)&&!dunking){plaque(320,14,194,22,ink);label(mode==='training'?'ENTRENAMIENTO / SIN LÍMITE':kothActive()?kothSpecLabel():'3 VIDAS / EXPULSA AL RIVAL',320,21,1,kothActive()?gold:paper)}
 players.forEach(skillHud);if(!burst?.final)players.forEach(offscreen);
 if(isKothSpectator()){
  plaque(320,305,410,22,ink,gold);
  label(kothSpecLabel(),320,312,1,gold);
  footer('ESPECTADOR REY DE LA PISTA   /   ESC PAUSA')
 }else{
  footer('A D MOVER   ESPACIO SALTO   CLIC GOLPE   MAYÚS + CLIC ESPECIAL   ESC PAUSA');
  const meF=players[mine()];
  if(meF){if(tactile)updatePad(meF);aimHud(meF)}
 }
 if(mode==="training"&&!visible.some(f=>f.move?.name==="dunk"))labHud()
}



// Haz de salida en pantalla. El eje local +X apunta hacia el exterior.
function drawKnockout(event,age){
 if(age<0||age>=.8)return;
 const {edge,i}=event,vertical=edge==='up'||edge==='down';
 const x=vertical?Math.max(52,Math.min(588,event.px)):edge==='left'?0:640;
 const y=vertical?(edge==='up'?0:360):Math.max(80,Math.min(286,event.py));
 const color=i?blue:gold,shade=i?'#3254ed':'#f03539';
 const p=age/.8,fade=1-p,front=Math.min(1,p*6);
 ctx.save();ctx.translate(x,y);
 ctx.rotate(({up:-Math.PI/2,down:Math.PI/2,left:Math.PI,right:0})[edge]);
 const length=(vertical?225:310)*fade,wide=48*fade*front+4;
 function shard(points,fill){
  ctx.fillStyle=fill;ctx.beginPath();
  for(let j=0;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);
  ctx.closePath();ctx.fill()
 }
 ctx.globalAlpha=Math.min(1,fade*2);
 ctx.shadowColor=color;ctx.shadowBlur=14;
 for(const [size,col] of [[1.25,shade],[1,color],[.54,'#ffffff']]){
  const h=wide*size;
  shard([8,-h,-length*.49,-h*.35,-length*.38,-h*.54,-length*size,0,-length*.52,h*.32,-length*.61,h*.46,8,h],col)
 }
 ctx.shadowBlur=0;
 for(let j=0;j<3;j++){
  const u=p*1.7-j*.13;if(u<0||u>1)continue;
  ctx.globalAlpha=1-u;ctx.strokeStyle=j===1?paper:color;ctx.lineWidth=6*(1-u)+1;
  ctx.beginPath();ctx.ellipse(-22-u*116,0,9+21*u,26+96*u,0,0,Math.PI*2);ctx.stroke()
 }
 ctx.globalAlpha=fade;
 for(let j=0;j<26;j++){
  const a=j*2.4,r=(18+(j*73)%118)*Math.sqrt(p);
  const u=-40-Math.abs(Math.cos(a))*r,v=Math.sin(a)*r;
  const w=(j%4+2)*fade;
  shard([u-6*w,v,u,v-w,u+2*w,v,u,v+w],j%3===0?paper:j%2?color:shade)
 }
 ctx.translate(-38,0);ctx.rotate(p*.9);
 const s=55*fade*fade;
 shard([-s,0,-s*.19,-s*.19,0,-s*1.6,s*.19,-s*.19,s,0,s*.19,s*.19,0,s*1.6,-s*.19,s*.19],'#ffffff');
 ctx.restore()
}
