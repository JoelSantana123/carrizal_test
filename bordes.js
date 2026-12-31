'use strict';
// Smash-style ledge grab, per-character stamina, invulnerability frames, ledge trump,
// dedicated hanging sprites (personajes/bordes.png), and 5 getup options.

const ledgeSheet=new Image();ledgeSheet.src='personajes/trepar.png';
function ledgeStamina(f){
 switch(f.p.id){
 case 0:return 4.2; // Joel: ágil, hace dominadas
 case 1:return 5.5; // Carlo: brazos más fuertes
 case 2:return 2.8; // Nala: patitas cortas y asustadiza
 case 3:return f.crutch?3.4:2.1; // Carmen: engancha la muleta; sin ella aguanta poco
 case 4:return 3.0; // Maruca: tía mayor, se cansa pronto
 case 12:return 3.8; // Belén
 case 13:return 3.9; // Moya
 case 14:return 4.3; // José Daniel (brazos largos de 1,90m)
 default:return 3.6
 }
}

function ledgeAttackSpec(f){
 switch(f.p.id){
 case 7:return {title:'Gancho',pose:'hook',duration:.48,damage:13,reach:103,lift:208,inv:.26,sfx:'slam'};
 case 6:return {title:'Cholazo',pose:'cross',duration:.48,damage:12,reach:112,lift:200,inv:.26,sfx:'whizz'};
 case 5:return {title:'Botellazo',pose:'hook',duration:.46,damage:11,reach:103,lift:190,inv:.25,sfx:'clink'};
 case 0:return {title:'Patada de borde',pose:'air',duration:.48,damage:10,reach:96,lift:185,inv:.26,sfx:'swing'};
 case 1:return {title:'Palazo de borde',pose:'hook',duration:.52,damage:13,reach:122,lift:210,inv:.28,sfx:'padel'};
 case 2:return {title:'Mordisco de borde',pose:'cross',duration:.44,damage:9,reach:84,lift:175,inv:.24,sfx:'bark',pee:true};
 case 3:return f.crutch
  ?{title:'Muletazo de borde',pose:'cross',duration:.56,damage:12,reach:142,lift:195,inv:.28,sfx:'swing'}
  :{title:'Almohada de borde',pose:'pillow',duration:.52,damage:7,reach:82,lift:205,inv:.26,sfx:'pillow'};
 case 4:return {title:'Paño de borde',pose:'rise',duration:.56,damage:11,reach:104,lift:195,inv:.27,sfx:'open'};
 case 12:return {title:'Latigazo de borde',pose:'filmWhip',duration:.48,damage:11,reach:118,lift:190,inv:.26,sfx:'whizz'};
 case 13:return {title:'Patada de borde',pose:'cross',duration:.48,damage:11,reach:104,lift:190,inv:.26,sfx:'whizz'};
 case 14:return {title:'Corte de borde',pose:'jdCape',duration:.48,damage:12,reach:124,lift:200,inv:.27,sfx:'cut'};
 default:return {title:'Ataque de borde',pose:'hook',duration:.48,damage:10,reach:95,lift:180,inv:.25,sfx:'swing'}
 }
}

