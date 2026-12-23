'use strict';
const moya={
 id:13,name:'Moya',short:'Moya',alias:'Rey Fiesta',
 speed:190,jump:458,hp:104,power:1,reach:6,scale2:142,scale3:192,hurtH:134,hurtLow:76,
 stats:[6,8,7,6,8,7,6],
 bio:['Orejas LED arcoiris, falda blanca y medias de rejilla.','←→ Patinete. Centro: Beso gigante. ↓ Bloque GTA Hub.','↑ Forzudos arcoiris y T: 4 forzudos (faciles de noquear).'],
 moves:[
  ['moyaScooter','Patinete',1.02,2.6,'motor'],
  ['rescue','Forzudos',.58,1,'jump'],
  ['moyaKiss','Beso',.42,1.6,'open'],
  ['moyaGtaHub','GTA Hub',.46,3.4,'launch'],
  ['moyaSquad','Escuadrón',.95,0,'super'],
  ['taunt','Divino',.92,2,'ok']
 ].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))
};

const moyaSheets=[
 'personajes/moyabase.png',
 'personajes/moyahombres.png',
 'personajes/moyagtahub.png'
].map(src=>{const i=new Image();i.src=src;return i});

// Exact measured cells on 1024x1024 transparent atlases
const moyaBaseCells=[
 [74,3,106,247,123],[322,6,123,245,377],[553,14,161,236,664],[830,28,118,222,885],
 [50,263,175,242,113],[290,271,197,232,362],[579,264,114,241,628],[795,318,201,186,906],
 [69,517,128,227,118],[276,528,218,206,349],[528,526,220,212,663],[818,519,155,242,909],
 [77,775,92,239,115],[276,784,167,230,346],[565,774,149,244,640],[832,772,121,247,900]
];
const moyaMenCells=[
 [22,63,468,431,255],[620,46,314,444,776],[92,608,396,396,223],[557,596,415,352,873]
];

const moyaRainbow=['#ff4b5c','#ff9f2e','#ffe44d','#4ce870','#4edbfb','#c47dff'];

function moyaPortrait(x,y,w,h){
 const raw=moyaSheets[0];if(!raw.naturalWidth)return;
 const img=skinSheet(raw,13),s=raw.naturalWidth/1024;
 ctx.save();ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,68*s,2*s,116*s,104*s,x,y,w,h);
 ctx.restore()
}

function drawKissLip(x,y,r,t,alpha=1){
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;
 const pulse=1+Math.sin(t*14)*.08;
 ctx.scale(pulse,pulse);
 // Soft neon pink-magenta aura
 ctx.shadowColor='#ff44aa';ctx.shadowBlur=12;
 // Upper lip (classic M-curve)
 ctx.fillStyle='#ff2e88';ctx.strokeStyle='#7a093b';ctx.lineWidth=Math.max(1.5,r*.11);
 ctx.beginPath();
 ctx.moveTo(-r,0);
 ctx.quadraticCurveTo(-r*.52,-r*.78,-r*.14,-r*.42);
 ctx.quadraticCurveTo(0,-r*.28,r*.14,-r*.42);
 ctx.quadraticCurveTo(r*.52,-r*.78,r,0);
 ctx.quadraticCurveTo(0,-r*.08,-r,0);
 ctx.closePath();ctx.fill();ctx.stroke();
 // Lower lip (plump glossy curve)
 ctx.fillStyle='#ff5aa6';
 ctx.beginPath();
 ctx.moveTo(-r*.92,r*.02);
 ctx.quadraticCurveTo(0,r*.92,r*.92,r*.02);
 ctx.quadraticCurveTo(0,r*.16,-r*.92,r*.02);
 ctx.closePath();ctx.fill();ctx.stroke();
 // Gloss highlight
 ctx.shadowBlur=0;ctx.fillStyle='#ffd6ec';
 oval(ctx,-r*.26,r*.36,r*.24,r*.11,'#ffd6ec');
 oval(ctx,r*.34,-r*.28,r*.14,r*.08,'#ffd6ec');
 ctx.restore()
}

