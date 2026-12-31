'use strict';
const primas={
 id:15,name:'Alexia y Adriana',short:'Ale y Adri',alias:'Paso a dos',
 speed:209,jump:465,hp:94,power:1,reach:0,hurtH:100,hurtLow:66,scale2:104,scale3:152,
 stats:[4,6,9,5,8,6,8],
 bio:['F F F da cinco golpes en pareja.','Tras H conecta F o W. Q cambia la líder.','E cubitos. W porté. T gran paso.'],
 moves:[
  ['duoRush','Relevo',.5,2.4,'whizz'],
  ['rescue','Porté',.59,1,'jump'],
  ['duoBlocks','Cubitos',.52,3.8,'palmas'],
  ['duoSpin','Pirueta',.58,3.1,'roce'],
  ['duoFinal','Gran paso',1.42,0,'super'],
  ['taunt','Saludo',.85,2,'palmas']
 ].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))
};

// One slot, one stock. Track the supporting dancer in world space so she
// trails turns and jumps, and must catch up before her follow-up can connect.
function duoFollow(f,dt){
 const p=f.partner??={x:f.x-37*f.face,y:f.y,lead:0,apart:0};
 p.apart=Math.max(0,p.apart-dt);
 const m=f.move,near=f.ground,wide=m?.name==='duoSpin'||m?.name==='duoFinal';
 let x=f.x-(wide?25:37)*f.face,y=f.y;
 if(near&&!wide&&x<near[0])x=near[0]+3;
 if(near&&!wide&&x>near[1])x=near[1]-3;
 if(f.ledge||f.climb||f.respawnPlat){p.x=x;p.y=y;p.apart=0;return}
 const rate=p.apart>0?5:m?.name==='rescue'?32:near?22:14;
 p.x+=(x-p.x)*(1-Math.exp(-dt*rate));
 p.y+=(y-p.y)*(1-Math.exp(-dt*(near?40:rate)));
 if(Math.abs(y-p.y)<1)p.y=y;
}
function duoTogether(f){
 const p=f.partner;
 return !p||(!p.apart&&Math.hypot(p.x-f.x,p.y-f.y)<83)
}
function duoCancel(f,cpu){
 const m=f.move;
 if(!m?.linked||m.time<.14||m.time>.36||f.stun)return;
 const i=f.queue.findIndex(q=>[4,8,15,2].includes(q.n));
 if(i<0&&!cpu)return;
 if(i<0)f.queue.unshift({n:4,until:elapsed+.12});
 else if(i>0)f.queue.unshift(f.queue.splice(i,1)[0]);
 f.move=null;f.vx*=.2
}
function duoRescue(f,axis){
 const together=duoTogether(f);
 f.face=axis||f.face;
 f.move={name:'rescue',duration:.59,time:0,together};
 f.ground=null;f.jumpHold=0;f.vx=(axis||f.face)*177;f.vy=-215;
 sound('roce')
}
function duoLift(f,axis){
 const m=f.move;
 if(!m.lifted&&m.time>=.092){
  m.lifted=true;
  f.vy=m.together?-644:-535;f.vx=(axis||f.face)*254;
  spray(f.x,f.y-15,12,[paper,'#d3aaff','#ff5864']);sound('jump')
 }
}
function duoAir(f,a){
 const row=a.zone==='near'?4:airType(f,a);
 f.move={name:'aerial'+row,row,time:0,duration:[.34,.33,.41,.49,.42][row],
  damage:[11,10,13,14,7][row],launch:true,lift:[332,180,185,210,165][row],
  knockback:[.86,.8,1.04,.92,.72][row],spike:row===3,style:row===0?'rise':'normal'};
 if(row===3)f.vy=Math.min(0,f.vy);
 if(row===2)f.vx+=f.face*165;
 f.chain=0;sound(row===4?'roce':'whizz')
}
function duoCast(f,m,a){
 if(m.name==='duoRush'){
  f.vx=f.face*(m.linked?0:a<.09?114:a<.49?558:0);
  if(!m.stage&&a>.09){m.stage++;dust(f,5)}
 }else if(m.name==='duoBlocks'){
  if(m.stage<2&&a>=.26+m.stage*.28){
   const i=m.stage++;
   if(i&&!duoTogether(f))return;
   const source=i?f.partner:f;
   shots.push({name:'duoCube',owner:f,x:source.x+f.face*28,y:source.y-65,dir:f.face,
    vx:f.face*(i?532:430),vy:i?-235:-86,time:0,tone:i^f.partner.lead});
   sound('open')
  }
 }else if(m.name==='duoSpin'){
  if(!m.stage&&a>=.5){m.stage++;f.partner.lead^=1;sound('whizz')}
 }else if(m.name==='duoFinal'){
  if(m.stage<5&&a>=.12+m.stage*.17){
   m.stage++;sound(m.stage===5?'windup':'roce');
   spray(f.x+f.face*40,f.y-46,8,['#fc6682','#cc9aff',gold])
  }
 }
}
function duoCube(s,dt){
 s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=895*dt;
 if(!s.bounced&&s.vy>0){
  for(const [l,r,y] of decks)if(s.x>=l&&s.x<=r&&s.y+11>=y&&s.y+11-s.vy*dt<=y){
   s.y=y-11;s.vy=-268;s.bounced=true;sound('plastico');break
  }
 }
 for(const b of players){
  if(!enemies(s.owner,b)||b.inv||!duoTouch(b,s.x,s.y,13))continue;
  impact(s.owner,b,{name:'duoCube',damage:5,stun:.24,knockback:.53,lift:105},s.dir,s.y);
  spray(s.x,s.y,7,[paper,s.tone?'#bd96ff':'#fe637c']);return false
 }
 return s.time<1.38&&s.y<650
}
function drawDuoCube(s){
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.dir*s.time*6);
 const c=s.tone?'#b894ff':'#ff5169';
 rect(ctx,-13,-13,26,26,ink);rect(ctx,-11,-11,22,22,c);
 rect(ctx,-11,-11,22,4,'#ffffffaa');rect(ctx,7,-7,4,18,'#341d5077');
 rect(ctx,-5,-4,8,8,ink);rect(ctx,-4,-3,6,6,paper);ctx.restore()
}
function duoTouch(b,x,y,r){
 return Math.hypot(Math.max(0,Math.abs(b.x-x)-bodyWidth(b)),Math.max(0,y-b.y,b.y-hurtHeight(b)-y))<=r
}
// Offsets used both by the sprites and the partner's hitbox.
function duoReach(a){return 66*saturate((a-.26)/.26)*saturate((1-a)/.24)}
function duoStrike(f,b,m){
 if(m.hit||b.inv)return;
 const a=f.phase,d=f.face,n=m.name;
 function hit(x,y,r,move,dir=d,final=true){
  if(mode==='training')lab.areas.push({x,y,w:r,h:r});
  hitWashers(f,x,y,r,r,dir,m);
  if(!duoTouch(b,x,y,r))return false;
  const before=b.damage;
  if(final)m.hit=true;
  impact(f,b,move,dir,y);
  return b.damage>before
 }
 const front=(x,h,r,move,final=true)=>hit(f.x+x*d,f.y-h,r,move,d,final);
 if(m.row!=null){
  if(a<.21||a>.69)return;
  const [x,h,r]=[[18,112,31],[51,61,24],[-53,59,27],[4,-4,30],[0,54,57]][m.row];
  hit(f.x+x*d,f.y-h,r,m,m.row===2?-d:m.row===4?Math.sign(b.x-f.x)||d:d);return
 }
 if(n==='rescue'){
  if(a>.16&&a<.68)front(15,96,39,{name:n,damage:9,launch:true,lift:292,style:'rise',knockback:.8});
  return
 }
 if(n==='duoRush'){
  if(a>.14&&a<.52&&front(38,51,27,{name:n,damage:6,stun:.34,lift:98,knockback:.32})){
   m.linked=true;f.vx=0
  }
  return
 }
 if(n==='duoSpin'||n==='duoFinal'){
  const ult=n==='duoFinal',count=ult?5:2,idx=Math.floor((a-.12)/(ult?.17:.4));
  if(idx<0||idx>=count||m.lastTick===idx)return;
  const end=idx===count-1,x=f.x+(ult?45:0)*d,y=f.y-(end?69:47);
  const move={name:ult?'ult':n,damage:end?(ult?16:8):ult?4:3,stun:ult?.32:.31,
    lift:end?(ult?285:324):68,knockback:end?(ult?1.19:.76):.12,launch:end,style:ult?'normal':'rise'};
  if(duoTouch(b,x,y,ult?90:66)){
   m.lastTick=idx;
   hit(x,y,ult?90:66,move,end?Math.sign(b.x-f.x)||d:Math.sign(x-b.x)||d,end)
  }
  return
 }
 if(n==='jab'||n==='cross'&&m.style!=='dash'){
  const paired=duoTogether(f);
  if(a>=.2&&a<.49&&!m.first&&duoTouch(b,f.x+42*d,f.y-61,23)){
   m.first=true;
   front(42,61,23,{name:n,damage:paired?3:5,stun:.21,knockback:.27},!paired)
  }
  if(a>=.52&&a<.79&&paired){
   const p=f.partner;
   hit(p.x+d*(duoReach(a)+41),p.y-61,23,{name:n,damage:n==='jab'?2:3,stun:.23,knockback:.47})
  }
  return
 }
 if(a<.23||a>.66)return;
 if(n==='hook'||n==='rise')front(31,91,36,m);
 else if(n==='lowKick')front(48,34,25,m);
 else if(m.style==='dash')front(46,58,27,m)
}

