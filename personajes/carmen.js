'use strict';
const carmen={
 name:'Carmen Rosa',short:'Carmen',alias:'Farmacia',id:3,
 bio:['Lenta y con mucho alcance de muleta.','Abajo+golpe levanta con muleta.','Cornetto cura y pastilla acelera muleta.'],
 stats:[8,8,3,7,5,10,8],speed:146,jump:432,hp:112,power:1.08,reach:24,
 scale2:145,scale3:196,
 moves:[
  {name:'rx',title:'Recetas',duration:.48,cool:2.8,sfx:'open'},
  {name:'rescue',title:'Almohada',duration:.39,cool:1,sfx:'pillow'},
  {name:'drops',title:'Colirio',duration:.48,cool:3.4,sfx:'drop'},
  {name:'cornetto',title:'Cornetto',duration:.72,cool:1.4,sfx:'heal'},
  {name:'pharma',title:'Farmacia',duration:.74,cool:0,sfx:'super'},
  {name:'taunt',title:'Siesta',duration:1.1,cool:2,sfx:'yawn'}
 ]
};
const carmenFrames=[
 [85,20,147,289,67,1.0],[379,22,185,287,80,.99],[639,36,236,271,122,.94],[960,11,228,267,111,.92],
 [44,340,282,281,71,.97],[338,350,282,268,93,.93],[659,321,270,299,90,1.03],[994,345,196,276,61,.96],
 [71,646,162,289,68,1.0],[368,727,191,209,74,.72],[657,651,262,284,115,.98],[982,654,249,281,70,.97],
 [87,963,129,285,59,.99],[388,966,184,282,62,.98],[677,952,203,282,80,.98],[989,950,214,291,104,1.01],
 [85,25,297,408,122,1.06],[499,151,280,280,134,.70],[928,39,234,394,108,1.02]
];
const carmenItemFrames={
 crutch:[62,498,292,317],rx:[476,513,303,277],pill:[920,578,246,163],
 cornetto:[87,911,249,298],wrapper:[460,946,334,225],eyedrops:[919,928,246,257]
};
function carmenItem(name,x,y,width,angle=0){
 const img=sheets[7];if(!img||!img.naturalWidth)return;
 const [sx,sy,w,h]=carmenItemFrames[name],height=width*h/w;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,sx,sy,w,h,-width/2,-height/2,width,height);ctx.restore()
}
function carmenPose(pose,a,f){
 if(f&&!f.crutch&&['jab','cross','hook','air','lowKick'].includes(pose))return 7;
 switch(pose){
 case 'rx':case 'pillQuick':return a<.18?9:a<.76?11:0;
 case 'pillow':return a<.22?9:14;
 case 'pillowGlide':return 14;
 case 'cornetto':return a<.14?0:a<.84?12:11;
 case 'drops':return a<.16?0:a<.82?13:1;
 case 'pharma':case 'pharmaFloat':return 15;
 case 'rise':return a<.18?9:14;
 case 'lowKick':return a<.16?9:a<.74?5:1;
 case 'taunt':return 18;
 case 'win':return 16;
 case 'lose':return 17;
 }
}
function carmenDropCrutch(f){
 f.crutch=false;f.crutchHits=0;f.crutchCd=8;
 notice(f,'SIN MULETA! 8S',1.35);sound('back');
 shots.push({name:'droppedCrutch',owner:f,x:f.x,y:f.y-75,vx:-f.face*145,vy:-310,dir:f.face,time:0});
}
function carmenFirePharma(f,targetX,targetY){
 if(online()&&net.side){sendControls({n:'rx',x:targetX,y:targetY});return true}
 if(f.pharma<=0||f.pharmaAmmo<=0||f.pharmaCd>0)return false;
 f.pharmaAmmo--;f.pharmaCd=.22;
 const ox=f.x,oy=f.y-78;
 const dx=targetX-ox,dy=targetY-oy;
 const len=Math.hypot(dx,dy)||1;
 const ux=dx/len,uy=dy/len;
 f.face=ux>=0?1:-1;
 shots.push({name:'rx',owner:f,x:ox+ux*24,y:oy+uy*24,vx:ux*380,vy:uy*380,dir:f.face,ult:true,time:0});
 for(const ang of [-.18,.18]){
  const ca=Math.cos(ang),sa=Math.sin(ang);
  const px=ux*ca-uy*sa,py=ux*sa+uy*ca;
  shots.push({name:'pill',owner:f,x:ox+px*20,y:oy+py*20,vx:px*425,vy:py*425,dir:f.face,ult:true,time:0});
 }
 sound('whizz');
 if(f.pharmaAmmo<=0){f.pharma=0;f.glideReady=true}
 return true
}
function carmenMotion(f,b,m,a){
 const stage=m.stage,dir=f.face;
 if(m.name==='rx'){
  if(stage===0&&a>=.24){
   shots.push({name:'rx',owner:f,x:f.x+dir*38,y:f.y-88,vx:dir*285,vy:-12,dir,ult:false,time:0});
   m.stage++;sound('open')
  }
  if(stage===1&&a>=.44){
   shots.push({name:'pill',owner:f,x:f.x+dir*34,y:f.y-86,vx:dir*320,vy:-95,dir,ult:false,time:0});
   shots.push({name:'pill',owner:f,x:f.x+dir*34,y:f.y-82,vx:dir*295,vy:35,dir,ult:false,time:0});
   m.stage++;sound('whizz')
  }
 }
 if(m.name==='pillQuick'&&!stage&&a>=.3){
  shots.push({name:'pill',owner:f,x:f.x+dir*34,y:f.y-86,vx:dir*355,vy:-72,dir,ult:false,quick:true,time:0});
  if(!f.crutch&&f.crutchCd>0)f.crutchCd=Math.max(0,f.crutchCd-1);
  m.stage++;sound('whizz')
 }
 if(m.name==='pillow'){
  if(!stage&&a>=.2){
   f.vy=-470;f.vx=dir*115;f.ground=null;f.glideReady=true;
   m.stage++;sound('pillow');
   for(let i=0;i<8;i++)sparks.push({x:f.x+(Math.random()-.5)*46,y:f.y-95,vx:(Math.random()-.5)*140,vy:-90-Math.random()*90,life:.32,col:paper});
  }
 }
 if(m.name==='cornetto'){
  if(stage===0&&a>=.56){
   const heal=Math.min(f.damage,Math.round(8+f.damage*.24));
   f.damage-=heal;f.cornetto=0;m.stage++;
   notice(f,heal>0?'-'+heal+'% CORNETTO!':'QUE RICO!',1.25);sound('heal')
  }
  if(stage===1&&a>=.76){
   shots.push({name:'wrapper',owner:f,x:f.x+dir*24,y:f.y-66,vx:dir*90,vy:-95,dir,landed:false,base:null,time:0});
   m.stage++;sound('open')
  }
 }
 if(m.name==='drops'){
  const marks=[.18,.38,.56];
  if(stage<3&&a>=marks[stage]){
   const spread=stage-1;
   shots.push({name:'eyeDrop',owner:f,x:f.x+dir*36,y:f.y-94,vx:dir*(315+spread*32),vy:-110+spread*22,dir,time:0});
   m.stage++;sound('drop')
  }
 }
 if(m.name==='pharma'){
  f.inv=Math.max(f.inv,.2);
  if(stage===0&&a>=.06){
   f.ground=null;f.vy=-310;f.vx=0;m.stage++;sound('super')
  }
  if(a<.82){
   f.vy=Math.min(f.vy,-180);
   if(f.y<65)f.vy=0;
  }
  if(stage===1&&a>=.88){
   m.stage++;
   f.pharma=4.8;f.pharmaAmmo=8;f.pharmaCd=.1;f.vy=0;f.vx=0;
   notice(f,'APUNTA Y SUELTA!',1.4)
  }
 }
}
function carmenStrike(f,b,m,dx,dy){
 if(m.name==='pillow'&&!m.hit&&f.phase>.2&&f.phase<.72&&Math.abs(b.x-f.x)<76&&dy>-165&&dy<42){
  m.hit=true;
  impact(f,b,{name:'pillow',damage:13,launch:true,lift:335,style:'rise'},Math.sign(b.x-f.x)||f.face,b.y-74)
 }
}
function carmenProjectile(s,b,dt){
 const t=s.time;
 if(s.name==='droppedCrutch'){
  s.x+=s.vx*dt;s.vy+=820*dt;s.y+=s.vy*dt;
  return t<1.4&&s.y<520
 }
 if(s.name==='rx'){
  s.x+=s.vx*dt;
  s.y+=(s.vy+(s.ult?0:Math.sin(t*11)*55))*dt;
  if(s.x<-240||s.x>880||s.y>500||s.y<-300)return false;
  const h=hurtHeight(b);
  if(Math.abs(b.x-s.x)<(b.p.id===2?25:32)&&s.y>=b.y-h&&s.y<=b.y+6){
   if(!b.guard&&!b.inv)b.slow=Math.max(b.slow,1.1);
   impact(s.owner,b,{name:s.ult?'ult':'rx',damage:s.ult?9:7,launch:s.ult,lift:s.ult?210:0,stun:.28},Math.sign(s.vx)||s.dir,s.y);
   return false
  }
  return t<3.2
 }
 if(s.name==='pill'){
  s.x+=s.vx*dt;
  if(!s.ult)s.vy+=430*dt;
  s.y+=s.vy*dt;
  if(s.x<-240||s.x>880||s.y>500||s.y<-300)return false;
  const h=hurtHeight(b);
  if(Math.abs(b.x-s.x)<(b.p.id===2?22:28)&&s.y>=b.y-h&&s.y<=b.y+6){
   if(s.quick){
    s.owner.cornetto=Math.min(100,s.owner.cornetto+8);
    if(!s.owner.crutch&&s.owner.crutchCd>0)s.owner.crutchCd=Math.max(0,s.owner.crutchCd-1.5);
   }
   impact(s.owner,b,{name:s.ult?'ult':'pill',damage:s.quick?6:5,stun:.24,launch:s.ult,lift:s.ult?150:0},Math.sign(s.vx)||s.dir,s.y);
   return false
  }
  return t<2.8
 }
 if(s.name==='eyeDrop'){
  s.x+=s.vx*dt;s.vy+=520*dt;s.y+=s.vy*dt;
  if(s.x<-240||s.x>880||s.y>500)return false;
  const h=hurtHeight(b);
  if(Math.abs(b.x-s.x)<(b.p.id===2?22:28)&&s.y>=b.y-h&&s.y<=b.y+6){
   if(!b.guard&&!b.inv){b.slow=Math.max(b.slow,1.9);notice(b,'OJOS ESCOCIDOS!',1.1)}
   impact(s.owner,b,{name:'drops',damage:5,stun:.24},s.dir,s.y);
   for(let i=0;i<6;i++)sparks.push({x:s.x,y:s.y,vx:(Math.random()-.5)*140,vy:-40-Math.random()*90,life:.2,col:'#7ae8ff'});
   return false
  }
  return t<2.4
 }
 if(s.name==='wrapper'){
  if(!s.landed){
   const oldY=s.y;
   s.x+=s.vx*dt;s.vy+=640*dt;s.y+=s.vy*dt;
   if(s.x<-230||s.x>870||s.y>487)return false;
   for(const [l,r,y] of decks){
    if(s.x>=l+12&&s.x<=r-12&&oldY<=y&&s.y>=y&&s.vy>=0){
     s.landed=true;s.base=y;s.y=y-8;s.vx=0;s.vy=0;s.time=0;break
    }
   }
   return true
  }
  if(t>.25&&Math.abs(b.x-s.x)<32&&Math.abs(b.y-s.base)<24&&b.ground){
   if(!b.guard&&!b.inv){
    notice(b,'PAPEL DEL CORNETTO!',1.15);
    const slideDir=Math.sign(b.vx)||Math.sign(b.x-s.x)||s.dir;
    impact(s.owner,b,{name:'wrapper',damage:5,stun:.52,lift:170,knockback:.5},slideDir,s.base-14);
    b.vx=slideDir*210;
   }
   return false
  }
  return t<7.5
 }
 return false
}
function drawCarmenShot(s){
 if(s.name==='droppedCrutch'){
  ctx.save();ctx.globalAlpha=Math.max(0,1-s.time/1.4);
  carmenItem('crutch',s.x,s.y,56,s.time*11*s.dir);
  ctx.restore();return
 }
 if(s.name==='rx'){
  carmenItem('rx',s.x,s.y,s.ult?38:32,Math.sin(s.time*10)*.35);return
 }
 if(s.name==='pill'){
  carmenItem('pill',s.x,s.y,s.ult?28:22,s.time*12*s.dir);return
 }
 if(s.name==='eyeDrop'){
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));
  oval(ctx,0,0,8,5,'#10132a');oval(ctx,0,0,6,3.5,'#72e8ff');oval(ctx,2,-1,2,1,'#ffffff');
  ctx.restore();return
 }
 if(s.name==='wrapper'){
  ctx.save();
  if(s.landed)ctx.globalAlpha=s.time>6.2?Math.max(0,(7.5-s.time)/1.3):1;
  carmenItem('wrapper',s.x,s.landed?s.base-8:s.y,30,s.landed?0:s.time*6*s.dir);
  ctx.restore()
 }
}
function carmenOverlay(f,t){
 if(f.p.id!==3)return;
 const a=f.phase,d=f.face;
 // Visual crutch & pillow arcs so Carmen's long crutch reach and pillow hitbox read clearly!
 if(f.crutch&&['jab','cross','hook','aerial1','lowKick'].includes(f.pose)&&a>=.18&&a<=.7){
  const u=(a-.18)/.52,low=f.pose==='lowKick',air1=f.pose==='aerial1';
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2.1);ctx.translate(f.x,f.y-(low?28:air1?64:74));ctx.scale(d,1);
  const rad=low?112:air1?142:130;
  ctx.strokeStyle='#f2a6e8';ctx.lineWidth=low?5:6;ctx.beginPath();ctx.arc(0,0,rad,low?-.2:-.55,low?.35:.42);ctx.stroke();
  ctx.strokeStyle=paper;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,rad-7,low?-.15:-.48,low?.3:.36);ctx.stroke();
  ctx.restore()
 }else if(['rise','aerial0','pillow','rescue'].includes(f.pose)&&a>=.16&&a<=.72){
  const u=(a-.16)/.56;
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2);
  ctx.strokeStyle=paper;ctx.lineWidth=5;ctx.beginPath();ctx.arc(f.x+d*6,f.y-96,52,-Math.PI*.9,-Math.PI*.1);ctx.stroke();
  ctx.strokeStyle='#ffd6f5';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(f.x+d*6,f.y-96,43,-Math.PI*.84,-Math.PI*.16);ctx.stroke();
  ctx.restore()
 }
 // Subtle woozy/pill-dizzy stars when idle/walking or hurt
 if(['idle','walk','taunt'].includes(f.pose)){
  const ang=t*3.2;
  ctx.save();ctx.globalAlpha=.65;
  for(let i=0;i<2;i++){
   const sx=f.x+Math.cos(ang+i*Math.PI)*24,sy=f.y-144+Math.sin(ang*1.5+i*Math.PI)*4;
   rect(ctx,sx-2,sy-2,4,4,i?'#ff98d6':'#92f2ff');
  }
  ctx.restore()
 }
 // Feathers while pillow gliding
 if(f.gliding){
  ctx.save();ctx.globalAlpha=.75;
  for(let i=0;i<3;i++){
   const fx=f.x+Math.sin(t*7+i*2.1)*34,fy=f.y-92+((t*55+i*28)%48);
   oval(ctx,fx,fy,5,2,paper);
  }
  ctx.restore()
 }
 // Orbiting muscle-pain pills and pharmacy prescriptions during Ultimate!
 if(f.pose==='pharma'||f.pharma>0){
  const count=f.pharma>0?f.pharmaAmmo:Math.min(8,Math.ceil(f.phase*8));
  const rad=f.pharma>0?64:24+f.phase*44;
  ctx.save();
  ctx.globalAlpha=.24;
  oval(ctx,f.x,f.y-76,rad+8,rad*.72,'#82e5ff');
  ctx.restore();
  for(let i=0;i<count;i++){
   const ang=t*3.4+i*Math.PI*2/Math.max(1,count);
   const ox=f.x+Math.cos(ang)*rad,oy=f.y-76+Math.sin(ang)*(rad*.72);
   carmenItem(i%2?'rx':'pill',ox,oy,i%2?30:24,ang*.7);
  }
 }
}
function drawCarmenHud(f,x,col){
 if(f.p.id!==3)return;
 const ready=f.cornetto>=100;
 plaque(x+87,52,172,18,ink);
 carmenItem('cornetto',x+17,61,16,-.2);
 const barX=x+31,barW=92;
 rect(ctx,barX,58,barW,6,'#181c36');
 rect(ctx,barX,58,barW*Math.min(1,f.cornetto/100),6,ready?(Math.floor(elapsed*8)%2?'#fff6d8':'#ffbf27'):'#f39c4a');
 label(ready?'LISTO!':Math.floor(f.cornetto)+'%',barX+barW+22,58,1,ready?gold:paper);
 if(!f.crutch){
  plaque(x+87,72,134,15,ink);
  label('SIN MULETA '+Math.ceil(f.crutchCd)+'S',x+87,76,1,'#ff7766')
 }
}