function moyaSprite(x,y,scale,dir,pose,a,t,flash,f){
 const h=scale===2?142:scale===3?192:scale===1?56:scale;
 const kBase=h/247;
 let cellIdx=0,dx=0,dy=0,tilt=0,sxScale=1,syScale=1,shearX=0;
 let heavyInfo=null;

 switch(pose){
 case 'idle':{
  const beat=t*5.1+(f?.i||0)*2;
  const cycle=(t+(f?.i||0)*1.7)%6.2;
  const poseShow=cycle>5.45&&cycle<6.1&&(!f||f.ground&&!f.stun&&!f.move);
  if(poseShow){
   const u=Math.sin(Math.PI*(cycle-5.45)/.65);
   cellIdx=15;syScale=1+.024*u;sxScale=1-.012*u;shearX=-.02*Math.sin(beat*.5);
  }else{
   cellIdx=0;
   const breath=Math.sin(beat)*.025+Math.sin(beat*2)*.008;
   const sway=Math.sin(beat*.5)*.038+Math.sin(beat+.6)*.012;
   syScale=1+breath;sxScale=1-breath*.55;shearX=-sway;
  }
  break
 }
 case 'walk':case 'run':{
  const wStep=((Math.floor((a||0)*4)%4)+4)%4;
  cellIdx=pose==='run'?[2,1,2,1][wStep]:[1,0,1,0][wStep];
  dy=-Math.abs(Math.sin((a||0)*Math.PI*2))*(pose==='run'?6:3);
  break
 }
 case 'guard':case 'duck':case 'land':case 'brake':case 'evade':
  cellIdx=3;if(pose==='evade')tilt=.18*Math.sin(Math.PI*a);break;
 case 'jab':{
  const p=Math.sin(Math.PI*saturate(a));
  cellIdx=a<.16||a>.8?0:4;dx=8*p;sxScale=1+.04*p;break
 }
 case 'cross':case 'hook':case 'dashHit':{
  const p=Math.sin(Math.PI*saturate(a));
  cellIdx=a<.16||a>.82?3:5;dx=12*p;sxScale=1+.06*p;syScale=1-.03*p;break
 }
 case 'rise':{
  const p=Math.sin(Math.PI*saturate(a));
  cellIdx=a<.16?3:a<.78?6:0;dy=-8*p;syScale=1+.05*p;break
 }
 case 'lowKick':{
  const p=Math.sin(Math.PI*saturate(a));
  cellIdx=a<.14?3:a<.76?7:3;dx=10*p;sxScale=1+.05*p;break
 }
 case 'jump':case 'doubleJump':case 'fall':case 'rescue':
  cellIdx=8;if(pose==='fall')tilt=.07;if(pose==='rescue')cellIdx=6;break;
 case 'aerial0':cellIdx=a<.15?8:a<.78?6:8;dy=-8*Math.sin(Math.PI*a);break;
 case 'aerial1':case 'air':cellIdx=a<.16||a>.82?8:9;break;
 case 'aerial2':cellIdx=a<.16||a>.82?8:10;break;
 case 'aerial3':cellIdx=a<.16||a>.82?8:7;tilt=.22*Math.sin(Math.PI*a);break;
 case 'hurt':cellIdx=11;break;
 case 'hang':cellIdx=12;break;
 case 'moyaKiss':
  cellIdx=a<.12?0:a>.86?0:13;dx=5*Math.sin(Math.PI*a);break;
 case 'moyaScooter':
  cellIdx=14;
  dy=-Math.abs(Math.sin(t*26))*2.5;
  tilt=.08*Math.sin(Math.PI*saturate(a*1.4));
  break;
 case 'moyaGtaHub':
  cellIdx=a<.22?3:a<.76?6:0;dy=-7*Math.sin(Math.PI*a);break;
 case 'moyaSquad':case 'taunt':case 'win':
  cellIdx=15;dy=-Math.abs(Math.sin(t*7.5))*4.5;break;
 case 'lose':cellIdx=11;break;
 case 'grab':cellIdx=a<.5?4:5;break;
 case 'charge':{
  const k=heavyIndex(f?.chargeDir||'side'),q=saturate(a);
  const vib=Math.sin(t*(48+q*42))*(.014+.022*q);
  const pulse=Math.sin(t*18)*.018*q;
  cellIdx=3;
  if(k===1){
   dx=Math.sin(t*76)*2.2*q;syScale=.96-.11*q+pulse;sxScale=1.03+.07*q-pulse;shearX=.035*q+vib;
  }else if(k===2){
   dx=-4*q+Math.sin(t*76)*2.4*q;syScale=.94-.12*q+pulse;sxScale=1.04+.08*q;shearX=-.085*q+vib;
  }else{
   dx=-7*q+Math.sin(t*76)*2.4*q;syScale=.97-.065*q+pulse;sxScale=1.02+.05*q;shearX=(.11+.05*q)+vib;
  }
  heavyInfo={mode:'charge',k,q};
  break
 }
 case 'powerHit':{
  const m=f?.move,k=m?.k??0,q=m?.charge??0;
  const u=m?((m.time-m.start)/(m.active||.12)):(a<.2?-.5:(a-.2)/.5);
  const tail=m?saturate((m.time-m.start-m.active)/Math.max(.01,m.duration-m.start-m.active)):saturate((a-.7)/.3);
  if(u<0){
   cellIdx=3;dx=k===0?-9:-4;syScale=k===1?.86:.91;sxScale=1.07;shearX=k===0?.15:k===1?.05:-.08;
  }else if(tail<.46){
   const uClip=saturate(u),arc=4*uClip*(1-uClip);
   cellIdx=k===1?6:k===2?7:5;
   if(k===1){dx=5*(uClip-.3);dy=-(10+18*arc);syScale=1+.12*arc;sxScale=1-.04*arc;tilt=(uClip-.45)*-.22}
   else if(k===2){dx=15*(1-tail)+6*arc;dy=3*arc;sxScale=1+.11*arc;syScale=1-.06*arc;tilt=.06*arc}
   else{dx=17*(1-tail)+8*arc;dy=-4*arc;sxScale=1+.12*arc;syScale=1-.05*arc;tilt=(uClip-.35)*.14}
  }else{
   cellIdx=tail>.78?0:3;dx=7*(1-tail);shearX=-.16*(1-tail);syScale=.96+.04*tail;
  }
  heavyInfo={mode:'hit',k,q,u,tail,range:m?.range||104};
  break
 }
 default:cellIdx=0
 }

 const raw=moyaSheets[0];if(!raw.naturalWidth)return;
 const img=skinSheet(raw,13);
 const [sx,sy,w,ch,piv]=moyaBaseCells[cellIdx]||moyaBaseCells[0];
 const sRatio=raw.naturalWidth/1024;
 const k=kBase;

 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;

 // Rainbow charge aura behind Moya!
 if(heavyInfo?.mode==='charge'){
  const {k:hk,q}=heavyInfo;
  const cy=-h*(hk===2?.30:.52),cx=hk===0?-22:0;
  ctx.save();
  for(let j=0;j<12;j++){
   const p=(j*.083+t*(1+q*1.1))%1,ang=j*2.1+t*2.5,dist=(1-p)*62+14;
   ctx.globalAlpha=p*(.55+.45*q);
   const col=q>=.98?paper:moyaRainbow[j%moyaRainbow.length];
   line(ctx,cx+Math.cos(ang)*dist,cy+Math.sin(ang)*dist,cx+Math.cos(ang)*(dist+13),cy+Math.sin(ang)*(dist+13),col,3)
  }
  ctx.globalAlpha=.88;
  ctx.strokeStyle=q>=.98?paper:moyaRainbow[Math.floor(t*10)%moyaRainbow.length];ctx.lineWidth=3.2;
  ctx.beginPath();ctx.arc(0,cy,h*.55+Math.sin(t*18)*2,-1.57,6.28*q-1.57);ctx.stroke();
  ctx.restore()
 }

 // Scooter speed trails behind wheels!
 if(pose==='moyaScooter'){
  ctx.save();ctx.globalAlpha=.75;
  for(let i=0;i<4;i++){
   const yy=-8-i*14,len=34+(i*13+t*90)%38;
   line(ctx,-24,yy,-24-len,yy,moyaRainbow[(i+Math.floor(t*14))%moyaRainbow.length],3)
  }
  ctx.restore()
 }

 ctx.save();
 ctx.translate(dx,dy);
 ctx.transform(sxScale,0,shearX,syScale,0,0);
 if(tilt)ctx.rotate(tilt);
 const chargeFlash=heavyInfo?.mode==='charge'&&heavyInfo.q>=.97&&Math.sin(t*36)>.2;
 const strikeFlash=heavyInfo?.mode==='hit'&&heavyInfo.u>=0&&heavyInfo.u<.28;
 drawWithFlash(flash||chargeFlash||strikeFlash,()=>ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k),chargeFlash?.45:.9);
 ctx.restore();

 // Subtle LED glow sparkle on bunny ears during idle/taunt/scooter!
 if(scale===2&&['idle','taunt','win','moyaScooter','moyaSquad'].includes(pose)){
  const ledCol=moyaRainbow[Math.floor(t*8)%moyaRainbow.length];
  ctx.save();ctx.globalAlpha=.55+.35*Math.sin(t*14);
  oval(ctx,-6,-h+.5,4,4,ledCol);
  oval(ctx,8,-h+2,4,4,moyaRainbow[(Math.floor(t*8)+2)%moyaRainbow.length]);
  ctx.restore()
 }

 // Front-layer Rainbow Heavy Attack VFX
 if(heavyInfo?.mode==='hit'&&heavyInfo.u>=0&&heavyInfo.tail<.52){
  const {k:hk,u,tail,range}=heavyInfo;
  const uClip=saturate(u),fade=Math.max(0,1-tail*1.9);
  ctx.save();ctx.globalAlpha=.82*fade;
  if(hk===1){
   for(let j=0;j<3;j++){
    ctx.strokeStyle=moyaRainbow[(j*2)%6];ctx.lineWidth=5-j*.9;
    ctx.beginPath();ctx.arc(8,-range+84,104-j*7,-.42-uClip*2.35,-.42-uClip*2.35+1.18);ctx.stroke()
   }
  }else if(hk===2){
   for(let j=0;j<3;j++)line(ctx,22+uClip*18,-14-j*7,range+12-j*8,-17-j*7,moyaRainbow[j*2],4-j*.6)
  }else{
   for(let j=0;j<3;j++){
    ctx.strokeStyle=moyaRainbow[j*2];ctx.lineWidth=5-j*.8;
    ctx.beginPath();ctx.arc(22+uClip*14,-82,52+j*11,-1.08,1.08);ctx.stroke()
   }
  }
  ctx.restore()
 }
 ctx.restore()
}

