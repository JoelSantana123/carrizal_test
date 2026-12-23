'use strict';
const carlo={
 name:'Carlo',alias:'Santana',id:1,
 bio:['Largo alcance y trampas. Tres golpes','activan Hiperactivo. Abajo+golpe barre','y enlaza con pala, pan y colada.'],
 stats:[8,9,8,7,7,9,5],speed:194,jump:449,hp:115,power:1.13,reach:3,
 moves:[
  {name:'bakery',title:'Pan',duration:.46,cool:4.2,sfx:'open'},
  {name:'rescue',title:'Remate',duration:.59,cool:1,sfx:'jump'},
  {name:'serve',title:'Saque',duration:.42,cool:2.1,sfx:'swing'},
  {name:'laundry',title:'Colada',duration:.48,cool:6.5,sfx:'swing'},
  {name:'smash',title:'Remate',duration:1.45,cool:0,sfx:'super'},
  {name:'taunt',title:'Burla',duration:1.2,cool:2,sfx:'ok'}
 ]
};
// Both sheets have independent pivots so shoes stay anchored during attacks.
const carloFrames=[
 [30,4,225,318,114,1],[336,6,229,316,110,1],[635,21,278,300,141,.95],[978,0,254,309,122,.89],
 [20,322,270,306,117,.98],[291,327,315,301,143,.96],[557,352,385,264,139,.85],[941,315,310,264,110,.81],
 [20,629,235,312,116,.98],[330,690,232,250,124,.76],[636,629,259,309,118,.96],[966,618,255,318,127,1],
 [0,944,319,310,124,.99],[290,1010,315,244,126,.75],[648,933,249,316,119,.99],[990,940,221,314,110,1],
 [78,12,294,430,149,1.04],[488,138,322,304,156,.72],[903,26,293,413,136,1]
];
function carloPose(pose,a){
 switch(pose){
 case 'hook':case 'serve':return a<.28?11:a<.76?6:1;
 case 'bakery':return a<.11?9:a<.35?12:4;
 case 'laundry':return a<.51?15:a<.81?9:0;
 case 'sweep':return a<.19||a>.76?9:13;
 case 'smash':return a<.12?11:a<.24?6:a<.32?11:a<.42?6:a<.5?9:a<.69?14:a<.84?6:9;
 case 'taunt':return 18;
 case 'win':return 16;
 case 'lose':return 17;
 }
}
const itemFrames={
 bag:[70,476,294,347],bread:[429,596,416,128],ball:[936,541,219,228],
 heap:[6,870,420,382],shorts:[446,907,363,276],bottle:[904,874,317,348]
};
function item(name,x,y,width,angle=0){
 const img=sheets[3];if(!img.naturalWidth)return;
 const [sx,sy,w,h]=itemFrames[name],height=width*h/w;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,sx,sy,w,h,-width/2,-height/2,width,height);ctx.restore()
}
function carloMotion(f,b,m,a){
 const stage=m.stage;
 function ball(final=false){
 const smash=m.name==='smash',speed=smash?475:(f.rush>0?435:405);
 const gap=Math.abs(b.x-f.x); const x=f.x+f.face*Math.min(106,gap),y=f.y-103;
 const slope=final?(b.y-58-y)/Math.max(27,Math.abs(b.x-x)):0;
 shots.push({name:'ball',owner:f,x,y,dir:f.face,time:0,speed,vy:slope*speed,smash,final});
 sound('padel');m.stage++
 }
 const dir=f.face; if(m.name==='serve'&&!stage&&a>=.28)ball();
 if(m.name==='bakery'&&!stage&&a>=.3){
 const distance=Math.min(245,Math.max(0,Math.abs(b.x-f.x)-76));
 shots.push({name:'bag',owner:f,dir,x:f.x+dir*48,base:f.y-103,y:f.y-103,time:0,range:distance});
 m.stage++;sound('whizz')
 }
 if(m.name==='laundry'&&!stage&&a>=.42){
 const x=f.ground?Math.min(f.ground[1]-14,Math.max(f.ground[0]+14,f.x+dir*56)):f.x+dir*42;
 shots=shots.filter(s=>s.name!=='heap'||s.owner!==f);
 shots.push({name:'heap',owner:f,dir,x,base:f.y,deck:f.ground,vy:f.ground?0:110,y:f.ground?f.y-79:f.y-46,time:0});
 m.stage++;sound('swing')
 }
 if(m.name==='sweep'&&!stage&&a>=.16){
 f.vx=dir*570;m.stage++;sound('whizz')
 }
 if(m.name==='smash'){
 if(stage===0&&a>.12||stage===1&&a>.32)ball();
 if(stage===2&&a>.47){f.vy=-340;m.stage++;sound('jump')}
 if(stage===3&&a>.69){if(cpuSlot(f.i))f.face=b.x>f.x?1:-1;ball(true)}
 }
}
function carloStrike(f,b,m,dx,dy){
 if(m.name==='sweep'&&!m.hit&&f.phase>.23&&f.phase<.72&&dx>=0&&dx<98&&dy>=-35){
 m.hit=true;impact(f,b,{name:'sweep',damage:13,launch:true,lift:208},f.face,b.y-22)
 }
}
function carloProjectile(s,b,dt,spawn){
 const t=s.time;
 if(s.name==='bag'){
 const k=Math.min(1,t/.36);
 s.x+=s.dir*s.range*dt/.36;s.y=s.base-54*Math.sin(k*Math.PI);
 if(k===1){
 for(let i=-1;i<=1;i++)spawn.push({name:'bread',owner:s.owner,x:s.x,y:s.y+12*i,dir:s.dir,time:0,vx:286-50*i,vy:130*i+48});
 sound('open');return false
 }
 return true
 }
 if(s.name==='heap'){
 if(!s.deck){
  if(!settleSpecial(s,dt,27))return s.y<780;
  s.base=s.deck[2]
 }
 s.y=s.base-Math.max(27,79-490*t*t);
 if(t>.26&&Math.abs(s.x-b.x)<48&&Math.abs(b.y-s.base)<38){
 if(!b.guard&&!b.inv){b.slow=2.2;notice(b,'ATRAPADO EN LA ROPA',1.25)}
 impact(s.owner,b,{name:'heap',damage:6,stun:.36},s.dir,s.base-23);
 return false
 }
 return t<5.5
 }
 s.x+=s.dir*(s.speed||s.vx)*dt;s.y+=s.vy*dt;
 if(s.name==='bread')s.vy+=280*dt;
 if(s.x< -230||s.x>870||s.y>487||s.y< -285)return false;
 const height=hurtHeight(b);
 if(Math.abs(b.x-s.x)<(b.p.id===2?23:29)&&s.y>=b.y-height&&s.y<=b.y+3){
 const m=s.name==='bread'?{name:'bread',damage:5,stun:.22,knockback:.45}:
 s.smash?{name:'ult',damage:s.final?20:7,launch:s.final,stun:s.final?.34:.32}:
 {name:'serve',damage:10,launch:b.damage>=55,stun:.25,knockback:.78};
 impact(s.owner,b,m,s.dir,s.y);return false
 }
 return true
}
function drawCarloShot(s){
 if(s.name==='bag'){item('bag',s.x,s.y,43,s.dir*(s.time*3-.4));return}
 if(s.name==='heap'){
 if(s.deck)oval(ctx,s.x,s.base-2,35,4,'#28203e80');item('heap',s.x,s.y,64);
 if(s.time<.72)item('shorts',s.x+14*s.dir,s.y-18-48*Math.sin(s.time/.72*Math.PI),25,s.time*7);
 return
 }
 if(s.name==='bread'){item('bread',s.x,s.y,40,s.time*9*s.dir);return}
 const angle=Math.atan2(s.vy,s.speed*s.dir);
 for(let i=1;i<=4;i++){
 ctx.globalAlpha=.6-i*.12;item('ball',s.x-i*10*Math.cos(angle),s.y-i*10*Math.sin(angle),16-i*2)
 }
 ctx.globalAlpha=1;item('ball',s.x,s.y,s.final?30:19,s.time*16)
}