function tryGrabLedge(f,b,down){
 if(f.carrying||stage===1||f.ground||f.ledge||f.stun||f.pharma>0||f.ledgeCd>0||down)return false;
 const spring=f.move?.name==='spring'&&f.move.fired;
 if(f.move&&!spring&&f.move.name!=='rescue'&&f.move.name!=='pillow'&&!f.move.name.startsWith('ledge'))return false;
 if(f.move?.name==='rescue'&&f.move.time<.09)return false;
 const [left,right,deckY]=decks[0];
 for(const [edgeX,side] of [[left,-1],[right,1]]){
  // side=-1 is left ledge (hanging to the left, facing right +1)
  const dx=f.x-edgeX,dy=f.y-deckY;
  const outside=side===-1?f.x<left+14:f.x>right-14;
  // Allow snapping from below while rising with rescue/jump if coming from off-stage!
  const risingFromBelow=outside&&f.vy<0&&dy>=35&&dy<=150&&(spring||f.move?.name==='rescue'||f.move?.name==='pillow'||f.jumps<2);
  if(f.vy<-55&&!risingFromBelow&&f.move?.name!=='rescue')continue;
  const nearX=side===-1?(dx>=-76&&dx<=24):(dx>=-24&&dx<=76);
  const nearY=dy>=-22&&dy<=148;
  if(!nearX||!nearY)continue;
  // Ledge Trump: if opponent already holds this ledge, pop them off!
  if(b.ledge===side){
   b.ledge=null;b.ledgeCd=.75;b.inv=0;b.stun=.34;
   b.vx=side*215;b.vy=-220;b.ground=null;
   notice(b,'DESALOJADO!',.9);sound('block');
   for(let i=0;i<10;i++)sparks.push({x:edgeX,y:deckY+8,vx:side*(60+Math.random()*160),vy:-60-Math.random()*130,life:.22,col:gold});
  }
  const maxT=ledgeStamina(f);
  f.ledge=side;f.face=-side;
  f.x=edgeX+side*(f.p.id===2?16:22);
  f.y=deckY+hangDepth(f);
  f.vx=0;f.vy=0;f.move=null;f.duck=false;f.guard=false;f.gliding=false;f.glideReady=false;f.cameraMode=false;
  f.jumps=2;f.rescue=true;f.airDodge=true;f.airRush=true;
  f.ledgeMax=maxT;f.ledgeTime=maxT;f.ledgeLock=.16;f.ledgeCpu=.22+Math.random()*.32;
  if(!f.ledgeRegrab){
   // Smash Ultimate style invulnerability frames scaling down with damage%
   f.inv=Math.max(.38,.86-f.damage*.0036);
   f.ledgeRegrab=true;
  }else{
   f.inv=0;notice(f,'SIN INVULN.',.55);
  }
  sound('block');
  for(let i=0;i<8;i++)sparks.push({x:edgeX,y:deckY+4,vx:(Math.random()-.5)*130,vy:-40-Math.random()*90,life:.18,col:f.inv>0?blue:paper});
  return true
 }
 return false
}

function finishLedge(f,type){
 const side=f.ledge;if(!side)return;
 const [left,right,deckY]=decks[0];
 const edgeX=side===-1?left:right,inDir=-side;
 f.ledge=null;f.ledgeCd=.42;f.face=inDir;
 if(type==='drop'){
  f.ground=null;f.y=deckY+hangDepth(f);f.vx=side*48;f.vy=0;f.inv=0;f.ledgeCd=.44;
  sound('swing');return
 }
 if(type==='jump'){
  f.ground=null;f.x=edgeX+inDir*25;f.y=deckY-2;
  f.vy=-f.p.jump*1.18;f.vx=inDir*195;f.jumps=1;
  f.inv=Math.max(f.inv,.18);
  sound('jump');return
 }
 if(type==='normal'){
  f.ground=decks[0];f.y=deckY;f.x=edgeX+inDir*31;
  f.vx=inDir*175;f.vy=0;f.inv=Math.max(f.inv,.28);
  f.move={name:'ledgeGetup',duration:.34,time:0,hit:true};
  sound('nav');return
 }
 if(type==='roll'){
  f.ground=decks[0];f.y=deckY;f.x=edgeX+inDir*30;
  f.vx=inDir*590;f.vy=0;f.inv=Math.max(f.inv,.33);
  f.move={name:'ledgeRoll',duration:.44,time:0,hit:true};
  notice(f,'RODAR',.45);sound('whizz');return
 }
 if(type==='attack'){
  const spec=ledgeAttackSpec(f);
  f.ground=decks[0];f.y=deckY;f.x=edgeX+inDir*14;
  f.vx=inDir*295;f.vy=0;f.inv=Math.max(f.inv,spec.inv);
  f.move={
   name:'ledgeAttack',subPose:spec.pose,duration:spec.duration,time:0,
   damage:spec.damage,reach:spec.reach,lift:spec.lift,launch:true,hit:false,
   pee:!!spec.pee,peeDone:false
  };
  notice(f,spec.title.toUpperCase(),.65);sound(spec.sfx);return
 }
}