function moyaAir(f,row,dir){
 f.move={
  name:'aerial'+row,row,time:0,
  duration:[.35,.33,.36,.40][row],
  damage:[12,10,14,13][row],
  launch:true,spike:row===3,
  lift:[345,165,205,185][row],
  knockback:[.88,.78,1.06,1][row],
  style:row===0?'rise':row===3?'dive':'normal'
 };
 f.chain=0;sound('whizz')
}

function moyaAirHit(f,b,m){
 if(m.hit||b.inv||f.phase<.16||f.phase>.72)return;
 const k=m.row,dir=k===2?-f.face:f.face;
 const [dx,dy,rx,ry]=[[14,-116,42,46],[64,-74,44,32],[-68,-74,46,32],[18,-18,44,38]][k];
 const cx=f.x+dx*f.face,cy=f.y+dy;
 hitWashers(f,cx,cy,rx,ry,dir);
 if(mode==='training')lab.areas.push({x:cx,y:cy,w:rx,h:ry});
 if(Math.abs(b.x-cx)<=rx+bodyWidth(b)&&b.y>=cy-ry&&b.y-hurtHeight(b)<=cy+ry){
  m.hit=true;impact(f,b,m,dir,cy)
 }
}

function moyaRescue(f,axis){
 f.rescue=false;f.chain=0;f.duck=false;
 f.move={name:'rescue',duration:.58,time:0,damage:11,lift:335,launch:true,style:'rise',originY:f.y};
 f.vy=-665;f.vx=(axis||(!f.i||online()?f.face:0))*220;
 // Spawn the group of muscular rainbow-briefs strongmen underneath pushing Moya UP!
 shots.push({
  name:'moyaBoost',owner:f,dir:f.face,
  x:f.x,y:f.y+54,vx:0,vy:0,time:0,hit:false
 });
 spray(f.x,f.y-10,20,moyaRainbow);
 notice(f,'ARRIBA!',.65);sound('jump');sound('ok')
}

