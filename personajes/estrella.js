'use strict';
const estrella={id:8,name:'Estrella',short:'Estrella',alias:'Herbolaria',speed:180,jump:457,hp:102,power:1,reach:6,scale2:138,
 stats:[6,7,7,6,8,9,6],bio:['Frascos de incienso frenan al rival.','Menta cura, potencia y despeja cerca.','La Jefa cae y D-Air reparte nachos.'],
 moves:[['incense','Incienso',.50,4.5,'open'],['rescue','Brote',.63,1,'heal'],['boss','Jefa',.70,7.5,'bell'],['mint','Menta',.56,8.5,'heal'],['garden','Jardín',1.15,0,'super'],['taunt','Burla',.77,2,'heal']].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))};
const herbArt=['personajes/estrellavargas.png','personajes/estrellagolpesnueva.png','personajes/estrellamagianueva.png','personajes/jefamelena.png'].map(src=>{let i=new Image();i.src=src;return i});
function herbCell(n,x,y,size){
 const sheet=n>>4,img=herbArt[sheet];if(!img.naturalWidth)return;
 const row=(n%16)>>2,col=n%4,s=img.naturalWidth/360;
 let left=90*col,right=left+90;
 const bounds=[[0,85,167,242,329],[0,83,162,238,329],[0,85,167,249,329],[0,90,177,244,329]][sheet];
 let top=bounds[row],bottom=bounds[row+1];
 if(n===5)right=175;
 if(n===6)left=175;
 if(n===10)left=174;
 if(n===9)right=174;
 if(n===18)right=266;
 if(n===19)left=266;
 if(n===21)right=177;
 if(n===22)left=177;
 if(n===44||n===45){left-=5;right-=5}
 if(n===46)left=177;
 if(sheet===3){top=[0,[92,97,102,107][col],178,245][row];bottom=[[91,95,101,106][col],176,244,329][row]}
 const k=size/76;
 ctx.drawImage(sheet<4?skinSheet(img,8):img,left*s,top*s,(right-left)*s,(bottom-top)*s,x-45*k,y-(bottom-top)*k,(right-left)*k,(bottom-top)*k)
}
function starSprite(x,y,scale,dir,pose,a,t,flash,f){
 const h=scale===2?138:scale===3?186:scale===1?56:scale;
 const step=Math.min(3,Math.floor(a*4));
 const attack={jab:16,cross:17,hook:17,rise:18,lowKick:19,dashHit:23,powerHit:f?.move?.style==='rise'?18:f?.move?.style==='low'?19:17}[pose];
 let n=({idle:f?1:0,walk:4+step,run:8+step,jump:12,doubleJump:12,fall:13,guard:2,duck:3,charge:3,hurt:14,brake:3,land:3,
 grab:a<.5?31:28,taunt:37,win:29,lose:30,evade:23,air:21,aerial0:20,aerial1:21,aerial2:22,aerial3:24+step,
 incense:32+step,boss:36+step,garden:36+step,root:a<.6?40:39,mint:40+step,rescue:40+step})[pose]??1;
 if(attack)n=a<.18?3:a<.72?attack:1;
 if(n>=20&&n<=22&&(a<.18||a>.75))n=a<.18?12:13;
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;
 if(['garden','mint','rescue','root'].includes(pose)){ctx.shadowBlur=14;ctx.shadowColor='#adff65'}
 if(pose==='charge'){ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-65,80,-1.57,6.28*a-1.57);ctx.stroke()}
 if(pose==='mint'&&a>=.32&&a<=.85){
  const u=(a-.32)/.53;
  ctx.save();ctx.globalAlpha=.75*(1-u);ctx.strokeStyle='#9bfc67';ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(0,-66,30+56*u,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<6;i++){
   const ang=i*Math.PI/3+u*4.2,rad=28+52*u;
   ctx.fillStyle=i%2?'#9bfc67':'#e8ff9c';
   ctx.beginPath();ctx.ellipse(Math.cos(ang)*rad,-66+Math.sin(ang)*rad*.7,7,3.5,ang,0,Math.PI*2);ctx.fill()
  }
  ctx.restore()
 }
 if(n>=24&&n<=27)ctx.rotate(.12*Math.sin(a*6.28));
 drawWithFlash(flash,()=>herbCell(n,0,4,h));ctx.restore()
}
function herbMotion(f,b,m,a){
 if(m.name==='incense'&&m.stage<2&&a>.18+m.stage*.22){
  const i=m.stage++;shots.push({name:'incense',owner:f,x:f.x+f.face*31,y:f.y-96,vx:f.face*(145+i*145),vy:-225+i*15,dir:f.face,time:0});sound('clink')
 }
 if(m.stage||a<({mint:.38,boss:.42,garden:.36}[m.name]??2))return;
 m.stage++;
 const gust=(x,delay)=>shots.push({name:'leafGust',owner:f,x,y:f.y,dir:f.face,time:-delay,ult:true});
 switch(m.name){
 case 'mint':{
  const heal=Math.min(10,f.damage);f.damage-=heal;f.buff=4;
  notice(f,(heal>0?'-'+heal+'% ':'')+'MENTA +25%',1.05);
  spray(f.x,f.y-64,18,[paper,'#9bfc67',gold]);sound('heal');
  hitWashers(f,f.x,f.y-60,84,72,f.face);
  for(const e of players){
   if(!enemies(f,e)||e.inv||!e.lives)continue;
   if(Math.abs(e.x-f.x)<82&&Math.abs(e.y-f.y)<76){
    impact(f,e,{name:'mint',damage:6,launch:true,lift:185,knockback:.72,style:'normal'},Math.sign(e.x-f.x)||f.face,e.y-62)
   }
  }
  break
 }
 case 'garden':
  for(let i=-3;i<=3;i++)gust(f.x+i*98,Math.abs(i)*.09);
  sound('whizz');break;
 case 'boss':{
  const floor=decks.filter(d=>b.x>=d[0]&&b.x<=d[1]&&d[2]>=b.y-1).sort((a,b)=>a[2]-b[2])[0];
  shots.push({name:'boss',owner:f,x:b.x,y:b.y-460,base:floor?.[2]??780,dir:f.face,time:0});break
 }
 }
}
function herbAir(f,b,m){
 if(m.row===3){
  if(!m.released&&f.phase>=.34){
   m.released=true;sound('open');
   for(let i=-3;i<=3;i++)shots.push({name:'chip',owner:f,x:f.x+38*f.face,y:f.y-56,dir:f.face,vx:i*86,vy:195+((i+3)%3)*65,time:0})
  }
  return
 }
 const dir=m.row===2?-f.face:f.face,dx=m.row?68:22,dy=m.row?73:122;
 if(m.hit||f.phase<.21||f.phase>.7)return;
 hitWashers(f,f.x+dir*dx,f.y-dy,44,32,dir);
 if(Math.abs((b.x-f.x)*dir-dx)>65||b.y<f.y-dy-34||b.y-hurtHeight(b)>f.y-dy+34)return;
 m.hit=true;impact(f,b,m,dir,f.y-dy)
}
function herbShot(s,b,dt){
 const dx=b.x-s.x,t=s.time;
 if(s.name==='chip'||s.name==='incense'){
  if(!s.deck){
   s.x+=s.vx*dt;
   if(settleSpecial(s,dt,s.name==='chip'?4:12)){
    s.landed=t;s.vx=0;
    if(s.name==='incense'){
     s.name='aroma';s.y+=10;s.time=0;s.hit=false;
     spray(s.x,s.y-12,10,['#9bfc67',gold,paper]);sound('open');return true
    }
   }
   if(s.y>775)return false
  }
  if(s.name==='chip'){
   if(!b.inv&&Math.abs(dx)<28&&s.y>=b.y-hurtHeight(b)&&s.y<=b.y){
    impact(s.owner,b,{name:'chip',damage:3,stun:.08},Math.sign(s.vx)||s.dir,s.y);return false
   }
   return !s.deck&&t<1.8
  }
  if(!b.inv&&Math.abs(dx)<28&&s.y>=b.y-hurtHeight(b)&&s.y<=b.y+10){
   impact(s.owner,b,{name:'incense',damage:7,stun:.24,lift:95},Math.sign(s.vx)||s.dir,s.y);
   s.name='aroma';s.time=0;s.hit=true;s.vx=0;s.vy=0;
   spray(s.x,s.y,12,['#9bfc67',gold,paper]);sound('clink');return true
  }
  return t<2.2
 }
 if(s.name==='aroma'){
  if(!s.hit&&!b.inv&&!b.guard&&t>.08&&t<1.45&&Math.abs(dx)<52&&b.y>=s.y-62&&b.y-hurtHeight(b)<=s.y+10){
   s.hit=true;b.slow=Math.max(b.slow,1.2);
   impact(s.owner,b,{name:'aroma',damage:3,stun:.16,knockback:.3},Math.sign(dx)||s.dir,s.y-28);
   notice(b,'AROMA',.6);spray(b.x,s.y-24,8,['#9bfc67',paper]);sound('hiss')
  }
  return t<1.6
 }
 const boss=s.name==='boss';
 if(t<0)return true;
 if(boss&&!s.landed){
  const initial=s.base-475;
  s.y=initial+Math.max(0,t-.50)**2*1350;
  if(s.y>=s.base){s.y=s.base;s.landed=t;shake=6;sound('slam');spray(s.x,s.y,22,[gold,paper])}
 }
 const active=boss?t>.50&&(!s.landed||t-s.landed<.16):t>.08&&t<.62;
 const height=boss?174:Math.min(148,t*640),width=boss?78:48;
 if(active&&!s.hit){
  hitWashers(s.owner,s.x,s.y-height/2,width,height/2,s.dir,s);
  if(!b.inv&&Math.abs(dx)<width&&b.y>=s.y-height&&b.y-hurtHeight(b)<=s.y){
   s.hit=true;impact(s.owner,b,{name:s.ult?'ult':s.name,damage:boss?18:18,launch:true,lift:boss?280:320,knockback:boss?.92:1.05},Math.sign(dx)||s.dir,s.y-60)
  }
 }
 return boss?(!s.landed||t-s.landed<.52):t<.78
}
function drawHerbShot(s){
 if(s.time<0)return;
 ctx.save();ctx.translate(s.x,s.y);ctx.imageSmoothingEnabled=true;
 const t=s.time;
 if(s.name==='boss'){
  if(!s.landed){oval(ctx,0,s.base-s.y,78,8,'#58103391');rect(ctx,-72,s.base-s.y-4,144*Math.min(1,t/.50),4,orange)}
  ctx.scale(s.dir,1);
  const a=t-s.landed;
  if(s.landed)ctx.globalAlpha=Math.min(1,(.52-a)*6);
  herbCell(48+(s.landed?8+Math.min(7,Math.floor(a*16)):Math.min(7,Math.floor(t*9))),0,6,195)
 }else if(s.name==='aroma'){
  const fade=Math.min(1,t*8,(1.6-t)*3.2);
  ctx.globalAlpha=.55*fade;
  oval(ctx,0,-16-t*6,48+Math.sin(t*7)*4,22,'#82f078');
  ctx.globalAlpha=.38*fade;
  oval(ctx,Math.sin(t*5)*10,-28-t*9,32,16,'#e9ffa8');
  ctx.globalAlpha=.8*fade;ctx.strokeStyle='#a8ff78';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.ellipse(0,-4,48,8,0,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<5;i++){
   const ang=t*3.2+i*1.26,rx=Math.cos(ang)*32,ry=-14-((t*28+i*11)%36);
   ctx.fillStyle=i%2?'#9bfc67':gold;
   ctx.beginPath();ctx.ellipse(rx,ry,5,2.5,ang,0,Math.PI*2);ctx.fill()
  }
 }else if(s.name==='leafGust'){
  const fade=Math.min(1,t*9,(.78-t)*5),h=Math.min(148,t*640);
  ctx.globalAlpha=.45*fade;
  ctx.fillStyle='#85f278';ctx.fillRect(-20,-h,40,h);
  ctx.globalAlpha=.75*fade;
  ctx.fillStyle='#efffb0';ctx.fillRect(-8,-h,16,h);
  ctx.strokeStyle='#b8ff85';ctx.lineWidth=3;
  for(let i=0;i<6;i++){
   const y=-((t*260+i*26)%Math.max(24,h)),r=18+(i%3)*10;
   ctx.beginPath();ctx.ellipse(0,y,r,5,0,0,Math.PI*2);ctx.stroke();
   const ang=t*11+i*1.05;
   ctx.fillStyle=i%2?'#78e86b':gold;
   ctx.beginPath();ctx.ellipse(Math.cos(ang)*(r+6),y,7,3.5,ang,0,Math.PI*2);ctx.fill()
  }
 }else if(s.name==='chip'){ctx.rotate(t*s.vx*.052);herbCell(45,0,18,34)}
 else{ctx.rotate(t*10);herbCell(44,0,22,42)}
 ctx.restore()
}
