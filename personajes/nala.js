'use strict';
const nala={
 name:'Nala',alias:'Santana',id:2,
 bio:['Rapidísima y ligera. Mordida lateral','cargable, pis resbaladizo y galleta.','Aéreo abajo suelta caca trampa.'],
 stats:[3,6,10,4,9,4,6],speed:226,jump:478,hp:84,power:.96,reach:-6,
 hurtH:74,hurtLow:46,scale2:104,scale3:144,
 moves:[
  {name:'bite',title:'Mordida',duration:2,cool:3.6,sfx:'yelp'},
  {name:'rescue',title:'Papelera',duration:.48,cool:1,sfx:'bark'},
  {name:'tornado',title:'Galleta',duration:1.12,cool:5.0,sfx:'treat'},
  {name:'pee',title:'Pis',duration:.40,cool:3.0,sfx:'pee'},
  {name:'feast',title:'Galletón',duration:1.58,cool:0,sfx:'super'},
  {name:'taunt',title:'Ladrido',duration:1.05,cool:2,sfx:'bark'}
 ]
};
const nalaFrames=[
 [43,43,226,259,95,1.0],[340,57,257,242,106,.93],[641,78,286,208,138,.82],[971,33,243,247,107,.95],
 [31,358,267,251,84,.97],[330,390,281,219,118,.86],[636,414,294,199,135,.8],[960,351,270,242,104,.93],
 [36,714,220,212,88,.84],[334,810,277,115,137,.47],[655,660,248,260,135,1.0],[956,708,269,218,144,.86],
 [26,1022,263,216,109,.85],[327,1001,283,238,181,.92],[677,954,223,286,70,1.08],[971,984,249,248,120,.98],
 [57,39,318,384,120,1.08],[453,221,351,192,167,.56],[895,60,299,364,173,1.02]
];
const nalaItemFrames={
 cookie:[74,520,269,249],puddle:[461,595,332,146],poop:[940,508,210,261],
 peeDrop:[62,930,303,233],tornado:[471,881,311,337],goldBone:[910,919,270,253]
};
function nalaItem(name,x,y,width,angle=0){
 const img=sheets[5];if(!img||!img.naturalWidth)return;
 const [sx,sy,w,h]=nalaItemFrames[name],height=width*h/w;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,sx,sy,w,h,-width/2,-height/2,width,height);ctx.restore()
}
function nalaPose(pose,a){
 switch(pose){
 case 'pee':return a<.14?9:a<.76?11:0;
 case 'poop':return a<.14?9:a<.78?12:1;
 case 'tornado':return a<.16?14:a<.25?3:a<.85?15:10;
 case 'bite':return 9;
 case 'feast':return a<.18?14:a<.78?15:a<.93?13:16;
 case 'rise':return a<.16?9:a<.72?14:3;
 case 'lowKick':return a<.16?9:a<.72?13:1;
 case 'taunt':return 18;
 case 'win':return 16;
 case 'lose':return 17;
 }
}
function spawnPuddle(owner,x,base,dir){
 const owned=shots.filter(s=>s.name==='puddle'&&s.owner===owner);
 if(owned.length>=2){
  const oldest=owned[0];
  shots=shots.filter(s=>s!==oldest);
 }
 shots.push({name:'puddle',owner,dir,x,base,y:base-6,time:0});
}
function spawnPoop(owner,x,y,dir,vx,vy,airDrop=false){
 const owned=shots.filter(s=>s.name==='poop'&&s.owner===owner);
 if(owned.length>=2){
  const oldest=owned[0];
  shots=shots.filter(s=>s!==oldest);
 }
 shots.push({name:'poop',owner,dir,x,y,vx,vy,base:null,landed:false,airDrop,time:0});
}
function nalaAutoPee(f){
 const deck=f.ground||decks.find(([l,r,y])=>f.x>=l&&f.x<=r&&Math.abs(f.y-y)<70);
 if(deck){
  const x=Math.min(deck[1]-18,Math.max(deck[0]+18,f.x));
  spawnPuddle(f,x,deck[2],f.face);
 }else{
  shots.push({name:'peeDrop',owner:f,dir:f.face,x:f.x,y:f.y-20,vx:0,vy:140,time:0});
 }
}
function nalaMotion(f,b,m,a){
 const stage=m.stage,dir=f.face;
 if(m.name==='pee'&&!stage&&a>=.26){
  shots.push({name:'peeDrop',owner:f,dir,x:f.x+dir*30,y:f.y-34,vx:dir*275,vy:-155,time:0});
  m.stage++;sound('pee')
 }
 if(m.name==='poop'&&!stage&&a>=.4){
  spawnPoop(f,f.x-dir*18,f.y-30,dir,dir*145,-295,false);
  m.stage++;sound('poop')
 }
 if(m.name==='tornado'){
  m.spinning=a>=.25&&a<.85;
  if(stage===0&&a>=.04){
   m.stage=1;sound('treat')
  }
  if(stage===1&&a>=.25){
   m.stage=2;m.ticks=0;sound('spin')
  }
   if(a>=.85&&stage<3){
   m.stage=3;m.spinning=false;sound('ok')
  }
 }
 if(m.name==='feast'){
  m.spinning=a>=.18&&a<.78;
  if(stage===0&&a>=.04){m.stage=1;sound('treat')}
  if(stage===1&&a>=.18){m.stage=2;m.ticks=0;sound('spin')}
   if(stage===2&&a>=.78){
   m.stage=3;m.spinning=false;
   f.face=b.x>=f.x?-1:1;
   f.vx=-f.face*140;
   nalaAutoPee(f);
   spawnPoop(f,f.x-f.face*12,f.y-30,f.face,-f.face*120,-240,false);
   sound('slam')
  }
 }
}
function nalaStrike(f,b,m,dx,dy){
 const a=f.phase;
 if(m.name==='bite'&&m.flying&&!m.hit){
  hitWashers(f,f.x+45*f.face,f.y-43,45,34,f.face);
  if(!b.inv&&dx>=-10&&dx<98&&dy>=-76&&dy-hurtHeight(b)<-8){
   m.hit=true;f.vx*=.2;
   impact(f,b,{name:'bite',damage:11+19*m.charge,knockback:1+.32*m.charge,launch:true,lift:235},f.face,f.y-43);
   sound('bark');spray(f.x+55*f.face,f.y-43,14,[gold,paper])
  }
 }
 if(m.name==='tornado'&&a>=.25&&a<.86){
  const dist=Math.abs(b.x-f.x),vdist=Math.abs(dy);
  if(dist<78&&vdist<76){
   const tick=Math.floor((a-.25)/.13);
   if(a>=.77&&!m.finisher){
    m.finisher=true;
    impact(f,b,{name:'tornado',damage:9,launch:true,lift:245},Math.sign(b.x-f.x)||f.face,b.y-46)
   }else if(a<.77&&tick>(m.lastTick??-1)&&tick<4){
    m.lastTick=tick;
    impact(f,b,{name:'tornado',damage:4,stun:.22,lift:115},Math.sign(b.x-f.x)||f.face,b.y-42);
    b.x+=(f.x-b.x)*.32;
   }
  }
 }
 if(m.name==='feast'){
  const dist=Math.abs(b.x-f.x),vdist=Math.abs(dy);
  if(a>=.2&&a<.78&&dist<102&&vdist<92){
   const tick=Math.floor((a-.2)/.11);
   if(tick>(m.lastTick??-1)&&tick<5){
    m.lastTick=tick;
    impact(f,b,{name:'ult',damage:4,stun:.28,lift:125},Math.sign(b.x-f.x)||f.face,b.y-48);
    b.x+=(f.x-b.x)*.34;
   }
  }
  if(!m.hit&&a>=.78&&a<.95&&dist<114&&vdist<95){
   m.hit=true;
   impact(f,b,{name:'ult',damage:22,launch:true,lift:280},Math.sign(b.x-f.x)||-f.face,b.y-50)
  }
 }
}
function nalaProjectile(s,b,dt,spawn){
 const t=s.time;
 if(s.name==='peeDrop'){
  const oldY=s.y;
  s.x+=s.vx*dt;s.vy+=760*dt;s.y+=s.vy*dt;
  if(s.x<-230||s.x>870||s.y>487)return false;
  const h=hurtHeight(b);
  if(Math.abs(b.x-s.x)<30&&s.y>=b.y-h&&s.y<=b.y+4){
   impact(s.owner,b,{name:'pee',damage:5,stun:.24},s.dir,s.y);
   if(b.ground)spawnPuddle(s.owner,Math.min(b.ground[1]-18,Math.max(b.ground[0]+18,b.x)),b.ground[2],s.dir);
   return false
  }
  for(const [l,r,y] of decks){
   if(s.x>=l+14&&s.x<=r-14&&oldY<=y&&s.y>=y&&s.vy>=0){
    spawn.push({name:'puddle',owner:s.owner,dir:s.dir,x:s.x,base:y,y:y-6,time:0});
    const owned=shots.filter(q=>q.name==='puddle'&&q.owner===s.owner);
    if(owned.length>=2)owned[0].expired=true;
    sound('pee');return false
   }
  }
  return true
 }
 if(s.name==='puddle'){
  if(s.expired)return false;
  if(t>.22&&Math.abs(b.x-s.x)<42&&Math.abs(b.y-s.base)<24&&b.ground){
   const slideDir=Math.sign(b.vx)||Math.sign(b.x-s.x)||s.dir;
   if(!b.guard&&!b.inv){
    notice(b,'RESBALON DE PIS!',1.2);
    impact(s.owner,b,{name:'puddle',damage:7,stun:.56,lift:185,knockback:.55},slideDir,s.base-16);
    b.vx=slideDir*230;
    for(let i=0;i<8;i++)sparks.push({x:s.x+(i-4)*6,y:s.base-6,vx:(i-4)*34,vy:-75-Math.random()*95,life:.22,col:'#ffe44a'});
   }else{
    impact(s.owner,b,{name:'puddle',damage:5,stun:.2},slideDir,s.base-16);
   }
   return false
  }
  return t<6.8
 }
 if(s.name==='poop'){
  if(!s.landed){
   const oldY=s.y;
   s.x+=s.vx*dt;s.vy+=920*dt;s.y+=s.vy*dt;
   if(s.x<-230||s.x>870||s.y>487)return false;
   const h=hurtHeight(b);
   if(Math.abs(b.x-s.x)<32&&s.y>=b.y-h&&s.y<=b.y+8){
    const hitMove=s.airDrop?{name:'poop',damage:11,launch:true,spike:true}:{name:'poop',damage:10,launch:true,lift:210};
    if(!b.guard&&!b.inv){b.slow=1.6;notice(b,'PISO CACA!',1.15)}
    impact(s.owner,b,hitMove,Math.sign(b.x-s.x)||s.dir,s.y);
    for(let i=0;i<10;i++)sparks.push({x:s.x,y:s.y,vx:(Math.random()-.5)*220,vy:-40-Math.random()*140,life:.26,col:i%2?'#8c5323':'#78b833'});
    return false
   }
   for(const [l,r,y] of decks){
    if(s.x>=l+12&&s.x<=r-12&&oldY<=y&&s.y>=y&&s.vy>=0){
     s.landed=true;s.base=y;s.y=y-15;s.vx=0;s.vy=0;s.time=0;sound('poop');break
    }
   }
   return true
  }
  if(t>.22&&Math.abs(b.x-s.x)<36&&Math.abs(b.y-s.base)<28){
   if(!b.guard&&!b.inv){b.slow=2.1;notice(b,'PISO CACA!',1.25)}
   impact(s.owner,b,{name:'poop',damage:11,launch:true,lift:235},Math.sign(b.x-s.x)||s.dir,s.base-16);
   for(let i=0;i<12;i++)sparks.push({x:s.x,y:s.base-10,vx:(Math.random()-.5)*240,vy:-60-Math.random()*150,life:.28,col:i%2?'#7a441a':'#8ac938'});
   return false
  }
  return t<8.2
 }
 return false
}
function drawNalaShot(s){
 if(s.name==='peeDrop'){
  const angle=Math.atan2(s.vy,s.vx||s.dir*100);
  nalaItem('peeDrop',s.x,s.y,34,angle);
  return
 }
 if(s.name==='puddle'){
  const pulse=1+Math.sin(s.time*6)*.04;
  ctx.save();
  ctx.globalAlpha=s.time>5.6?Math.max(0,(6.8-s.time)/1.2):.95;
  nalaItem('puddle',s.x,s.base-4,76*pulse);
  ctx.restore();
  return
 }
 if(s.name==='poop'){
  if(s.landed){
   oval(ctx,s.x,s.base-1,18,3,'#24160e80');
   const wobble=Math.sin(s.time*8)*.05;
   ctx.save();
   ctx.globalAlpha=s.time>7?Math.max(0,(8.2-s.time)/1.2):1;
   nalaItem('poop',s.x,s.base-16,32,wobble);
   ctx.restore();
  }else{
   nalaItem('poop',s.x,s.y,30,s.time*10*s.dir);
  }
 }
}
function nalaChompFx(x,y,dir,open,rad,col=gold,angle=0){
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate(angle);
 const jaw=.18+open*.52;
 for(const s of [-1,1]){
  ctx.save();ctx.rotate(s*jaw);
  ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.beginPath();ctx.arc(0,0,rad,s>0?0:-1.25,s>0?1.25:0);ctx.stroke();
  ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,rad,s>0?.05:-1.2,s>0?1.2:-.05);ctx.stroke();
  // Crisp white fangs snapping shut!
  ctx.fillStyle=paper;ctx.strokeStyle=ink;ctx.lineWidth=1.5;
  for(const k of [.42,.82]){
   const px=Math.cos(s*k)*rad,py=Math.sin(s*k)*rad;
   ctx.beginPath();ctx.moveTo(px-4,py);ctx.lineTo(px+4,py);ctx.lineTo(px,py-s*11);ctx.closePath();ctx.fill();ctx.stroke()
  }
  ctx.restore()
 }
 ctx.restore()
}
function nalaOverlay(f,t){
 if(f.p.id!==2)return;
 const a=f.phase,d=f.face;
 if(f.move?.name==='bite'){
  if(!f.move.launched){
   const q=f.move.charge||0;
   rect(ctx,f.x-41,f.y-99,82,9,ink);rect(ctx,f.x-39,f.y-97,78*q,5,q>=.95?paper:gold);
   ctx.save();ctx.globalAlpha=.35+.5*q;
   const r=10+q*12+Math.sin(t*36)*2;
   ctx.strokeStyle=q>=.95?paper:gold;ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(f.x+d*34,f.y-28,r,0,Math.PI*2);ctx.stroke();ctx.restore()
  }else if(f.move.flying){
   const q=f.move.charge||0;
   const open=Math.abs(Math.sin(t*42))*.65;
   nalaChompFx(f.x+d*54,f.y-44,d,open,24+q*10,q>.65?orange:gold,0);
   ctx.save();ctx.globalAlpha=.75;
   for(let i=-1;i<=1;i++)line(ctx,f.x-d*38,f.y-42+i*14,f.x-d*(82+q*42),f.y-42+i*14,i?paper:gold,3);
   ctx.restore()
  }
 }
 // Crisp, readable attack arcs & bite jaws right on Nala's active hitboxes!
 if(f.pose==='aerial0'&&a>=.14&&a<=.72){
  const u=(a-.14)/.58,open=Math.max(0,1-u*1.7);
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2.2);
  ctx.strokeStyle=paper;ctx.lineWidth=4;ctx.beginPath();ctx.arc(f.x+d*6,f.y-76,42,-Math.PI*.92,-Math.PI*.08);ctx.stroke();
  ctx.strokeStyle=gold;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(f.x+d*6,f.y-76,34,-Math.PI*.85,-Math.PI*.15);ctx.stroke();
  nalaChompFx(f.x+d*10,f.y-102,d,open,21,gold,-Math.PI/2);
  ctx.restore()
 }else if(f.pose==='aerial1'&&a>=.14&&a<=.72){
  const u=(a-.14)/.58,open=Math.max(0,1-u*1.8);
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2.2);
  nalaChompFx(f.x+d*54,f.y-44,d,open,24,gold,0);
  ctx.restore()
 }else if(f.pose==='aerial2'&&a>=.14&&a<=.72){
  const u=(a-.14)/.58;
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2.2);ctx.translate(f.x-d*58,f.y-46);ctx.scale(-d,1);
  for(const [r,col,w] of [[38,gold,6],[29,paper,3]]){
   ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(-8,0,r,-.85,.85);ctx.stroke()
  }
  for(let i=-1;i<=1;i++)line(ctx,-10,i*14,22-Math.abs(i)*6,i*18,i?gold:paper,3);
  ctx.restore()
 }else if((f.pose==='cross'||f.pose==='hook')&&a>=.2&&a<=.72){
  const u=(a-.2)/.52,open=Math.max(0,1-u*1.8);
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2.2);
  nalaChompFx(f.x+d*48,f.y-42,d,open,f.pose==='hook'?24:19,f.pose==='hook'?orange:gold,0);
  ctx.restore()
 }else if(f.pose==='rise'&&a>=.16&&a<=.72){
  const u=(a-.16)/.56;
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2.2);
  ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.beginPath();ctx.arc(f.x+d*10,f.y-64,44,-Math.PI*.85,-Math.PI*.15);ctx.stroke();
  ctx.strokeStyle=paper;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(f.x+d*10,f.y-64,37,-Math.PI*.8,-Math.PI*.2);ctx.stroke();
  ctx.restore()
 }else if(f.pose==='lowKick'&&a>=.18&&a<=.72){
  const u=(a-.18)/.54;
  ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*2.2);
  ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.beginPath();ctx.arc(f.x+d*28,f.y-22,34,-.55,.65);ctx.stroke();
  ctx.strokeStyle=paper;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(f.x+d*28,f.y-22,27,-.45,.55);ctx.stroke();
  ctx.restore()
 }
 const isTorn=f.pose==='tornado',isUlt=f.pose==='feast';
 if(!isTorn&&!isUlt)return;
 const spinStart=isUlt?.18:.25,spinEnd=isUlt?.78:.85;
 // Tornado whirlwind funnel around Nala (starts gentle, ramps up to Meta Knight Mach Tornado!)
 if(a>=spinStart&&a<spinEnd){
  const ramp=Math.min(1,(a-spinStart)/.18);
  const w=(isUlt?148:112)*(.68+.32*ramp);
  const bob=Math.sin(t*42)*4;
  ctx.save();
  ctx.globalAlpha=.42+.36*ramp;
  ctx.translate(f.x,f.y-(isUlt?64:52)+bob);
  ctx.scale(Math.sin(t*36)>=0?1:-1,1);
  nalaItem('tornado',0,0,w,Math.sin(t*28)*.08);
  ctx.restore();
  // Speed wind rings
  ctx.save();
  ctx.strokeStyle=isUlt?'#ffe37a':'#b6f4ff';
  ctx.lineWidth=isUlt?3:2;
  ctx.globalAlpha=.55*ramp;
  for(let i=0;i<3;i++){
   const ry=f.y-20-i*(isUlt?32:24)+Math.sin(t*30+i)*5;
   const rx=(isUlt?48:36)+i*12;
   ctx.beginPath();
   ctx.ellipse(f.x,ry,rx,7,0,0,Math.PI*2);
   ctx.stroke();
  }
  ctx.restore();
 }else if(a<spinStart){
  // Gentle starter swirl lines while Nala begins spinning slowly looking at the treat
  const k=a/spinStart;
  ctx.save();
  ctx.strokeStyle='#b6f4ff';
  ctx.lineWidth=2;
  ctx.globalAlpha=.2+.45*k;
  ctx.beginPath();
  ctx.ellipse(f.x,f.y-36,34+10*k,8,0,t*6,t*6+Math.PI*1.3);
  ctx.stroke();
  ctx.restore();
 }
 // Treat/Cookie hovering visibly above Nala!
 if(a<spinEnd+.07){
  const drop=a>spinEnd?(a-spinEnd)/.07:0;
  const hover=Math.sin(t*10)*4;
  const ty=f.y-(isUlt?148:124)+hover+drop*46;
  const tx=f.x+Math.sin(t*(a<spinStart?4:11))*(a<spinStart?5:10);
  const size=(isUlt?62:48)*(1-drop*.35);
  // Subtle golden glow behind the treat so it pops clearly
  ctx.save();
  ctx.globalAlpha=.34*(1-drop);
  oval(ctx,tx,ty,size*.55,size*.42,isUlt?'#ffdf4d':'#ffd275');
  ctx.restore();
  nalaItem(isUlt?'goldBone':'cookie',tx,ty,size,Math.sin(t*7)*.22);
 }
}

function nalaBite(f,m,hold){
 if(!m.launched){
  m.charge=Math.min(1,m.time/1.05);
  if(hold&&m.charge<1)return;
  m.launched=true;m.time=0;m.flight=.22+.17*m.charge;m.duration=m.flight+.2;
  sound('whizz');dust(f,8)
 }
 m.flying=m.time<m.flight&&!m.hit;
 if(m.flying){
  f.vx=f.face*(485+445*m.charge);f.vy=0
 }else if(!m.braked){m.braked=true;f.vx*=.15}
}