function moyaScooterCancel(f,cpu){
 const m=f.move;if(!m||m.name!=='moyaScooter'||m.time<.18)return;
 // Allow jumping off the scooter cleanly!
 if(!cpu&&f.queue.some(q=>q.n===2)){
  f.move=null;
  f.vx*=0.65;
 }
}

function moyaCast(f,b,m,a){
 if(m.name==='moyaKiss'){
  if(!m.stage&&a>=.32){
   m.stage=1;
   shots.push({
    name:'moyaKiss',owner:f,dir:f.face,
    x:f.x+f.face*46,y:f.y-92,vx:f.face*295,vy:0,time:0
   });
   spray(f.x+f.face*46,f.y-92,12,['#ff44aa','#ffb3de',paper]);
   notice(f,'MUAK!',.55);sound('open');sound('tip')
  }
  return
 }
 if(m.name==='moyaScooter'){
  if(!m.stage&&a>=.08){
   m.stage=1;m.hit=false;sound('motor');
   spray(f.x-f.face*24,f.y-6,12,moyaRainbow)
  }
  const rem=remote(f)?remoteOf(f):null;
  const ax=cpuSlot(f.i)?(b?Math.sign(b.x-f.x):f.face):rem?(rem.a?.axis||0):Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  if(ax&&ax!==f.face&&m.time>.22&&!m.turned){
   m.turned=true;f.face=ax;sound('whizz')
  }
  const spd=m.hit?230:445;
  f.vx=f.face*spd;
  if(f.ground&&Math.random()<.35){
   sparks.push({x:f.x-f.face*22,y:f.y-4,vx:-f.face*(80+Math.random()*90),vy:-40-Math.random()*55,life:.22,col:moyaRainbow[Math.floor(Math.random()*6)]})
  }
  // Stop safely before flying off the edge if CPU
  if(cpuSlot(f.i)&&stage!==1&&(f.x<decks[0][0]+35&&f.face<0||f.x>decks[0][1]-35&&f.face>0)){
   m.time=m.duration
  }
  return
 }
 if(m.name==='moyaGtaHub'){
  if(!m.stage&&a>=.34){
   m.stage=1;
   // Replace oldest active GTA Hub block if >1 already falling
   const existing=shots.filter(s=>s.name==='gtaHub'&&s.owner===f);
   if(existing.length>=2)existing[0].time=99;
   const targetX=b?f.x+Math.max(-160,Math.min(160,(b.x-f.x)*.75)):f.x+f.face*75;
   shots.push({
    name:'gtaHub',owner:f,dir:f.face,
    x:f.x+f.face*24,y:f.y-110,
    vx:(targetX-(f.x+f.face*24))*1.8,vy:-790,
    phase:'rise',wait:0,time:0,hit:false
   });
   spray(f.x+f.face*24,f.y-110,16,['#6d4aff','#2c5cff',paper]);
   notice(f,'GTA HUB!',.8);sound('launch')
  }
  return
 }
 if(m.name==='moyaSquad'){
  if(!m.stage&&a>=.26){
   m.stage=1;
   const [l,r,mainY]=decks[0];
   // Summon 4 muscular rainbow-briefs guys with colorful plastic bats who chase & hit enemies,
   // and can be easily knocked out in 1 hit!
   for(let i=0;i<4;i++){
    const spread=[-170,-65,65,170][i];
    const sx=Math.max(l+36,Math.min(r-36,f.x+spread));
    shots.push({
     name:'moyaGuy',owner:f,dir:b?(b.x>=sx?1:-1):(i<2?1:-1),
     x:sx,y:mainY-110-i*24,vx:0,vy:60,ground:null,
     time:0,maxT:9.5,state:'run',st:0,atkCd:.25+i*.14,jumpCd:.2,walk:i*1.3,
     hit:false,ko:false,koSpin:0
    })
   }
   shake=6;spray(f.x,f.y-80,26,moyaRainbow);
   notice(f,'ESCUADRON ARCOIRIS!',1.2);sound('super');sound('ok')
  }
 }
}