// Atlas cells in source pixels: left, top, right, bottom, foot pivot.
const duoSheets=['personajes/primas.png','personajes/primasextra.png'].map(src=>{
 const img=new Image();img.src=src;return img
});
const duoCells=[
 [[48,12,245,308,148],[344,16,583,307,463],[680,0,889,271,797],[1003,49,1199,306,1101],
 [40,329,292,627,145],[362,315,575,623,475],[621,322,944,622,785],[1002,313,1178,622,1093],
 [49,23,252,311,148],[332,25,609,305,466],[648,30,875,313,791],[998,1,1183,309,1101],
 [22,348,299,612,150],[345,330,595,616,447],[624,320,948,552,787],[957,325,1230,620,1096]],
 [[52,639,249,940,147],[340,645,587,937,465],[680,625,890,902,792],[1003,673,1199,937,1099],
 [41,955,296,1250,144],[357,940,574,1251,473],[620,951,950,1251,785],[1004,939,1181,1250,1093],
 [48,649,249,943,147],[332,655,612,933,466],[649,655,876,940,791],[995,625,1182,939,1102],
 [25,982,299,1245,151],[346,956,599,1245,446],[623,949,952,1183,786],[952,954,1232,1248,1097]]
];
function duoHead(i,x,y,size,skin){
 const img=duoSheets[0];if(!img.naturalWidth)return;
 const old=_drawSkin;_drawSkin=skin;
 ctx.save();ctx.translate(x,y);ctx.scale(i?-1:1,1);
 ctx.drawImage(skinSheet(img,15),63,i?639:13,162,165,-size*.5,0,size,size);
 ctx.restore();_drawSkin=old
}
function duoPortrait(x,y,w,h,skin){
 const size=Math.min(w*.61,h*.8);
 duoHead(1,x+w*.7,y+h*.09,size,skin);
 duoHead(0,x+w*.29,y+h*.16,size,skin)
}
function duoSprite(x,y,scale,dir,pose,a,t,flash,f){
 const h=scale===2?104:scale===3?148:scale===1?52:scale;
 const p=f?.partner,lead=p?.lead||0,m=f?.move;
 const live=!!f&&scale===2&&!f.climb&&!f.ledge;
 const paired=!live||duoTogether(f);
 const images=duoSheets.map(img=>skinSheet(img,15));
 if(!images[0]?.naturalWidth||!images[1]?.naturalWidth)return;
 ctx.save();ctx.translate(x,y);ctx.scale(dir*h/104,h/104);
 ctx.imageSmoothingEnabled=true;
 function dancer(second){
  const i=lead^second,beat=t*5+i*1.6,colour=i?'#d2afff':'#ff7081';
  let dx=live?(second?(p?(p.x-f.x)*dir:-37):0):second?-22:22;
  let dy=live&&second&&p?p.y-f.y:0;
  let frame=0,angle=0,flip=1,stretch=1;
  const idle=()=>{stretch=1+Math.sin(beat)*.017;angle=.019*Math.cos(beat)};
  const turn=(phase,radius)=>{
   const swapped=pose==='duoSpin'&&m?.stage;
   const u=phase*Math.PI*2+(second^swapped)*Math.PI;
   const side=Math.cos(u);
   dx=side*radius;dy-=Math.sin(u)*12+12;
   frame=Math.abs(side)>.64?6:7;flip=side<0?-1:1
  };
  if(second&&!paired&&pose!=='hurt'){frame=dy>6?2:8}
  else switch(pose){
   case 'run':case 'walk':{
    const u=(a+second*.09)%1;
    frame=[1,8,9,8][Math.floor(u*4)];dy-=Math.abs(Math.cos(u*Math.PI*2))*4;break
   }
   case 'jump':case 'doubleJump':frame=second?14:2;angle=second?-.08:.05;break;
   case 'fall':frame=second?2:14;angle=.1;break;
   case 'hurt':frame=10;break;
   case 'land':case 'brake':case 'duck':case 'guard':frame=3;stretch=.88;break;
   case 'evade':frame=3;angle=.22;break;
   case 'hang':frame=11;dx=second?-32:-10;dy=second?72:0;break;
   case 'grab':frame=a<.64?13:4;if(second)dx+=a*23;break;
   case 'jab':case 'cross':
    if(second){dx+=duoReach(a);frame=a<.25?0:a<.5?8:a<.83?4:0}
    else{frame=a<.12?0:a<.5?4:a<.8?3:0;dx+=Math.sin(a*Math.PI*2)*6}
    break;
   case 'hook':case 'rise':
    frame=a<.18?3:a<.72?5:0;dx+=second?39*Math.sin(a*Math.PI):5;dy-=Math.sin(a*Math.PI)*14;break;
   case 'dashHit':case 'duoRush':
    frame=a<.13?8:a<.62?(second?14:4):3;
    if(second)dx+=Math.sin(a*Math.PI)*52;
    dy-=Math.sin(Math.PI*a)*(second?26:5);break;
   case 'lowKick':case 'sweep':frame=a<.18||a>.75?3:12;break;
   case 'charge':
    frame=second?7:3;dx+=Math.sin(t*35)*a*1.7;stretch=1-a*.13;
    dy-=second?Math.sin(t*12)*3:0;break;
   case 'powerHit':{
    const u=(m.time-m.start)/m.active;
    frame=u<0?3:u<1?[4,5,12][m.k]:u<1.6?8:0;
    const thrust=saturate(1.3-Math.abs(u-.45)*1.45);
    dx+=thrust*(second?48:25);dy-=m.k===1?thrust*(second?50:34):0;
    break
   }
   case 'aerial0':frame=a>.7?2:5;dy-=16;break;
   case 'aerial1':frame=a<.14||a>.75?2:4;dx+=second?23:9;break;
   case 'aerial2':frame=6;dx-=second?4:12;break;
   case 'aerial3':frame=a<.2?3:7;dy+=second?-12:8;break;
   case 'aerial4':turn(a*2,35);break;
   case 'duoSpin':turn(a*1.5,35);break;
   case 'rescue':
    frame=a<.16?(second?3:8):second?5:2;
    dx=second?-14:5;dy=second?Math.sin(a*Math.PI)*47:-Math.sin(a*Math.PI)*16;break;
   case 'duoBlocks':frame=a<.14||a>.74?0:13;dy-=second?Math.sin(a*Math.PI)*15:0;break;
   case 'duoFinal':
    if(a<.79){turn(a*2.52,57);dx+=42;dy-=Math.abs(Math.sin(a*Math.PI*5))*21}
    else{frame=a<.92?15:7;dx=second?15:53;dy-=second?0:26}
    break;
   case 'taunt':frame=a<.3?7:6;flip=second?1:-1;angle=flip*.31*Math.sin(a*Math.PI);break;
   default:idle()
  }
  const [l,top,r,b,pivot]=duoCells[i][frame],k=(i?104:102)/292;
  ctx.save();ctx.translate(dx,dy);ctx.rotate(angle);ctx.scale(flip*k,k*stretch);
  drawWithFlash(flash,()=>ctx.drawImage(images[frame>>3],l,top,r-l,b-top,l-pivot,top-b,r-l,b-top),.6);
  ctx.restore();
  if(pose==='charge'||pose==='duoSpin'||pose==='duoFinal'||pose==='rescue'||pose==='aerial4'){
   ctx.save();ctx.translate(dx,dy-40);ctx.scale(1,.32);
   ctx.beginPath();ctx.arc(0,0,34+3*Math.sin(t*12),t*13+i*3,t*13+i*3+3.8);
   ctx.strokeStyle=colour;ctx.lineWidth=5;ctx.stroke();ctx.restore()
  }
 }
 const front=pose==='cross'||pose==='jab'?a>.45&&a<.86:pose==='duoSpin'||pose==='aerial4'?(Math.sin(a*(pose==='duoSpin'?3:4)*Math.PI)>0)!==!!m?.stage:false;
 dancer(front?0:1);dancer(front?1:0);
 ctx.restore()
}
