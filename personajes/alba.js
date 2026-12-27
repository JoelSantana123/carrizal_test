'use strict';
const alba={id:10,name:'Alba Castañeda',short:'Alba',alias:'Telde 28',speed:235,jump:474,hp:92,power:1,reach:0,hurtH:114,hurtLow:66,
 stats:[4,6,10,5,9,6,7],bio:['Telde / 1,54 m','Deslizar -> ↑+golpe -> Mate (↑ Esp).','Dobles patadas aéreas y pases rápidos.'],
 moves:[['slide','Deslizar',.48,1.9,'suela'],['dunk','Mate',.82,1,'jump'],['pass','Pase',.38,1.8,'swing'],['bouncePass','Picado',.40,1.8,'swing'],['triple','Triple',.84,0,'super'],['taunt','Burla',.77,2,'ok']].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))};

function albaRise(f){
 f.move={name:'rise',style:'rise',damage:11,launch:true,lift:365,time:0,duration:.34};
 f.vx=f.face*144;f.duck=false;f.chain=0;sound('whizz')
}
function albaCancel(f,cpu){
 const m=f.move;
 if(!f.ground||m.time<.075||m.time>.39)return;
 const i=f.queue.findIndex(q=>q.n===4&&q.a?.zone==='up');
 if(i<0&&!(cpu&&m.hit))return;
 if(i>=0)f.queue.splice(i,1);
 albaRise(f);f.vx=f.face*545;dust(f,5)
}
function albaContact(b,x,y,r){
 const v=Math.max(0,y-b.y,b.y-hurtHeight(b)-y);
 if(mode==='training')lab.areas.push({x,y,w:r,h:r});
 return Math.hypot(Math.max(0,Math.abs(b.x-x)-bodyWidth(b)),v)<=r
}
function albaSlideHit(f,b,m){
 if(m.hit||b.inv||m.time<.065||m.time>.34||!f.ground)return;
 if(albaContact(b,f.x+43*f.face,f.y-17,23)){
  m.hit=true;m.contact=m.time;m.jumpCancel=true;impact(f,b,{name:'slide',damage:6,stun:.38,knockback:.55,lift:90},f.face,f.y-18)
 }
}
function albaAirHit(f,b,m){
 const second=m.time>=.245;
 if(m.hit||b.inv||m.time<.065||m.time>.345||!second&&(m.first||m.time>.15))return;
 const k=m.row,d=k===2?-f.face:f.face;
 const x=f.x+d*[20,65,66,8][k],y=f.y-[126,65,52,1][k];
 // El primer toque deja al rival en hitstun hasta la segunda patada.
 const linked=second&&m.linked.includes(b.i)&&b.hitBy===f.i&&b.stun;
 if(!linked&&!albaContact(b,x,y,second?36:31))return;
 if(!second){
  m.first=true;
  const before=b.damage;
  impact(f,b,{name:'kick',damage:4,stun:.3,lift:80,knockback:.27},d,y);
  if(b.damage>before){
   m.linked.push(b.i);f.vy=-65;f.vx*=.25
  }
 }else{
  m.hit=true;
  impact(f,b,{name:'kickFinish',row:k,damage:9,launch:true,lift:k===0?335:177,style:k===0?'rise':'normal',spike:k===3},d,linked?b.y-55:y)
 }
}
function albaPass(f,kind='pass',angle=0){
 const d=f.face;
 shots.push({name:kind,owner:f,dir:d,x:f.x+43*d,y:f.y-87,vx:650*d,vy:kind==='bouncePass'?315:angle,time:0,strong:kind==='triple'});
 sound('swing')
}
function albaSpecial(f,m,a){
 if(m.name==='slide'){
  if(!f.ground){f.vx*=.5;f.move=null;return}
  f.vx=f.face*(m.hit?(m.time-m.contact<.08?415:0):m.time<.055?170:m.time<.31?715:715*saturate((.41-m.time)/.1));
  if(!m.stage&&m.time>.06){m.stage=1;dust(f,6)}
 }else if(m.name==='triple'){
  if(m.stage<3&&a>=.17+.28*m.stage)albaPass(f,'triple',[-62,56,0][m.stage++])
 }else if(m.name!=='taunt'&&!m.stage&&a>.3){m.stage=1;albaPass(f,m.name)}
}
// El mate rápido solo cancela una patada ascendente que haya hecho daño.
function tryAlbaDunk(f,cpu){
 const m=f.move,link=m.dunkLink,b=players[link.target];
 if(!f.rescue||f.stun||m.time-link.at>.145||!b||!enemies(f,b)||b.hitBy!==f.i||!b.stun)return;
 const i=f.queue.findIndex(q=>q.n===15||q.n===8);
 if(i<0&&!(cpu&&b.stun>.275))return;
 if(i>=0)f.queue.splice(i,1);
 f.rescue=false;f.chain=0;f.duck=false;
 startDunk(f,Math.sign(b.x-f.x),b)
}
function startDunk(f,axis,target){
 const d=axis||f.face;
 // Fijar el aro al despegar. El balón no persigue al rival durante el salto.
 const reach=target?Math.max(46,Math.min(160,d*(target.x-f.x+target.vx*.15)-8)):152;
 const height=target?268:stage===1?290:356;
 const jumpTime=target?.285:.555;
 f.face=d;f.vx=f.vy=0;f.ground=null;f.jumps=Math.min(f.jumps,1);
 f.move={name:'dunk',time:0,duration:jumpTime+(target?.19:.265),jumpTime,linked:!!target,
  x0:f.x,y0:f.y,hx:f.x+d*reach,hy:Math.max(-312,f.y-height)};
 sound('jump')
}
function advanceDunk(f){
 const m=f.move,delay=m.linked?0:.045,u=saturate((m.time-delay)/(m.jumpTime-delay));
 const ease=1-(1-u)*(1-u);
 f.x=m.x0+(m.hx-16*f.face-m.x0)*u*(1.55-.55*u);
 f.y=m.y0+(m.hy+112-m.y0)*ease-4*(m.linked?12:26)*u*(1-u);
 if(u===1&&!m.scored){
  m.scored=true;
  shots.push({owner:f,name:'dunkBall',x:m.hx+8*f.face,y:m.hy,dir:f.face,time:0,vx:0,vy:1090,strong:true});
  sound('aro');spray(m.hx,m.hy,10,[paper,orange,gold])
 }
}
function advanceBasketball(s,dt){
 const f=s.owner,down=s.name==='dunkBall',prev=s.y;
 s.vy+=dt*(down?230:s.name==='bouncePass'?680:115);
 s.x+=s.vx*dt;s.y+=s.vy*dt;
 const r=s.strong?15:11;
 hitWashers(f,s.x,s.y,r,r,s.dir,s);
 for(const b of players){
  if(!enemies(f,b)||b.inv||!albaContact(b,s.x,s.y,r))continue;
  impact(f,b,{name:s.name==='triple'?'ult':s.name,damage:down?17:s.strong?12:10,launch:true,spike:down,knockback:down?1.26:1},s.dir,s.y);
  return false
 }
 if(s.name==='bouncePass'&&!s.bounced){
  for(const [l,h,y] of decks)if(l<=s.x&&s.x<=h&&prev+r<=y&&s.y+r>=y){
   s.y=y-r;s.vy=-320;s.bounced=true;sound('bote');break
  }
 }
 return s.time<1.6&&s.y<810
}
// El atlas usa coordenadas de 1254 px. El pivote sigue el pie de apoyo o la cadera.
const albaSheets=['personajes/albatelde.png','personajes/albasaltos.png','personajes/albacarga.png'].map(src=>{const img=new Image();img.src=src;return img});
const albaFrames=[
 [59,0,162,313,143],[301,0,295,307,444],[656,0,209,311,745],[961,14,259,297,1075],
 [48,314,199,311,145],[322,312,276,314,440],[646,313,266,311,716],[943,313,302,309,1047],
 [14,628,250,280,144],[302,662,325,239,427],[677,624,190,287,748],[969,622,211,291,1074],
 [50,938,168,315,136],[331,905,277,348,450],[685,914,151,299,768],[961,941,231,311,1072],
 [55,4,190,302,147],[335,0,210,297,446],[682,1,190,255,780],[984,0,213,298,1090],
 [32,309,218,305,140],[326,308,303,307,417],[662,313,190,248,761],[948,311,296,300,1045],
 [49,629,206,299,156],[297,625,348,218,502],[686,631,194,242,787],[920,631,334,210,1119],
 [55,931,185,249,154],[335,933,222,319,449],[680,934,198,246,776],[948,930,274,324,1084],
 [58,0,184,313,150],[351,15,209,298,450],[680,6,197,304,786],[986,0,195,311,1068],
 [19,322,265,308,146],[328,358,277,272,461],[660,382,240,251,778],[987,311,198,320,1077],
 [0,637,267,275,145],[313,652,310,257,453],[638,664,301,244,765],[951,653,281,260,1094],
 [43,938,214,316,141],[362,930,204,318,464],[660,913,191,341,780],[956,946,278,289,1101]
];
const albaAtlases=[];
function albaAtlas(i){
 const img=albaSheets[i];
 if(!img||!img.complete||!img.naturalWidth)return null;
 if(!albaAtlases[i]){
  // Descartar el velo semitransparente entre poses una única vez.
  const g=layer(1254,1254);
  g.drawImage(img,0,0,1254,1254);
  try{
   const pixels=g.getImageData(0,0,1254,1254),d=pixels.data;
   let hasPixels=false;
   for(let j=3;j<d.length;j+=4){
    const v=(d[j]-118)*2.65;
    d[j]=v;
    if(v>24)hasPixels=true
   }
   if(!hasPixels)return null;
   g.putImageData(pixels,0,0)
  }catch{
   g.globalCompositeOperation='destination-in';
   for(let j=0;j<4;j++)g.drawImage(img,0,0,1254,1254)
  }
  albaAtlases[i]=g.canvas
 }
 return skinSheet(albaAtlases[i],10)
}
function albaPortrait(x,y,w,h){
 const img=albaAtlas(0);
 if(img)ctx.drawImage(img,91,0,87,78,x,y,w,h)
}
function albaSprite(x,y,scale,dir,pose,a,t,flash,f){
 const m=f?.move;
 let n=0,dx=0,dy=0,tilt=0;
 const beat=Math.sin(t*5),push=Math.sin(Math.PI*saturate((a-.08)/.76));
 switch(pose){
 case 'walk':case 'run':
  n=[2,1,11,1][Math.floor(a*4)%4];dy=-6*Math.abs(Math.sin(a*Math.PI*2));break;
 case 'jump':case 'doubleJump':n=11;break;
 case 'fall':n=16;break;
 case 'hang':n=14;break;
 case 'land':case 'brake':case 'duck':case 'guard':n=3;break;
 case 'hurt':n=15;break;
 case 'jab':case 'cross':case 'rise':case 'lowKick':case 'dashHit':
  n=a<.2||a>.73?4:pose==='jab'?5:pose==='rise'?10:pose==='lowKick'||pose==='dashHit'?9:6;
  dx=push*10;break;
 case 'charge':{
  const k=heavyIndex(f.chargeDir),q=saturate(a),pulse=Math.sin(t*17);
  n=32+4*k+Math.min(2,Math.floor(q*4));
  dx=-5*q;tilt=.025*q*pulse;
  break
 }
 case 'powerHit':{
  const k=m.k,u=(m.time-m.start)/m.active;
  const tail=saturate((m.time-m.start-m.active)/(m.duration-m.start-m.active));
  n=u<0?35+4*k:tail<.16?[6,10,41][k]:tail<.46?35+4*k:tail<.7?32+4*k:4;
  dx=u<0?-4:15*(1-tail)**2;
  tilt=u<0?-.04:0;
  break
 }
 case 'slide':case 'evade':n=a<.12||a>.84?8:9;break;
 case 'hook':case 'grab':case 'pass':case 'bouncePass':case 'triple':
  n=(pose==='triple'?a%.28/.28:a)<(pose==='triple'?.6:pose==='hook'?.23:.3)?12:7;break;
 case 'taunt':n=a% .5<.27?8:0;break;
 case 'doubleKick':{
  const k=m?.row??0,u=m?.time??0,j=u<.065?0:u<.158?1:u<.245?2:u<.355?3:2;
  n=16+k*4+j;
  if(j===1||j===3){
   dx=[0,0,4,0][k];dy=[-14,-4,-27,15][k];
   tilt=(j===1?-.06:.045)*(k===2?-1:1)
  }else dy=-12;
  break
 }
 case 'dunk':{
  const u=saturate(m.time/m.jumpTime);
  n=m.scored?14:u<.13?44:u<.4?45:u<.8?46:47;
  if(n===47){dx=-5;dy=-17}
  if(m.scored){dy=-4;tilt=.06*Math.sin((m.time-m.jumpTime)*22)}
  break
 }
 default:dy=beat*1.1;tilt=.02*beat
 }
 const img=albaAtlas(n>>4);if(!img)return;
 const [l,top,w,h,pivot]=albaFrames[n];
 const s=scale===2?1:scale===1?.43:scale===3?1.44:scale/141;
 ctx.save();ctx.translate(x,y);ctx.scale(dir*s,s);
 if(pose==='charge'){
  const q=saturate(a),pulse=Math.sin(t*17);
  rect(ctx,-32,-132,64,8,ink);rect(ctx,-30,-130,60*q,4,q===1?paper:gold);
  for(const d of [-1,1]){
   const hh=12+q*(14+pulse*5);
   line(ctx,d*40,-4,d*47,-hh,q===1?paper:gold,2)
  }
 }
 ctx.translate(dx,dy);ctx.rotate(tilt);
 ctx.imageSmoothingEnabled=true;
 const ratio=.384;
 drawWithFlash(flash,()=>ctx.drawImage(img,l,top,w,h,(l-pivot)*ratio,-h*ratio,w*ratio,h*ratio),.75);
 ctx.restore()
}
function basketball(x,y,spin,r){
 ctx.save();ctx.translate(x,y);ctx.rotate(spin);
 const g=ctx.createRadialGradient(-r*.36,-r*.4,0,0,0,r);
 g.addColorStop(0,'#ffb74c');g.addColorStop(.7,'#f96112');g.addColorStop(1,'#a73013');
 ctx.fillStyle=g;ctx.strokeStyle=ink;ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(r,0);ctx.moveTo(0,-r);ctx.lineTo(0,r);
 for(const d of [-1,1]){ctx.moveTo(d*r*.72,-r*.7);ctx.quadraticCurveTo(0,0,d*r*.72,r*.7)}
 ctx.stroke();ctx.restore()
}
function drawHoop(f){
 const m=f.move;
 ctx.save();ctx.translate(m.hx,m.hy);ctx.scale(f.face,1);
 ctx.globalAlpha*=Math.min(1,m.time*15,(m.duration-m.time)*10);
 rect(ctx,-45,-72,90,67,ink);rect(ctx,-42,-69,84,61,'#bdeaff');rect(ctx,-38,-65,76,53,'#344e74');
 ctx.strokeStyle=paper;ctx.lineWidth=3;ctx.strokeRect(-19,-38,38,27);
 rect(ctx,-12,-12,24,13,ink);
 const stretch=m.scored?Math.sin(saturate((m.time-m.jumpTime)/.16)*Math.PI)*11:0;
 for(let j=-2;j<=2;j++){
  line(ctx,j*11,0,j*7+6,30+stretch,ink,3);line(ctx,j*11,0,j*7+6,30+stretch,paper,2);
  line(ctx,j*11,0,j*7-6,30+stretch,paper,2)
 }
 for(const [color,width] of [[ink,9],[orange,5]]){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(0,0,27,5,0,0,Math.PI*2);ctx.stroke()
 }
 ctx.restore()
}