const sweepSheet=new Image();sweepSheet.src='personajes/carlobarrido.png';
function carloSweep(x,y,dir,pose,a,flash){
 const charge=pose==='charge',power=pose==='powerHit';
 const n=charge?Math.min(3,Math.floor(a*5)):Math.min(15,Math.floor(a*16));
 const s=sweepSheet.naturalWidth/360;if(!s)return;
 const left=n%4*90+(n===6?-10:n===5?-6:0),top=Math.floor(n/4)*90;
 const width=n===6?100:n===5?86:n===4?84:90;
 const hip=[40,39,37,35,34,32,31,31,40,40,41,46,39,45,43,44][n];
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;
 if(charge){ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-72,86,-1.57,6.28*a-1.57);ctx.stroke()}
 if(!charge&&a>.23&&a<.8){
  const angle=.8-4.1*(a-.23)/.57;
  for(let i=0;i<3;i++){
   ctx.beginPath();ctx.strokeStyle=i===1?paper:power?gold:blue;ctx.lineWidth=power?5:3;
   ctx.arc(0,-92,96-i*7,angle,angle+1.12-i*.18);ctx.stroke()
  }
 }
 drawWithFlash(flash,()=>ctx.drawImage(skinSheet(sweepSheet,1),left*s,top*s,width*s,90*s,(left-n%4*90-hip)*1.72,-154,width*1.72,155));ctx.restore()
}
function carloSweepHit(f,b,m){
 const a=f.phase;
 if(a<.24||a>.77||m.hit)return;
 if(!m.swung){m.swung=true;sound('whizz')}
 const angle=.75-3.85*(a-.24)/.53,r=m.powered?94:83;
 const x=f.x+Math.cos(angle)*r*f.face,y=f.y-92+Math.sin(angle)*r;
 hitWashers(f,x,y,40,38,f.face);
 if(b.inv||Math.abs(b.x-x)>61||b.y<y-39||b.y-hurtHeight(b)>y+39)return;
 m.hit=true;impact(f,b,m,Math.sign(b.x-f.x)||f.face,y);spray(x,y,10,[paper,gold])
}