function updateLedge(f,b,dt,cpu,axis,down){
 const side=f.ledge,inDir=-side;
 const [left,right,deckY]=decks[0];
 const edgeX=side===-1?left:right;
 f.face=inDir;
 f.x=edgeX+side*(f.p.id===2?16:22);
 f.y=deckY+hangDepth(f);
 f.vx=0;f.vy=0;f.pose='ledge';f.phase=1-f.ledgeTime/Math.max(.1,f.ledgeMax);
 f.ledgeLock=Math.max(0,f.ledgeLock-dt);
 f.ledgeTime-=dt;
 if(f.ledgeTime<=0){
  notice(f,'SIN FUERZAS!',.9);
  ledgeAction(f,'drop');f.ledgeCd=.85;return
 }
 if(f.ledgeLock>0)return;
 // CPU decision making on ledge
 if(cpu&&mode!=='training'){
  f.ledgeCpu-=dt;
  if(f.ledgeCpu<=0){
   const dist=Math.abs(b.x-edgeX),r=Math.random();
   if(dist<115){
    ledgeAction(f,r<.38?'attack':r<.72?'roll':r<.88?'jump':'normal');
   }else{
    ledgeAction(f,r<.45?'normal':r<.78?'jump':'roll');
   }
  }
  return
 }
 if(cpu)return;
 // Player inputs on ledge (consume queued actions first!)
 f.queue=f.queue.filter(q=>q.until>elapsed);
 if(f.queue.length){
  const q=f.queue.shift(),n=q.n;
  if(n===2){ledgeAction(f,'jump');return}
  if(n===14||n===13){ledgeAction(f,'roll');return}
  if(n===18){ledgeAction(f,'normal');return}
  if(n===19){ledgeAction(f,'drop');return}
  if([4,5,7,8,9,10,11,15,16,17].includes(n)){ledgeAction(f,'attack');return}
 }
 if(remote(f)?remoteOf(f).guard:keys.has(controls[6])){ledgeAction(f,'roll');return}
 if(down||axis===side){ledgeAction(f,'drop');return}
 if(axis===inDir){ledgeAction(f,'normal');return}
}

function ledgeAttackStrike(f,b,m){
 if(m.pee&&!m.peeDone&&f.phase>=.42){
  m.peeDone=true;nalaAutoPee(f)
 }
 if(f.phase>=.24&&f.phase<=.68){
  hitWashers(f,f.x+f.face*(m.reach*.55),f.y-48,m.reach*.55,54,f.face);
 }
 if(m.hit||f.phase<.26||f.phase>.64)return;
 const dx=(b.x-f.x)*f.face,dy=b.y-f.y;
 const small=b.p.id===2?12:0;
 if(dx<-12||dx>m.reach-small||dy<-120||dy>56)return;
 m.hit=true;
 impact(f,b,{name:'ledgeAttack',damage:m.damage,launch:true,lift:m.lift},f.face,b.y-(b.p.id===2?40:72));
 if(f.p.id===3&&!f.crutch){
  for(let i=0;i<6;i++)sparks.push({x:f.x+f.face*45,y:f.y-75,vx:(Math.random()-.5)*140,vy:-60-Math.random()*90,life:.26,col:paper});
 }
}

