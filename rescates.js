'use strict';
const rescueNames=['Cuaderno','Remate','Papelera','Almohada','Paño','Trago','Ascenso','Impulso','Brote','Taburete','Mate','Planeo','Carlo','Forzudos','Claude Code','Porté'];
const rescueSheet=new Image();
rescueSheet.src='personajes/rescates.png';
const rescueCells=[
 [42,118,323,265,201],[442,28,360,358,610],[852,66,365,319,1011],
 [84,470,251,350,207],[439,400,331,420,589],[853,482,382,292,997],
 [107,869,221,345,210],[496,873,248,263,613],[847,933,366,254,1030]
];
function recovering(f,id){return f.p.id===id&&f.move?.name==='rescue'}
function startRescue(f,axis){
 if(!f.rescue){notice(f,'ATERRIZA PRIMERO',.45);return}
 const id=f.p.id;
 f.rescue=false;f.chain=0;f.duck=false;
 if(id===15)return duoRescue(f,axis);
 if(id===14)return jdRescue(f,axis);
 if(id===13)return moyaRescue(f,axis);
 if(id===12)return belenRescue(f,axis);
 if(id===11){
  f.face=axis||f.face;
  f.move={name:'rescue',duration:1.14,time:0,pitch:-1.07,speed:595,damage:9,lift:310,launch:true,style:'rise'};
  f.vy=-522;f.vx=285*f.face;sound('alas');return
 }
 if(id===10)return startDunk(f,axis);
 if(id===9){
  f.move={name:'spring',time:0,duration:1.5,charge:0};
  f.vy=Math.max(0,f.vy);f.vx*=.3;sound('open');return
 }
 f.move={name:'rescue',duration:[3.6,.59,.48,.39,.56,.49,.54,.56,.63][id],time:0,
  damage:9,lift:295,launch:true,originY:f.y};
 f.vy=-[445,640,675,570,570,610,595,606,635][id];
 f.vx=id===1?axis*185:id===0?axis*155:(axis||(!f.i||online()?f.face:0))*245;
 if(id===3)f.glideReady=true;
 notice(f,rescueNames[id].toUpperCase(),.48);
 sound(['hojas','jump','bark','pillow','whizz','rocket','campana','heal','brote'][id])
}
function updateRescue(f,b,axis,down,dt){
 const m=f.move,t=m.time;
 if(f.p.id===15)return duoLift(f,axis);
 if(f.p.id===14)return jdUpdateRescue(f,b,axis,down,dt);
 if(f.p.id===11){
  return steerFlock(f,m,axis,down,dt)
 }
 if(f.p.id===0){
  if(t>.09&&(down||f.queue.some(q=>[2,4,5,7,9,14,16,17].includes(q.n)))){
   if(down)f.vy=Math.max(f.vy,100);
   f.move=null;sound('drop');return
  }
  m.axis=axis;if(axis)f.face=axis;
  f.vy=Math.min(f.vy,81);
 }else if(f.p.id===1&&!m.fired&&t>=.30){
  m.fired=true;
  const x=f.x+f.face*69,y=f.y-166;
  const slope=Math.max(-.32,Math.min(.32,(b.y-hurtHeight(b)*.55-y)/Math.max(1,Math.abs(b.x-x))));
  shots.push({name:'remate',owner:f,x,y,dir:f.face,time:0,speed:655,vy:slope*655});
  spray(x,y,16,[paper,gold,'#a8fd38']);sound('padel')
 }else if(f.p.id===2&&!m.fired&&t>=.105){
  m.fired=true;
  shots.push({name:'bin',owner:f,x:f.x+f.face*16,y:f.y-15,dir:f.face,time:0,vy:820});
  sound('whizz')
 }
}
function carloRescueHit(f,b,m){
 if(m.hit||m.time<.10||m.time>.39)return;
 const x=(b.x-f.x)*f.face,y=b.y-f.y;
 if(x< -37||x>99||y< -186||y-hurtHeight(b)>-58)return;
 m.hit=true;impact(f,b,{name:'remate',damage:9,launch:true,lift:325,style:'rise'},f.face,f.y-126)
}
function advanceBin(s,b,dt,spawn){
 const old=s.y+24;
 s.vy+=960*dt;s.y+=s.vy*dt;
 let floor=Infinity;
 for(const [l,r,y] of [...decks,...plates.filter(p=>p.deck).map(p=>p.deck)]){
  if(s.x>=l&&s.x<=r&&old<=y&&s.y+24>=y)floor=Math.min(floor,y)
 }
 if(!s.hit&&Math.abs(b.x-s.x)<53&&b.y>=old-48&&b.y-hurtHeight(b)<=Math.min(s.y+24,floor)){
  s.hit=true;impact(s.owner,b,{name:'bin',damage:15,launch:true,spike:true},Math.sign(b.x-s.x)||s.dir,s.y)
 }
 if(Number.isFinite(floor)){
  sound('slam');sound('open');spray(s.x,floor,12,[paper,gold,'#80cd73']);
  if(!s.hit&&Math.abs(b.x-s.x)<94&&b.y>=floor-43&&b.y<=floor+18)
   impact(s.owner,b,{name:'spill',damage:8,launch:true,lift:245},Math.sign(b.x-s.x)||s.dir,floor-16);
  spawn.push({name:'spill',owner:s.owner,x:s.x,y:floor,time:0,dir:s.dir});
  return false
 }
 return s.y<780
}
function rescueCell(n,x,y,k,id=-1){
 const jset=id===0?customSet(0):null;
 if(jset&&jset.extras.naturalWidth){
  const [sx,sy,w,h,pivot]=joelCustomRescue[n];
  ctx.drawImage(jset.extras,sx,sy,w,h,x+(sx-pivot)*k,y-h*k,w*k,h*k);return
 }
 const [sx,sy,w,h,pivot]=rescueCells[n];
 if(rescueSheet.naturalWidth)ctx.drawImage(id>=0?skinSheet(rescueSheet,id):rescueSheet,sx,sy,w,h,x+(sx-pivot)*k,y-h*k,w*k,h*k)
}
function drawBin(s){
 const t=s.time;
 ctx.save();ctx.translate(s.x,s.y);ctx.imageSmoothingEnabled=true;
 if(s.name==='bin'){
  ctx.rotate(-.64+t*2);rescueCell(8,0,26,.21)
 }else{
  ctx.globalAlpha=Math.min(1,(1-t)*4);
  rescueCell(8,0,1,.19);
  for(let i=0;i<14;i++){
   const u=Math.min(t,.42+(i%5)*.084),d=i%2?1:-1;
   ctx.save();ctx.translate(d*u*(74+i*8),-6+490*u*(u-.42-(i%5)*.084));
   ctx.rotate(d*u*14);
   if(i%3===0){
    rect(ctx,-5,-9,10,17,'#e34539');rect(ctx,-5,-9,10,3,paper);rect(ctx,-5,5,10,3,paper)
   }else if(i%3===1){
    line(ctx,-9,-4,0,3,gold,5);line(ctx,0,3,7,-5,gold,5)
   }else{
    rect(ctx,-7,-4,13,9,paper);rect(ctx,-4,-7,8,14,'#b3b0a7')
   }
   ctx.restore()
  }
 }
 ctx.restore()
}
function drawRescue(f,x,y,dir,flash){
 const t=f.move.time;
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;
 if(f.p.id===0){
  const n=t<.15?0:f.move.axis?2:1;
  ctx.rotate(.035*Math.sin(t*7)+(n===2?.055:0));
  for(let i=0;i<3;i++){
   const u=(t*2+i/3)%1;
   line(ctx,-54-u*45,-6-u*18,-75-u*45,-6-u*18,'#c7efff99',2)
  }
  drawWithFlash(flash,()=>rescueCell(n,0,0,.445,0))
 }else if(f.p.id===1){
  const n=t<.155?3:t<.30?4:5;
  drawWithFlash(flash,()=>rescueCell(n,0,n===5?-14:0,.454,1));
  if(!f.move.fired){
   const u=Math.min(1,t/.30);
   const by=f.move.originY-460+150*u-f.y;
   line(ctx,69,by-34,69,by,'#d7ff70aa',5);item('ball',69,by,22,t*14)
  }
 }else{
  drawWithFlash(flash,()=>rescueCell(t<.105?6:7,0,t<.105?0:-14,.36,2));
  if(!f.move.fired)rescueCell(8,16,-14,.21);
 }
 ctx.restore()
}
