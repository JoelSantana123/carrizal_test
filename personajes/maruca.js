'use strict';
const maruca={
 name:'Maruca',alias:'La Tía',id:4,
 bio:['Tía mayor experta a distancia.','Abajo+golpe levanta con zapatilla.','MiniNala, puzles, paño y lavadora.'],
 stats:[7,7,3,7,5,9,8],speed:142,jump:434,hp:108,power:1.04,reach:6,
 scale2:144,scale3:194,
 moves:[
  {name:'mininala',title:'MiniNala',duration:.48,cool:3.0,sfx:'mini'},
  {name:'rescue',title:'Paño',duration:.56,cool:1,sfx:'whizz'},
  {name:'puzzle',title:'Puzle',duration:.46,cool:2.8,sfx:'open'},
  {name:'washer',title:'Lavadora',duration:.48,cool:4.4,sfx:'slam'},
  {name:'grandpuzzle',title:'Puzlón',duration:1.28,cool:0,sfx:'super'},
  {name:'taunt',title:'Limpieza',duration:1.15,cool:2,sfx:'ok'}
 ]
};
const marucaFrames=[
 [58,19,169,295,75,1.0],[366,19,179,295,83,1.0],[657,33,241,278,115,.94],[994,8,216,268,90,.91],
 [17,333,263,288,85,.98],[303,344,305,274,113,.93],[610,365,346,248,119,.84],[974,333,259,261,110,.88],
 [51,644,191,290,83,.98],[363,725,203,210,72,.71],[656,641,221,293,132,.99],[971,647,243,284,143,.96],
 [36,963,256,280,78,.95],[356,1031,225,217,122,.74],[658,951,231,294,113,1.0],[1022,955,188,291,58,.99],
 [35,31,352,411,177,1.06],[454,126,351,314,174,.74],[951,46,229,396,77,1.02]
];
const marucaItemFrames={
 tablet:[77,532,264,245],mininala:[472,536,318,233],puzzle:[918,537,216,264],
 washer:[63,881,290,344],cloth:[464,933,309,250],wave:[880,901,328,301]
};
function marucaItem(name,x,y,width,angle=0){
 const img=sheets[9];if(!img||!img.naturalWidth)return;
 const [sx,sy,w,h]=marucaItemFrames[name],height=width*h/w;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,sx,sy,w,h,-width/2,-height/2,width,height);ctx.restore()
}
function marucaPose(pose,a){
 switch(pose){
 case 'mininala':case 'kickWasher':return a<.2?9:a<.76?11:0;
 case 'puzzle':return a<.16?0:a<.78?12:1;
 case 'tablet':return a<.18?0:a<.8?15:1;
 case 'washer':return a<.2?9:a<.78?13:0;
 case 'grandpuzzle':return a<.25?12:a<.65?15:14;
 case 'rise':case 'rescue':return a<.14?9:a<.86?(Math.floor(a*16)%2?14:15):0;
 case 'lowKick':return a<.16?9:a<.74?13:0;
 case 'taunt':return 18;
 case 'win':return 16;
 case 'lose':return 17;
 }
}
function marucaNearWasher(f){
 return shots.find(s=>s.name==='washer'&&s.owner===f&&!s.launched&&s.hitLock<=0&&Math.abs(s.x-f.x)<88&&Math.abs(s.y-(f.y-36))<78)||null;
}
function spawnPuzzlePiece(owner,x,y,toward,ult=false){
 const owned=shots.filter(s=>s.name==='puzzle'&&s.owner===owner);
 if(!ult&&owned.length>=2)owned[0].expired=true;
 shots.push({
  name:'puzzle',owner,x,y,dir:toward,vx:toward*(ult?225:185),vy:-250,
  bounces:0,angle:0,ult,time:0
 });
}
function spawnWasher(owner,x,y,dir,preLaunched=false){
 if(!preLaunched){
  shots=shots.filter(s=>!(s.name==='washer'&&s.owner===owner&&!s.launched));
 }
 shots.push({
  name:'washer',owner,launchedBy:preLaunched?owner:null,dir,
  x,y,vx:preLaunched?dir*510:dir*55,vy:preLaunched?-110:-90,
  landed:false,launched:preLaunched,hitLock:preLaunched?.2:0,base:null,time:0
 });
}
function hitWashers(attacker,x,y,rx,ry,dir,source=attacker.move){
 if(mode==="training"&&lab.boxes&&(source!==attacker.move||source?.row!=null||source?.skill!=null))lab.areas.push({x,y,w:rx,h:ry});
 if(source)woodContact(source,x,y,rx,ry);
 let hitAny=false;
 for(const s of shots){
  if(s.name!=='washer'||s.hitLock>0)continue;
  if(Math.abs(s.x-x)<rx+34&&Math.abs(s.y-y)<ry+34){
   s.launched=true;s.landed=false;s.launchedBy=attacker;
   s.dir=dir||Math.sign(s.x-attacker.x)||attacker.face;
   s.vx=s.dir*540;s.vy=-145;s.hitLock=.24;s.time=0;
   shake=4;sound('slam');notice(attacker,'LAVADORA!',.75);
   for(let i=0;i<10;i++)sparks.push({x:s.x,y:s.y,vx:(Math.random()-.5)*240,vy:-60-Math.random()*140,life:.24,col:i%2?blue:paper});
   hitAny=true
  }
 }
 return hitAny
}
function marucaClothStrike(f,b,m){
 const a=f.phase;
 if(a<.14||a>.88)return;
 const dx=b.x-f.x,dy=b.y-f.y;
 hitWashers(f,f.x,f.y-95,78,76,f.face);
 if(Math.abs(dx)<82&&dy>=-176&&dy<=34){
  if(a>=.72&&!m.finisher){
   m.finisher=true;
   impact(f,b,{name:'cloth',damage:7,launch:true,lift:335,knockback:.88,style:'rise'},Math.sign(dx)||f.face,b.y-75);
  }else if(a<.72){
   const tick=Math.floor((a-.14)/.17);
   if(tick>(m.lastTick??-1)&&tick<3){
    m.lastTick=tick;
    const pull=Math.abs(dx)>18?-Math.sign(dx):f.face;
    const lift=f.vy<0?Math.max(155,-f.vy*.58):160;
    impact(f,b,{name:'cloth',damage:4,stun:.25,lift,knockback:.22,style:'rise'},pull,b.y-72);
    for(let i=0;i<5;i++)sparks.push({x:f.x+(Math.random()-.5)*56,y:f.y-128,vx:(Math.random()-.5)*130,vy:-60-Math.random()*90,life:.22,col:'#fff5b8'});
   }
  }
 }
}
function spawnJunk(owner,kind,x,y,dir,vx,vy){
 shots.push({name:'junk',kind,owner,dir,x,y,vx,vy,angle:0,time:0});
}
function marucaMotion(f,b,m,a){
 const stage=m.stage,dir=f.face;
 if(m.name==='mininala'&&!stage&&a>=.28){
  shots=shots.filter(s=>!(s.name==='mininala'&&s.owner===f));
  shots.push({
   name:'mininala',owner:f,dir,x:f.x+dir*36,y:f.y-30,
   vx:dir*415,vy:-155,leg:0,hitCd:0,jumpCd:0,onFloor:false,runPhase:0,ult:false,time:0
  });
  m.stage++;sound('mini')
 }
 if(m.name==='puzzle'&&!stage&&a>=.28){
  const toward=Math.sign(b.x-f.x)||dir;
  spawnPuzzlePiece(f,f.x+toward*18,f.y-24,toward,false);
  m.stage++;sound('open')
 }
 if(m.name==='tablet'&&!stage&&a>=.34){
  shots.push({name:'tabletWave',owner:f,dir,x:f.x+dir*44,y:f.y-88,vx:dir*430,vy:0,time:0});
  m.stage++;sound('treat')
 }
 if(m.name==='kickWasher'&&!stage&&a>=.24){
  hitWashers(f,f.x+dir*26,f.y-42,88,74,dir);
  m.stage++;sound('swing')
 }
 if(m.name==='washer'&&!stage&&a>=.32){
  spawnWasher(f,f.x+dir*46,f.y-36,dir,false);
  m.stage++;sound('slam')
 }
 if(m.name==='grandpuzzle'){
  const toward=Math.sign(b.x-f.x)||dir;
  if(stage===0&&a>=.10){
   spawnPuzzlePiece(f,f.x+toward*20,f.y-26,toward,true);
   spawnJunk(f,'dish',f.x+toward*28,f.y-92,toward,toward*410,-105);
   spawnJunk(f,'cup',f.x+toward*22,f.y-76,toward,toward*335,-240);
   m.stage++;sound('open')
  }
  if(stage===1&&a>=.38){
   spawnWasher(f,f.x+toward*46,f.y-34,toward,true);
   spawnJunk(f,'hammer',f.x+toward*30,f.y-96,toward,toward*340,-310);
   spawnJunk(f,'pan',f.x+toward*24,f.y-86,toward,toward*280,-360);
   spawnJunk(f,'dish',f.x+toward*34,f.y-78,toward,toward*445,-45);
   m.stage++;sound('slam')
  }
  if(stage===2&&a>=.68){
   spawnPuzzlePiece(f,f.x+toward*22,f.y-30,toward,true);
   spawnJunk(f,'hammer',f.x+toward*28,f.y-102,toward,toward*395,-265);
   spawnJunk(f,'cup',f.x+toward*26,f.y-84,toward,toward*370,-180);
   shots.push({
    name:'mininala',owner:f,dir:toward,x:f.x+toward*38,y:f.y-30,
    vx:toward*460,vy:-165,leg:0,hitCd:0,jumpCd:0,onFloor:false,runPhase:0,ult:true,time:0
   });
   m.stage++;sound('mini')
  }
 }
}
function marucaStrike(f,b,m,dx,dy){
 // Maruca specials are projectile/trap based; cloth hit is handled in strike/airContact.
}
function marucaProjectile(s,b,dt){
 const t=s.time,f=s.owner;
 if(s.name==='mininala'){
  s.hitCd=Math.max(0,s.hitCd-dt);
  s.jumpCd=Math.max(0,s.jumpCd-dt);
  const oldY=s.y;
  if(s.leg===0){
   // Outgoing phase: curled up rolling as a fast ball!
   s.vy+=820*dt;
   s.x+=s.vx*dt;s.y+=s.vy*dt;
   for(const [l,r,y] of decks){
    if(s.x>=l&&s.x<=r&&oldY<=y-22&&s.y>=y-22&&s.vy>=0){s.y=y-22;s.vy=-165;break}
   }
   if(t>=.60||s.x<-180||s.x>820){
    s.leg=1;s.hitCd=0;s.vy=Math.min(s.vy,-130);sound('mini')
   }
  }else{
   // Return phase: uncurls and runs/jumps like a real dog back to Maruca!
   const dx=f.x-s.x,dy=f.y-s.y;
   const toward=Math.sign(dx)||s.dir;
   s.dir=toward;
   const targetVx=toward*(s.ult?415:355);
   s.vx+=(targetVx-s.vx)*Math.min(1,dt*9);
   s.vy+=880*dt;
   s.x+=s.vx*dt;s.y+=s.vy*dt;
   s.onFloor=false;
   for(const [l,r,y] of decks){
    if(s.x>=l&&s.x<=r&&oldY<=y&&s.y>=y&&s.vy>=0){
     s.y=y;s.vy=0;s.onFloor=true;break
    }
   }
   if(s.onFloor)s.runPhase+=dt*11;
   // Jump like a real dog whenever Maruca jumps or is higher up (or to recover from off-stage)!
   const marucaHigher=dy<-16||!f.ground&&f.y<s.y-8;
   const fallingOff=!s.onFloor&&s.y>308;
   if((marucaHigher||fallingOff)&&(s.onFloor||s.jumpCd<=0)){
    s.vy=Math.max(-560,Math.min(-370,dy*2.2-240));
    s.onFloor=false;s.jumpCd=.34;
    if(marucaHigher)sound('jump')
   }
   if(Math.hypot(f.x-s.x,(f.y-28)-(s.y-24))<46&&t>.74){
    sound('ok');return false
   }
  }
  const hitY=s.leg===0?s.y:s.y-26;
  hitWashers(f,s.x,hitY,28,28,Math.sign(s.vx)||s.dir);
  const h=hurtHeight(b);
  if(s.hitCd<=0&&Math.abs(b.x-s.x)<(b.p.id===2?32:40)&&hitY>=b.y-h-10&&hitY<=b.y+20){
   s.hitCd=.34;
   impact(f,b,{name:s.ult?'ult':'mininala',damage:s.leg?(s.ult?12:9):(s.ult?10:8),launch:s.leg===1||s.ult,lift:s.leg?215:145,stun:.26},Math.sign(s.vx)||s.dir,hitY);
  }
  return t<3.9&&s.y<530
 }
 if(s.name==='junk'){
  const oldY=s.y;
  const grav=s.kind==='dish'?340:s.kind==='cup'?620:820;
  s.angle+=dt*(s.kind==='hammer'?13:s.kind==='pan'?11:15)*s.dir;
  s.vy+=grav*dt;
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.x<-260||s.x>900||s.y>510)return false;
  const isCeramic=s.kind==='dish'||s.kind==='cup';
  if(isCeramic){
   for(const [l,r,y] of decks){
    if(s.x>=l&&s.x<=r&&oldY<=y&&s.y>=y&&s.vy>=0){
     for(let i=0;i<9;i++)sparks.push({x:s.x,y:y-4,vx:(Math.random()-.5)*210,vy:-60-Math.random()*140,life:.24,col:i%3?paper:'#5aa9e6'});
     sound('open');return false
    }
   }
  }
  hitWashers(f,s.x,s.y,22,22,s.dir);
  const h=hurtHeight(b);
  if(Math.abs(b.x-s.x)<(b.p.id===2?26:34)&&s.y>=b.y-h&&s.y<=b.y+12){
   const heavy=s.kind==='hammer'||s.kind==='pan';
   impact(f,b,{name:'ult',damage:heavy?13:9,launch:true,lift:heavy?235:175,stun:.28},s.dir,s.y);
   const cols=isCeramic?[paper,'#62b4f5',gold]:['#b85c2b','#7e838c',orange];
   for(let i=0;i<10;i++)sparks.push({x:s.x,y:s.y,vx:(Math.random()-.5)*220,vy:-50-Math.random()*150,life:.26,col:cols[i%3]});
   return false
  }
  return t<3.2
 }
 if(s.name==='puzzle'){
  if(s.expired)return false;
  const oldY=s.y;
  s.angle+=dt*11*s.dir;
  s.vy+=920*dt;
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.x<-240||s.x>880||s.y>505)return false;
  for(const [l,r,y] of decks){
   if(s.x>=l&&s.x<=r&&oldY+16<=y&&s.y+16>=y&&s.vy>=0){
    s.y=y-16;
    s.bounces++;
    if(s.bounces>=3){
     for(let i=0;i<8;i++)sparks.push({x:s.x,y:s.y,vx:(Math.random()-.5)*190,vy:-60-Math.random()*130,life:.22,col:[gold,blue,orange,'#78e06c'][i%4]});
     return false
    }
    const toward=Math.sign(b.x-s.x)||s.dir;
    s.dir=toward;
    // Bounce 1 already happened at spawn (small), bounce 2 is small, bounce 3 is HIGH!
    const highJump=s.bounces===2;
    s.vy=highJump?-495:-275;
    s.vx=toward*(highJump?225:195);
    sound(highJump?'jump':'nav');
    break
   }
  }
  hitWashers(f,s.x,s.y,22,22,s.dir);
  const h=hurtHeight(b);
  if(Math.abs(b.x-s.x)<(b.p.id===2?25:32)&&s.y>=b.y-h&&s.y<=b.y+12){
   const big=s.bounces>=2||s.ult;
   impact(f,b,{name:s.ult?'ult':'puzzle',damage:big?12:8,launch:big,lift:big?235:130,stun:.24},s.dir,s.y);
   return false
  }
  return t<4.5
 }
 if(s.name==='tabletWave'){
  s.x+=s.vx*dt;
  if(s.x<-240||s.x>880)return false;
  hitWashers(f,s.x,s.y,24,24,s.dir);
  const h=hurtHeight(b);
  if(Math.abs(b.x-s.x)<(b.p.id===2?26:34)&&s.y>=b.y-h&&s.y<=b.y+8){
   impact(f,b,{name:'tablet',damage:8,launch:false,stun:.24},s.dir,s.y);
   return false
  }
  return t<1.7
 }
 if(s.name==='washer'){
  s.hitLock=Math.max(0,s.hitLock-dt);
  const oldY=s.y;
  s.vy+=980*dt;
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(!s.launched)s.vx*=Math.exp(-7*dt);
  if(s.x<-240||s.x>880||s.y>510)return false;
  for(const [l,r,y] of decks){
   if(s.x>=l+8&&s.x<=r-8&&oldY+26<=y&&s.y+26>=y&&s.vy>=0){
    s.y=y-26;s.base=y;
    if(s.launched){
     s.vy=-95;s.vx*=.95;
    }else{
     s.vy=0;s.landed=true
    }
    break
   }
  }
  if(s.launched&&s.launchedBy){
   const target=nearestEnemy(s.launchedBy,s);
   const h=hurtHeight(target);
   if(Math.abs(target.x-s.x)<(target.p.id===2?34:42)&&s.y>=target.y-h-10&&s.y<=target.y+14){
    impact(s.launchedBy,target,{name:'washer',damage:20,launch:true,lift:270,knockback:1.22},Math.sign(s.vx)||s.dir,s.y);
    for(let i=0;i<12;i++)sparks.push({x:s.x,y:s.y,vx:(Math.random()-.5)*260,vy:-60-Math.random()*160,life:.26,col:i%2?blue:paper});
    return false
   }
   return t<2.6
  }else if(!s.landed&&s.vy>80){
   const h=hurtHeight(b);
   if(Math.abs(b.x-s.x)<36&&s.y>=b.y-h&&s.y<=b.y+10){
    impact(f,b,{name:'washer',damage:8,stun:.25},s.dir,s.y);
    s.vy=-140
   }
  }
  return t<11
 }
 return false
}
function drawJunk(s){
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle);
 if(s.kind==='hammer'){
  // Rusty old hammer
  rect(ctx,-5,-16,10,36,ink);rect(ctx,-3,-14,6,32,'#8d5830');rect(ctx,-1,-14,2,32,'#b87c4b');
  rect(ctx,-18,-22,36,14,ink);rect(ctx,-16,-20,32,10,'#6d717a');
  // Rust spots & claw
  rect(ctx,-14,-19,10,6,'#b35424');rect(ctx,4,-16,9,5,'#9c431d');rect(ctx,-4,-20,6,3,'#d47a38');
  rect(ctx,12,-20,6,4,ink);rect(ctx,14,-15,6,5,ink);
 }else if(s.kind==='dish'){
  // Porcelain dinner plate with classic blue floral rim
  oval(ctx,0,0,20,20,ink);oval(ctx,0,0,18,18,'#f5f7ff');
  ctx.strokeStyle='#3d79c9';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.stroke();
  oval(ctx,0,0,8,8,'#e5ecfa');
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;rect(ctx,Math.cos(a)*13-1.5,Math.sin(a)*13-1.5,3,3,'#255399')
  }
 }else if(s.kind==='cup'){
  // Porcelain teacup with handle and gold rim
  ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.beginPath();ctx.arc(10,0,7,-1.2,1.2);ctx.stroke();
  ctx.strokeStyle='#f3f6ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(10,0,7,-1.1,1.1);ctx.stroke();
  rect(ctx,-11,-10,22,20,ink);rect(ctx,-9,-8,18,16,'#f6f8ff');
  rect(ctx,-9,-8,18,3,gold);rect(ctx,-7,-2,14,4,'#5394db');
 }else{
  // Old frying pan
  rect(ctx,6,-4,22,8,ink);rect(ctx,8,-2,18,4,'#4d3629');
  oval(ctx,-6,0,18,16,ink);oval(ctx,-6,0,15,13,'#3e414f');oval(ctx,-7,-1,11,9,'#585c6e');
  rect(ctx,-12,-5,7,4,'#9e4d26');
 }
 ctx.restore()
}
function drawMarucaShot(s){
 if(s.name==='mininala'){
  const img=sheets[4];
  const sz=s.ult?76:66;
  if(s.leg===0){
   // Curled up in a fast spinning dog-ball!
   ctx.save();ctx.translate(s.x,s.y);
   ctx.globalAlpha=.35;oval(ctx,0,0,sz*.44,sz*.44,'#d9f6ff');ctx.globalAlpha=1;
   ctx.rotate(s.time*18*s.dir);
   oval(ctx,0,0,sz*.37,sz*.35,ink);oval(ctx,0,0,sz*.33,sz*.31,'#f4f2eb');
   if(img&&img.naturalWidth){
    const [sx,sy,w,h]=nalaFrames[15];
    ctx.beginPath();ctx.arc(0,0,sz*.33,0,Math.PI*2);ctx.clip();
    const k=(sz*.78)/h;
    ctx.drawImage(img,sx,sy,w,h,-w*k/2,-h*k/2,w*k,h*k);
   }
   ctx.restore();return
  }
  // Returning as a real running & jumping dog (using Nala's real animated poses)!
  if(s.onFloor)oval(ctx,s.x,s.y,22,3,'#14152a80');
  const frameIdx=!s.onFloor?(s.vy<-80?14:3):[1,2][Math.floor(s.runPhase)%2];
  if(img&&img.naturalWidth){
   const [sx,sy,w,h,pivot,factor]=nalaFrames[frameIdx];
   const k=(sz*factor)/h;
   ctx.save();ctx.translate(Math.round(s.x),Math.round(s.y));ctx.scale(s.dir,1);
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(img,sx,sy,w,h,-pivot*k,-h*k,w*k,h*k);
   ctx.restore()
  }else{
   ctx.save();ctx.translate(s.x,s.y-24);ctx.scale(s.dir,1);
   marucaItem('mininala',0,0,sz,0);ctx.restore()
  }
  return
 }
 if(s.name==='junk'){drawJunk(s);return}
 if(s.name==='puzzle'){
  const sz=s.bounces>=2?44:36;
  marucaItem('puzzle',s.x,s.y,sz,s.angle);
  if(s.bounces>=2){
   ctx.save();ctx.globalAlpha=.45;oval(ctx,s.x,s.y,22,22,gold);ctx.restore();
  }
  return
 }
 if(s.name==='tabletWave'){
  ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir,1);
  marucaItem('wave',0,0,46,Math.sin(s.time*18)*.15);
  ctx.restore();return
 }
 if(s.name==='washer'){
  if(s.landed)oval(ctx,s.x,s.base-1,26,4,'#1a1d3288');
  const shakeX=s.launched?0:Math.sin(s.time*26)*1.2;
  const tilt=s.launched?s.time*10*s.dir:0;
  marucaItem('washer',s.x+shakeX,s.y,56,tilt);
  if(!s.launched){
   ctx.save();ctx.globalAlpha=.65;
   label('GOLPEA!',s.x,s.y-38,1,gold);
   ctx.restore()
  }
 }
}
function marucaOverlay(f,t){
 if(f.p.id!==4)return;
 const p=f.phase;
 const wiping=(f.pose==='rise'||f.pose==='aerial0'||f.pose==='rescue')&&p>=.14&&p<=.88;
 if(wiping){
  const sweep=Math.sin(t*30)*36;
  const wy=f.y-138+Math.cos(t*30)*6;
  marucaItem('cloth',f.x+sweep,wy,48,sweep*.016);
  ctx.save();ctx.globalAlpha=.75;
  for(let i=0;i<3;i++){
   const sx=f.x+sweep+(i-1)*20,sy=wy-12+Math.sin(t*22+i)*8;
   rect(ctx,sx-2,sy-2,4,4,i%2?'#fff6b0':blue);
  }
  ctx.restore()
 }
 if(f.pose==='lowKick'&&p>=.16&&p<=.76){
  const u=Math.sin(Math.PI*Math.min(1,(p-.16)/.6));
  ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.face,1);ctx.globalAlpha=.78*u;
  ctx.strokeStyle='#fff3c4';ctx.lineWidth=6;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(14,-24,52,-.25,.42);ctx.stroke();
  ctx.strokeStyle='#89dbff';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(16,-24,58,-.18,.36);ctx.stroke();
  ctx.restore()
 }
 if((f.pose==='cross'||f.pose==='aerial1')&&p>=.18&&p<=.68){
  const u=Math.sin(Math.PI*Math.min(1,(p-.18)/.5));
  ctx.save();ctx.translate(f.x+f.face*56,f.y-82);ctx.scale(f.face,1);ctx.globalAlpha=.58*u;
  ctx.strokeStyle='#89dbff';ctx.lineWidth=4;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(0,0,28,-.85,.85);ctx.stroke();
  ctx.strokeStyle=paper;ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(4,0,34,-.65,.65);ctx.stroke();
  ctx.restore()
 }
}