// Pivots are hand contacts. The climb sheets have different pixel densities.
const grips=[
 [[10,310,242,30],[10,260,512,114],[10,310,822,187]],
 [[313,612,242,332],[306,550,512,409],[311,614,816,482]],
 [[615,867,241,638],[606,835,529,721],[617,852,868,751]],
 [[878,1181,242,900],[870,1116,508,969],[870,1170,818,1046]],
 [[1190,1519,242,1211],[1178,1440,506,1295],[1180,1510,808,1368]]
];
grips.push([[917,1254,811,935],[811,1233,542,1008],[804,1254,945,1024]]);
// Match head and torso size to the standing sprite, not the bent leg span.
grips.push([[940,1248,472,969],[933,1221,777,1041],[935,1243,1050,1128]]);
const climbScale=[
 [.51,.45,.44],[.54,.48,.46],[.46,.44,.43],
 [.51,.46,.44],[.49,.44,.43],[.49,.345,.345],[.49,.49,.49]
];
function hangDepth(f){
 if(f.p.id===15)return 100;
 if(f.p.id===14)return 146;
 if(f.p.id===13)return 128;
 if(f.p.id===12)return 126;
 if(f.p.id===11)return 65;
 if(f.p.id===10)return 112;
 if(f.p.id===9)return 109;
 if(f.p.id===8)return 144;
 if(f.p.id===7)return 122;
 const [top,bottom,x,y]=grips[f.p.id][0];return (bottom-y)*climbScale[f.p.id][0]
}
function ledgeAction(f,type){
 if(type==='drop'){finishLedge(f,type);f.pose='jump';return}
 f.climb={type,side:f.ledge,time:0,duration:type==='jump'?.2:type==='normal'?.39:.29};
 f.ledge=null;f.queue=[];f.inv=Math.max(f.inv,.12)
}
function advanceClimb(f,dt){
 const c=f.climb,p=Math.min(1,(c.time+=dt)/c.duration);
 const ease=p*p*(3-2*p),edge=decks[0][c.side<0?0:1];
 f.x=edge+c.side*(34-62*ease);f.y=300+hangDepth(f)*(1-ease);
 if(p===1){
 f.ledge=c.side;f.climb=null;finishLedge(f,c.type);
 f.pose=c.type==='jump'?'jump':'duck';f.phase=0
 }
}
function drawGrip(f,side,n,angle,dx=0,dy=0){
 const prevSkin=_drawSkin;_drawSkin=f.skin||0;
 try{
 if(f.p.id===12||f.p.id===13||f.p.id===14||f.p.id===15){
  ctx.save();ctx.translate(decks[0][side<0?0:1]-side*dx,300+dy);ctx.rotate(angle);
  fighter(f.p,0,[f.p.id===15?100:f.p.id===14?146:f.p.id===13?128:126,72,12][n],2,-side,['hang','jump','duck'][n],0,0,false,false,f);ctx.restore();return
 }
 if(f.p.id===10){
  ctx.save();ctx.translate(decks[0][side<0?0:1]-side*dx,300+dy);ctx.rotate(angle);
  fighter(f.p,0,[112,60,8][n],2,-side,['hang','jump','duck'][n],0,0,false,false,f);ctx.restore();return
 }
 if(f.p.id===9){
  ctx.save();ctx.translate(decks[0][side<0?0:1]-side*dx,300+dy);ctx.rotate(angle);
  fighter(f.p,0,[109,66,21][n],2,-side,['jump','fall','duck'][n],0,0,false,false,f);ctx.restore();return
 }
 if(f.p.id===8){
  ctx.save();ctx.translate(decks[0][side<0?0:1]-side*dx,300+dy);ctx.scale(-side,1);ctx.rotate(angle);
  herbCell([15,31,3][n],n===1?-32:0,[154,86,26][n],138);ctx.restore();return
 }
 if(f.p.id===7){
  ctx.save();ctx.translate(decks[0][side<0?0:1]-side*dx,300+dy);ctx.scale(-side,1);ctx.rotate(angle);
  robArt.sprite(52+n,-18,[122,88,31][n],137);ctx.restore();return
 }
 const edge=decks[0][side<0?0:1],k=climbScale[f.p.id][n];
 const jset=f.p.id===0?customSet(0):null;
 if(jset&&jset.extras.naturalWidth){
  const [lx,ty,tw,th,hx,hy]=joelCustomClimb[n];
  ctx.save();ctx.translate(edge-side*(9+dx),300+dy);ctx.scale(-side,1);
  ctx.rotate(angle);ctx.scale(k,k);ctx.imageSmoothingEnabled=true;
  if(f.inv>0){ctx.shadowColor=blue;ctx.shadowBlur=6}
  ctx.drawImage(jset.extras,lx,ty,tw,th,lx-hx,ty-hy,tw,th);
  ctx.restore();return
 }
 if(!ledgeSheet.naturalWidth)return;
 const [top,bottom,x,y]=grips[f.p.id][n],left=(f.p.id===6?[397,681,972]:f.p.id===5?[710,467,876]:[65,400,700])[n],width=(f.p.id===6?[146,184,206]:f.p.id===5?[204,284,316]:[230,215,288])[n];
 ctx.save();ctx.translate(edge-side*(9+dx),300+dy);ctx.scale(-side,1);
 ctx.rotate(angle);ctx.scale(k,k);ctx.imageSmoothingEnabled=true;
 if(f.inv>0){ctx.shadowColor=blue;ctx.shadowBlur=6}
 const rawImg=f.p.id===6?litaImages[0]:f.p.id===5?leoImages[n?1:0]:ledgeSheet;
 ctx.drawImage(skinSheet(rawImg,f.p.id),left,top,width,bottom-top,left-x,top-y,width,bottom-top);
 ctx.restore()
 }finally{_drawSkin=prevSkin}
}
function drawClimb(f,t){
 const {side,time,duration}=f.climb,p=time/duration;
 if(f.p.id===11)return drawFlockGrip(f,side,t,p);
 if(p<.19)drawGrip(f,side,0,p*.52,0,-p*105);
 else if(p<.52)drawGrip(f,side,1,(p-.34)*.55,0,9-32*p);
 else {
  const u=(p-.52)/.48,e=u*u*(3-2*u);
  drawGrip(f,side,2,(p-.76)*.42,17*e,-26*e)
 }
}
function drawLedgeHang(f,t){
 const side=f.ledge,edge=decks[0][side<0?0:1],ratio=f.ledgeTime/f.ledgeMax;
 const age=f.ledgeMax-f.ledgeTime;
 if(f.p.id===11)drawFlockGrip(f,side,t);
 else drawGrip(f,side,0,.026*Math.sin(age*3.8)+.11*Math.sin(age*10)*Math.exp(-age*4)+(ratio<.28?.012*Math.sin(32*t):0));
 rect(ctx,edge-27,256,54,9,ink);rect(ctx,edge-25,258,50*ratio,5,ratio<.3?orange:blue)
}

