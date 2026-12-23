'use strict';
const muneco={id:9,name:'Marucoñeco',short:'Muñeco',alias:'Peluche',speed:171,jump:451,hp:111,power:1,reach:9,hurtH:117,hurtLow:85,
 stats:[8,8,6,7,8,7,7],bio:['Saca el osito para absorber proyectiles.','Cuando se hincha, golpea para lanzarlo!','Mantén W o L para cargar el taburete.'],
 moves:[['cage','Jaula',.48,4.5,'whizz'],['spring','Taburete',1.5,1,'open'],['bears','Ositos',.46,3.6,'roce'],['plushAbsorb','Osito',.86,1.8,'pillow'],['plushStorm','Avalancha',1.18,0,'super'],['taunt','Burla',.82,2,'ok']].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))};

const plushWindup=.15;
function springMotion(f,axis,held){
 const m=f.move;
 if(m.fired)return;
 m.charge=saturate(m.time/.78);
 if(held&&m.charge<1)return;
 const q=m.charge;
 m.fired=true;m.duration=m.time+.24;
 f.rescue=false;f.ground=null;f.vy=-465-360*q;f.vx=axis*195;
 shots.push({name:'stool',owner:f,x:f.x,y:f.y+21,dir:f.face,time:0,vx:0,vy:405+535*q,charge:q});
 spray(f.x,f.y,9,[paper,orange]);sound('jump')
}
function plushTouches(b,x,y,r){
 return Math.hypot(Math.max(0,Math.abs(b.x-x)-bodyWidth(b)),Math.max(0,y-b.y,b.y-hurtHeight(b)-y))<=r
}
function plushAir(f,b,m){
 const k=m.row;
 if(m.hit||m.bounced||b.inv||(k===3?m.time<plushWindup:f.phase<.2||f.phase>.68))return;
 const x=f.x+f.face*[0,75,-72,0][k],y=f.y-[143,70,42,-5][k],r=[44,33,40,29][k];
 hitWashers(f,x,y,r,r,f.face);
 if(mode==='training')lab.areas.push({x,y,w:r,h:r});
 if(!plushTouches(b,x,y,r))return;
 const before=b.damage;
 m.hit=true;impact(f,b,m,k===2?-f.face:f.face,y);
 if(k===3&&b.damage>before){
  f.meteorCd=.38;f.vy=f.dives===1?-410:-305;f.vx*=.25;m.bounced=true;m.duration=m.time+.105;
  spray(f.x,f.y,12,[paper,blue]);sound('roce')
 }
}
const plushMeleeNames=new Set(['jab','cross','hook','rise','lowKick','air','aerial0','aerial1','aerial2','aerial3','throw','dashHit','ledgeAttack','press','sweep','cloth','clog','rally','sumPunch','riposte','bite','tornado','feast','mint','rescue','slide','dunk','flockAir','plushBomb','cottonBoom','filmWhip','instaStone']);
function isProjectileHit(f,m){
 if(!m||m===f.move||m.powered)return false;
 return !plushMeleeNames.has(m.name);
}
function plushTryAbsorb(f,b,m,dir,damage){
 if(b.p.id!==9||b.move?.name!=='plushAbsorb'||b.plushReady||b.phase<.05||b.phase>.95)return false;
 if(!isProjectileHit(f,m))return false;
 // Absorbs projectile knockback to 0 while taking damage and inflating the white bear!
 b.damage+=damage;b.hit=.07;b.stun=0;b.flight=null;b.vx=0;b.vy=Math.min(b.vy,0);
 b.energy=Math.min(100,b.energy+damage);
 b.plushFill=Math.min(3,(b.plushFill||0)+1);
 const px=b.x+b.face*44,py=b.y-66;
 spray(px,py,14,[paper,'#ff5c7c','#8ad8ff']);
 if(b.plushFill>=3){
  b.plushReady=true;b.move=null;shake=4;
  sound('treat');sound('pillow');
  notice(b,'OSITO LLENO! GOLPEA PARA LANZAR',1.45)
 }else{
  sound('pillow');
  notice(b,'OSITO '+b.plushFill+'/3',.75)
 }
 return true
}
function plushThrowBear(f,dir){
 f.face=dir||f.face;
 f.plushReady=false;f.plushFill=0;
 f.move={name:'plushThrow',duration:.32,time:0,hit:true};
 f.chain=0;f.duck=false;
 shots.push({name:'plushBomb',owner:f,dir:f.face,x:f.x+f.face*46,y:f.y-72,vx:f.face*490,vy:-130,time:0,angle:0});
 spray(f.x+f.face*44,f.y-70,12,[paper,'#ff6b8a','#9ae2ff']);
 notice(f,'OSITO BOMBA!',.7);sound('whizz');sound('pillow')
}
function plushCottonBoom(s,spawn){
 const f=s.owner,x=s.x,y=s.y;
 shake=8;sound('relleno');
 hitWashers(f,x,y,122,122,s.dir,s);
 for(const e of players){
  if(!enemies(f,e)||!e.lives||e.inv)continue;
  if(plushTouches(e,x,y,122)){
   impact(f,e,{name:'cottonBoom',damage:30,launch:true,lift:335,knockback:1.38,style:'normal'},Math.sign(e.x-x)||s.dir,y)
  }
 }
 for(let i=0;i<26;i++){
  const ang=i*Math.PI/13,spd=120+Math.random()*310;
  sparks.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-90,life:.32+Math.random()*.28,col:i%5===0?'#ff4769':i%3===0?'#bce7ff':paper})
 }
 (spawn||shots).push({name:'cottonBoom',owner:f,x,y,dir:s.dir,vx:0,vy:0,time:0})
}
function plushCast(f,m,a){
 if(m.skill===5||m.name==='plushAbsorb')return;
 const final=m.skill===4;
 if(a<(final?.16+.27*m.stage:.32)||m.stage>=(final?3:1))return;
 m.stage++;
 const d=f.face,base={owner:f,x:f.x+d*44,y:f.y-72,dir:d,time:0};
 if(m.name==='cage'){
  const ax=remote(f)?(remoteOf(f).a?.axis||0):cpuSlot(f.i)?f.axis:Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  const low=ax!==0;
  shots.push({...base,name:'cage',bounces:0,vx:d*(low?285:345),vy:low?-245:-485});sound('jaula');return
 }
 sound('palmas');spray(base.x,base.y,7,[paper,gold]);
 for(let i=0;i<3;i++)shots.push({...base,name:'bear',i,final,x:base.x+d*(i-1)*32,
  close:false,vx:d*(145+65*i+Math.random()*45),vy:-120-95*i-Math.random()*100})
}
function plushShot(s,dt,spawn){
 const f=s.owner,bird=s.name==='bird',bear=s.name==='bear',stool=s.name==='stool';
 if(s.name==='cottonBoom')return s.time<.48;
 if(s.name==='plushBomb'){
  const prev=s.y;
  s.angle+=dt*11*s.dir;
  s.vy+=760*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  for(const b of players){
   if(!enemies(f,b)||b.inv||!plushTouches(b,s.x,s.y,40))continue;
   plushCottonBoom(s,spawn);return false
  }
  if(s.vy>0&&decks.some(([l,h,y])=>s.x>=l&&s.x<=h&&prev+34<=y&&s.y+34>=y)){
   plushCottonBoom(s,spawn);return false
  }
  if(s.time>=.98){plushCottonBoom(s,spawn);return false}
  return s.y<820
 }
 if(bird&&!s.diving){
  const target=players[s.target];
  if(!target||!enemies(f,target))return false;
  if(s.time<1){
   s.x+=(target.x-55*s.dir-s.x)*dt*5;
   s.y+=(target.y-265-s.y)*dt*6;return true
  }
  // Tomar una sola muestra de la posición, sin corregir la trayectoria en vuelo.
  const dx=target.x-s.x,dy=target.y-55-s.y,v=790/Math.max(1,Math.hypot(dx,dy));
  s.vx=dx*v;s.vy=dy*v;s.diving=true;sound('whizz')
 }
 const prev=s.y;
 if(!bird)s.vy+=dt*(bear?960:stool?560:1080);
 s.x+=s.vx*dt;s.y+=s.vy*dt;
 const r=bird?15:bear?21:stool?25:29;
 for(const b of players){
  if(!enemies(f,b)||b.inv||!plushTouches(b,s.x,s.y,r))continue;
  const before=b.damage;
  impact(f,b,{name:s.final?'ult':s.name,damage:bird?12:bear?s.final?7:5:stool?7+10*s.charge:8,
   launch:bird||stool||s.final&&s.i===2,spike:stool,knockback:stool?.8+.48*s.charge:1,lift:bird?240:95},Math.sign(s.vx)||s.dir,s.y);
  if(s.name==='cage'&&b.damage>before){
   Object.assign(s,{name:'bird',target:b.i,time:0,vx:0,vy:0});
   sound('canario');spray(s.x,s.y,15,[paper,gold]);return true
  }
  return false
 }
 if(!bird&&s.vy>0){
  let floor=Infinity;
  for(const [l,h,y] of decks)if(s.x>=l&&s.x<=h&&prev+r<=y&&s.y+r>=y)floor=Math.min(y,floor);
  if(floor<Infinity){
   if(s.name==='cage'&&s.bounces<2){
    s.bounces++;s.y=floor-r;s.vy=-Math.min(385,s.vy*.68);s.vx*=.86;
    spray(s.x,floor,4,[paper,gold]);sound('jaula')
   }else if(!bear){spray(s.x,floor,5,[paper,orange]);return false}
   else {s.y=floor-r;s.vy=-230-Math.random()*265;s.vx=s.dir*((s.close?83:166)+Math.random()*172)}
  }
 }
 return s.time<(bird?1.95:bear?3.2:stool?2.4:3.5)&&s.y<850
}
// Coordenadas en la cuadrícula de referencia de 1254 px, sin los separadores.
const plushArt=['personajes/muneco.png','personajes/juguetes.png','personajes/munecogolpes.png'].map(src=>{const img=new Image();img.src=src;return img});
const whiteBearImg=new Image();whiteBearImg.src='personajes/ositoblanco.png';
function drawWhiteBear(x,y,size,angle=0){
 if(!whiteBearImg.naturalWidth)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(whiteBearImg,-size/2,-size/2,size,size);ctx.restore()
}
function plushHud(f,x){
 const ready=!!f.plushReady,fill=ready?3:(f.plushFill||0);
 const c=ready?'#ff5c7c':'#8ad8ff';
 rect(ctx,x,51,170,16,ink);
 label(ready?'OSITO LISTO!':'OSITO '+fill+'/3',x+7,56,1,ready?gold:c,'left');
 for(let i=0;i<3;i++){
  const bx=x+108+i*19;
  rect(ctx,bx,54,14,10,i<fill?c:'#444766');
  if(i<fill)rect(ctx,bx+4,57,6,4,ready?paper:'#ff5c7c')
 }
}
function plushCrop(i,l,t,w,h,x,y,dw,dh){
 const raw=plushArt[i],s=raw.naturalWidth/1254;
 if(s)ctx.drawImage(i!==1?skinSheet(raw,9):raw,l*s,t*s,w*s,h*s,x,y,dw,dh)
}
function plushPortrait(x,y,w,h){plushCrop(0,42,7,229,199,x,y,w,h)}
function toy(n,x,y,size,angle=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 plushCrop(1,n%3*418,Math.floor(n/3)*418,417,417,-size/2,-size/2,size,size);ctx.restore()
}
// Cada celda contiene el cuerpo completo. El pivote coincide con el apoyo de los pies.
const plushPunchCells=[
 [30,1,266,306,158],[327,1,276,306,472],[652,1,265,306,784],[980,1,248,306,1095],
 [30,316,257,617,158],[337,316,257,617,460],[632,316,304,617,732],[970,316,281,617,1082],
 [35,652,260,931,158],[335,641,269,931,458],[644,630,278,931,783],[964,629,268,931,1103],
 [29,945,257,1244,158],[335,950,269,1244,462],[638,975,286,1244,752],[969,965,260,1244,1085]
];
function plushPunch(pose,m,a,t){
 const charging=pose==='charge',cross=pose==='cross';
 let n,dx=0,dy=0,angle=0;
 if(charging){
  const q=saturate(a),spin=t*4.8+q*q*.6;
  n=Math.floor(spin*4)%4;
  dy=-1.6*Math.sin(spin*Math.PI*2);angle=-.045*q;
  rect(ctx,-37,-139,74,7,ink);rect(ctx,-35,-137,70*q,3,q>.95?gold:blue)
 }else{
  const k=cross?0:m.k;
  const u=cross?(a-.23)/.45:(m.time-m.start)/m.active;
  const tail=cross?saturate((a-.68)/.32):saturate((m.time-m.start-m.active)/(m.duration-m.start-m.active));
  const wind=cross?a/.23:m.time/m.start;
  const step=u<0?(wind<.52?0:1):tail<.22?2:tail<.7?3:0;
  n=4+k*4+step;
  const force=u<0?wind*.24:1-tail*tail*(3-2*tail);
  dx=(cross?8:[23,6,25][k])*force;
  if(k===1){angle=-.32*force;dy=-42*force}
  if(k===2&&step===2)dx+=6
 }
 const [l,top,w,b,pivot]=plushPunchCells[n],s=.426;
 ctx.save();ctx.translate(dx,dy);ctx.rotate(angle);
 plushCrop(2,l,top,w,b-top,(l-pivot)*s,-(b-top)*s,w*s,(b-top)*s);
 ctx.restore()
}
function plushSprite(x,y,scale,dir,pose,a,t,flash,f){
 const m=f?.move,s=scale===1?.44:scale===2?1:scale===3?1.31:scale/128;
 ctx.save();ctx.translate(x,y);ctx.scale(dir*s,s);ctx.imageSmoothingEnabled=true;
 const beat=Math.sin(t*4.8),stride=Math.sin(a*2*Math.PI);
 let n=0,dx=0,dy=0,angle=.022*beat,sx=1-.015*beat,sy=1+.026*beat;
 const thrust=Math.sin(Math.PI*saturate((a-.08)/.74));
 switch(pose){
 case 'walk':case 'run':
  n=Math.abs(stride)<.35?0:stride>0?1:2;dy=-Math.abs(stride)*(pose==='run'?11:6);angle=.075*stride+.04;break;
 case 'jump':case 'doubleJump':case 'fall':
  n=pose==='fall'?11:13;angle=.09*beat;sy+=Math.max(-.1,Math.min(.1,(f?.vy||0)/4100));break;
 case 'hurt':n=14;break;
 case 'duck':case 'brake':case 'land':case 'guard':
  n=3;dx=pose==='guard'?-17:0;sy=pose==='land'?.83+.17*a:1;break;
 case 'jab':case 'dashHit':
  n=a<.15?12:a>.8?0:pose==='jab'?4:9;
  dx=thrust*24;angle=.09*thrust;sx+=.14*thrust;break;
 case 'cross':case 'charge':case 'powerHit':
  if(plushArt[2].naturalWidth){
   drawWithFlash(flash,()=>plushPunch(pose,m,a,t),.8);
   ctx.restore();return
  }
  n=pose==='charge'?12:5;break;
 case 'hook':case 'lowKick':
  n=a<.27?6:a<.76?7:3;dx=thrust*(pose==='lowKick'?40:27);dy=-Math.sin(Math.PI*saturate(a/.38))*15;
  sy-=.19*thrust;angle=thrust*.18;break;
 case 'rise':case 'aerial0':n=a<.16?3:a<.7?8:13;sy+=thrust*.43;break;
 case 'aerial1':case 'aerial2':case 'air':case 'evade':
  n=a<.14?3:a>.79?13:pose==='aerial2'?10:9;dx=(n===10?-1:1)*thrust*21;dy=-10;sx+=thrust*.28;
  if(pose==='evade'||pose==='air'&&m?.style==='spin')angle=a*Math.PI*2;break;
 case 'aerial3':
  n=m.bounced?13:m.time<plushWindup?3:11;sy=m.bounced?.88:1.1;
  if(n===11)for(const j of [-1,1])line(ctx,j*43,-145,j*41,-42,'#ceffffbb',4);break;
 case 'spring':
  n=m.fired?13:3;
  if(!m.fired){
   const q=m.charge,h=51-17*q;
   toy(3,0,-h/2,1.08*h);dy=-h*.61;sy-=q*.2;dx=Math.sin(t*56)*q*2;
   rect(ctx,-38,-144,76,9,ink);rect(ctx,-36,-142,72*q,5,q>.8?gold:orange)
  }break;
 case 'bears':case 'plushStorm':
  n=(pose==='bears'?a:(a+.20)%.27/.27)<.34?6:12;sy-=n===12?.09:0;break;
 case 'cage':case 'grab':case 'plushThrow':
  n=a<.36?6:a<.71?4:0;angle=(a-.35)*.38;
  if(pose==='cage'&&a<.36)toy(5,32*a,-130,66);break;
 case 'plushAbsorb':
  n=a<.12?0:a<.9?4:1;dx=8;angle=.04*beat;break;
 case 'taunt':case 'win':n=15;dy=-Math.abs(Math.sin(t*9))*14;break
 }
 ctx.save();ctx.translate(dx,dy-60);ctx.rotate(angle);ctx.scale(sx,sy);ctx.translate(0,60);
 const bottom=[306,302,302,291,608,608,608,606,934,891,886,932,1243,1201,1221,1243][n];
 const top=Math.floor(n/4)*314+4,h=bottom-top+2;
 drawWithFlash(flash,()=>plushCrop(0,n%4*314+5,top,301,h,-64,-h*.426,128,h*.426),.8);
 ctx.restore();
 if(pose==='guard')toy(4,38,-62,129,-.09+.025*beat);
 if(pose==='plushAbsorb'&&a>=.06&&a<=.95){
  const fill=f?.plushFill||0,bsz=52+fill*13+Math.sin(t*14)*2;
  ctx.save();
  ctx.strokeStyle=fill>=2?'#ff6b8a':'#8ad8ff';ctx.lineWidth=3;ctx.globalAlpha=.68;
  ctx.beginPath();ctx.arc(54,-66,bsz*.54,-1.25,1.25);ctx.stroke();
  ctx.globalAlpha=1;
  if(fill>0){ctx.shadowColor='#ff6b8a';ctx.shadowBlur=6+fill*4}
  drawWhiteBear(54,-66,bsz,.06*Math.sin(t*10));
  ctx.restore()
 }else if(f?.plushReady&&pose!=='plushThrow'&&pose!=='hurt'){
  const pulse=1+Math.sin(t*12)*.07;
  ctx.save();
  ctx.shadowColor='#ff5c7c';ctx.shadowBlur=12;
  drawWhiteBear(48,-72,78*pulse,-.08+Math.sin(t*9)*.06);
  ctx.restore()
 }
 ctx.restore()
}
function drawPlushShot(s){
 ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir,1);ctx.imageSmoothingEnabled=true;
 if(s.name==='cottonBoom'){
  const p=s.time/.48,fade=Math.max(0,1-p),r=38+112*Math.sin(p*Math.PI*.65);
  ctx.globalAlpha=.88*fade;
  oval(ctx,0,0,r,r*.92,'#ffffff');
  ctx.globalAlpha=.72*fade;
  for(let i=0;i<8;i++){
   const ang=i*Math.PI/4+p*1.4,d=r*.68;
   oval(ctx,Math.cos(ang)*d,Math.sin(ang)*d,r*.42,r*.38,i%2?'#fff6fa':'#e3f6ff');
  }
  ctx.globalAlpha=.9*fade;ctx.strokeStyle='#ff5c7c';ctx.lineWidth=6*(1-p)+1;
  ctx.beginPath();ctx.arc(0,0,r*1.04,0,Math.PI*2);ctx.stroke();
  ctx.restore();return
 }
 if(s.name==='plushBomb'){
  ctx.shadowColor='#ff5c7c';ctx.shadowBlur=14;
  drawWhiteBear(0,0,88+Math.sin(s.time*26)*5,s.angle);
  ctx.restore();return
 }
 if(s.name==='bird'){
  if(!s.diving&&s.time>.72){
   const b=players[s.target];
   line(ctx,0,0,(b.x-s.x)*s.dir,b.y-55-s.y,'#ffb329aa',3)
  }
  toy(s.diving?8:6+Math.floor(s.time*17)%2,0,0,52,s.diving?-Math.atan2(s.vx*s.dir,s.vy):0)
 }else if(s.name==='bear')toy(s.i,0,0,s.final?65:51,Math.sin(s.time*13+s.i)*.23);
 else if(s.name==='cage')toy(5,0,0,68,s.time*6);
 else toy(3,0,0,61+12*s.charge,Math.sin(s.time*12)*.15);
 ctx.restore()
}