function moyaStrike(f,b,m,dx,dy){
 if(b.inv)return;
 if(m.name==='moyaScooter'){
  if(m.hit||m.time<.08||m.time>.92)return;
  hitWashers(f,f.x+f.face*28,f.y-62,48,54,f.face);
  if(mode==='training')lab.areas.push({x:f.x+f.face*28,y:f.y-62,w:48,h:54});
  if(Math.abs(b.x-(f.x+f.face*18))<=46+bodyWidth(b)&&b.y>=f.y-116&&b.y-hurtHeight(b)<=f.y+12){
   m.hit=true;
   impact(f,b,{name:'moyaScooter',damage:14,launch:true,lift:260,knockback:1.06,style:'normal'},f.face,b.y-60);
   f.vx=-f.face*120;f.vy=-180;f.ground=null;
   shake=5;spray(b.x,b.y-60,18,moyaRainbow);sound('slam');sound('slap')
  }
 }
}

function moyaShot(s,b,dt,spawn){
 const f=s.owner,t=s.time;

 if(s.name==='moyaBoost'){
  if(t<.24)s.y-=88*dt;
  if(!s.hit&&t>=.05&&t<=.32&&b&&!b.inv&&Math.abs(b.x-s.x)<92&&b.y>=s.y-155&&b.y-hurtHeight(b)<=s.y+14){
   s.hit=true;
   impact(f,b,{name:'rescue',damage:11,launch:true,lift:335,style:'rise'},Math.sign(b.x-s.x)||s.dir,s.y-85)
  }
  return t<.92
 }

 if(s.name==='moyaKiss'){
  // Grows bigger, stronger, and heavier as it travels!
  s.x+=s.vx*dt;
  s.y+=Math.sin(t*7.5)*28*dt;
  if(s.x<-300||s.x>940)return false;
  const grow=Math.min(1,t/1.55);
  const rad=16+40*grow;
  hitWashers(f,s.x,s.y,rad,rad,s.dir,s);
  if(b&&!b.inv&&Math.abs(b.x-s.x)<=rad+bodyWidth(b)&&s.y+rad>=b.y-hurtHeight(b)&&s.y-rad<=b.y){
   const dmg=Math.round(7+12*grow);
   const big=grow>.35;
   impact(f,b,{name:'moyaKiss',damage:dmg,launch:big,stun:.28+.18*grow,lift:130+175*grow,knockback:.62+.65*grow,style:'normal',sweet:grow>.72},s.dir,s.y);
   spray(s.x,s.y,14+Math.round(12*grow),['#ff2e88','#ff85c0',gold,paper]);
   sound(big?'slam':'slap');
   return false
  }
  if(Math.random()<.35){
   sparks.push({x:s.x-s.dir*rad*.6,y:s.y+(Math.random()-.5)*rad,vx:-s.dir*40,vy:-35-Math.random()*30,life:.25,col:Math.random()<.5?'#ff5aa6':'#ffd6ec'})
  }
  return t<2.1
 }

 if(s.name==='gtaHub'){
  if(t>8)return false;
  if(s.phase==='rise'){
   s.x+=s.vx*dt;s.vx*=Math.exp(-3.2*dt);
   s.y+=s.vy*dt;s.vy+=1250*dt;
   if(s.vy>=-25||s.y<-175){
    s.phase='hover';s.wait=0;s.vx=0;s.vy=0;
    sound('ready');spray(s.x,s.y,14,['#6d4aff','#2c5cff',paper])
   }
   return true
  }
  if(s.phase==='hover'){
   s.wait+=dt;
   // Slight tracking drift at peak before slow devastating descent
   if(b&&Math.abs(b.x-s.x)<190)s.x+=Math.sign(b.x-s.x)*55*dt;
   if(s.wait>=.32){
    s.phase='fall';s.vy=175;sound('whizz')
   }
   return true
  }
  if(s.phase==='fall'){
   const prevY=s.y;
   // Falls SLOWLY & menacingly, dealing massive crushing damage!
   s.vy=Math.min(285,s.vy+110*dt);
   s.y+=s.vy*dt;
   hitWashers(f,s.x,s.y,48,48,s.dir,s);
   for(const e of players){
    if(!enemies(f,e)||!e.lives||e.inv)continue;
    if(!s.hit&&Math.abs(e.x-s.x)<=48+bodyWidth(e)&&s.y+46>=e.y-hurtHeight(e)&&s.y-46<=e.y){
     s.hit=true;
     const outDir=Math.sign(e.x-s.x)||s.dir;
     impact(f,e,{name:'gtaHub',damage:25,launch:true,spike:!e.ground,lift:330,knockback:1.42,style:'heavy',sweet:true},outDir,s.y);
     shake=8;spray(s.x,s.y,24,['#6d4aff','#2c5cff',paper,gold]);sound('crush');sound('slam');
     return false
    }
   }
   // Ground impact shockwave on main floor (passes through floating upper platforms!)
   const [dl,dr,dh]=decks[0];
   if(s.x>=dl-18&&s.x<=dr+18&&prevY+44<=dh&&s.y+44>=dh){
    shake=7;sound('crush');sound('slam');
    spray(s.x,s.y+36,24,['#6d4aff','#2c5cff',paper]);
    for(const e of players){
     if(!enemies(f,e)||!e.lives||e.inv)continue;
     if(Math.abs(e.x-s.x)<=110&&Math.abs(e.y-(s.y+44))<=64){
      const outDir=Math.sign(e.x-s.x)||s.dir;
      impact(f,e,{name:'gtaHub',damage:17,launch:true,lift:295,knockback:1.18,style:'heavy'},outDir,s.y+20)
     }
    }
    return false
   }
   return s.y<760
  }
  return false
 }

 if(s.name==='moyaGuy'){
  const maxT=s.maxT||9.5;
  if(s.ko){
   // Tumbling knocked-out flight!
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=980*dt;
   s.koSpin=(s.koSpin||0)+dt*12*Math.sign(s.vx||1);
   return t<maxT&&s.y<760&&s.x>-320&&s.x<960
  }
  if(t>=maxT)return false;

  // Easily knocked out in 1 hit by ANY enemy melee attack or enemy projectile!
  for(const e of players){
   if(!enemies(f,e)||!e.lives)continue;
   if(e.move&&e.phase>=.14&&e.phase<=.76&&Math.abs(e.x-s.x)<98&&Math.abs(e.y-s.y)<95){
    const hd=Math.sign(s.x-e.x)||e.face||1;
    s.ko=true;s.ground=null;s.vx=hd*440;s.vy=-340;
    spray(s.x,s.y-64,14,[gold,paper,...moyaRainbow.slice(0,3)]);
    sound('slap');sound('yelp');
    return true
   }
  }
  for(const other of shots){
   if(other===s||!other.owner||!enemies(f,other.owner))continue;
   if(Math.abs(other.x-s.x)<48&&Math.abs(other.y-(s.y-62))<64){
    const hd=Math.sign(other.vx||(s.x-other.x))||1;
    s.ko=true;s.ground=null;s.vx=hd*420;s.vy=-320;
    spray(s.x,s.y-64,14,[gold,paper,'#ff6ec7']);
    sound('slap');sound('yelp');
    return true
   }
  }

  s.st=(s.st||0)+dt;
  s.atkCd=Math.max(0,(s.atkCd||0)-dt);
  s.jumpCd=Math.max(0,(s.jumpCd||0)-dt);
  const [stageL,stageR,mainY]=decks[0];

  if(s.state==='attack'){
   s.vx*=Math.exp(-6*dt);
   if(s.st>=.10&&s.st<=.34&&b){
    hitWashers(f,s.x+s.dir*42,s.y-62,50,52,s.dir,s);
    if(!s.hit&&!b.inv&&Math.abs(b.x-(s.x+s.dir*42))<52+bodyWidth(b)&&b.y>=s.y-126&&b.y-hurtHeight(b)<=s.y+12){
     s.hit=true;
     impact(f,b,{name:'ult',damage:9,launch:true,lift:225,knockback:.88,style:'normal'},s.dir,s.y-66);
     spray(b.x,b.y-66,14,moyaRainbow);sound('slap')
    }
   }
   if(s.st>=.46){s.state='run';s.st=0;s.atkCd=.68}
  }else if(b){
   const dx=b.x-s.x,dy=b.y-s.y;
   const off=s.x<stageL+20||s.x>stageR-20;
   if(off){
    s.dir=s.x<320?1:-1;
    s.vx+=(s.dir*215-s.vx)*Math.min(1,dt*8);
    if(!s.ground&&s.y>mainY+15&&s.jumpCd<=0){s.vy=-510;s.jumpCd=.6}
   }else if(Math.abs(dx)<82&&Math.abs(dy)<64&&s.atkCd<=0&&!b.inv){
    s.state='attack';s.st=0;s.hit=false;
    s.dir=Math.sign(dx)||s.dir;s.vx=s.dir*185;sound('whizz')
   }else{
    if(Math.abs(dx)>10)s.dir=Math.sign(dx);
    s.vx+=(s.dir*195-s.vx)*Math.min(1,dt*8);
    s.walk=(s.walk||0)+Math.abs(s.vx)*dt*.045;
    if(s.ground&&s.jumpCd<=0&&dy<-56&&Math.abs(dx)<230){
     s.vy=-495;s.ground=null;s.jumpCd=.7;sound('jump')
    }else if(s.ground&&s.ground!==decks[0]&&dy>72){
     s.y+=6;s.ground=null;s.vy=45
    }
   }
  }

  const oldY=s.y;
  s.x+=s.vx*dt;
  if(s.ground&&(s.x<s.ground[0]||s.x>s.ground[1]))s.ground=null;
  if(!s.ground){
   s.vy+=1040*dt;s.y+=s.vy*dt;
   for(const deck of decks){
    const [dl,dr,dh]=deck;
    if(s.x>=dl&&s.x<=dr&&oldY<=dh&&s.y>=dh&&s.vy>=0){
     s.y=dh;s.vy=0;s.ground=deck;break
    }
   }
   if(s.y>460){
    s.x=Math.max(stageL+48,Math.min(stageR-48,b?b.x-s.dir*80:320));
    s.y=mainY;s.vx=0;s.vy=0;s.ground=decks[0]
   }
  }
  return true
 }
 return false
}

function drawMoyaShot(s){
 const t=s.time;
 if(s.name==='moyaBoost'){
  const img=moyaSheets[1];if(!img.naturalWidth)return;
  const [sx,sy,w,ch,piv]=moyaMenCells[0];
  const sRatio=img.naturalWidth/1024;
  const k=158/ch;
  const fade=t<.07?t/.07:t>.68?Math.max(0,(.92-t)/.24):1;
  ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir,1);
  ctx.globalAlpha=fade;ctx.imageSmoothingEnabled=true;
  if(t<.28){ctx.shadowColor='#ff6ec7';ctx.shadowBlur=12}
  ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k);
  ctx.restore();return
 }

 if(s.name==='moyaKiss'){
  const grow=Math.min(1,t/1.55);
  const rad=16+40*grow;
  const fade=t>1.85?Math.max(0,(2.1-t)/.25):1;
  // Rainbow shimmer ring when kiss gets huge!
  if(grow>.35){
   ctx.save();ctx.globalAlpha=.35*grow*fade;
   ctx.strokeStyle='#ff85c0';ctx.lineWidth=3+grow*2;
   ctx.beginPath();ctx.arc(s.x,s.y,rad*1.12,0,Math.PI*2);ctx.stroke();
   ctx.restore()
  }
  drawKissLip(s.x,s.y,rad,t,fade);
  return
 }

 if(s.name==='gtaHub'){
  const img=moyaSheets[2];if(!img.naturalWidth)return;
  const size=s.phase==='rise'?68:96;
  ctx.save();
  // Drop warning beam / target ring on ground while hovering or falling slowly!
  if(s.phase==='hover'||s.phase==='fall'){
   const groundY=decks[0][2];
   const pulse=.5+.5*Math.sin(t*18);
   ctx.globalAlpha=.20+.12*pulse;
   ctx.fillStyle='#5c3bff';
   ctx.fillRect(s.x-36,s.y,72,Math.max(0,groundY-s.y));
   ctx.globalAlpha=.75;
   ctx.strokeStyle='#a994ff';ctx.lineWidth=3;
   ctx.beginPath();ctx.ellipse(s.x,groundY-2,42+pulse*6,8,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.translate(s.x,s.y);
  const wobble=s.phase==='hover'?Math.sin(t*30)*.08:s.phase==='fall'?Math.sin(t*8)*.04:t*4;
  ctx.rotate(wobble);
  ctx.shadowColor='#6d4aff';ctx.shadowBlur=s.phase==='fall'?18:10;
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(img,-size/2,-size/2,size,size);
  ctx.restore();return
 }

 if(s.name==='moyaGuy'){
  const img=moyaSheets[1];if(!img.naturalWidth)return;
  const idx=s.ko?3:s.state==='attack'?2:1;
  const [sx,sy,w,ch,piv]=moyaMenCells[idx];
  const sRatio=img.naturalWidth/1024;
  const k=134/444;
  const maxT=s.maxT||9.5;
  const fade=s.ko?1:(t<.14?t/.14:t>maxT-.45?Math.max(0,(maxT-t)/.45):1);
  const hop=!s.ko&&s.ground?-Math.abs(Math.sin((s.walk||0)*Math.PI))*7:0;
  ctx.save();
  ctx.translate(s.x,s.y+hop);
  if(s.ko){
   ctx.translate(0,-55);ctx.rotate(s.koSpin||0);ctx.translate(0,55)
  }
  ctx.scale(s.dir,1);
  ctx.globalAlpha=fade;ctx.imageSmoothingEnabled=true;
  ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k);
  ctx.restore()
 }
}
