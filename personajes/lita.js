'use strict';
const lita={id:6,name:'Lita',alias:'La Matriarca',speed:154,jump:435,hp:117,power:1,reach:12,scale2:137,scale3:188,
 stats:[9,9,4,8,5,8,7],bio:['Especial abajo levanta el ropero.','Tres tortitas curan y dan bendición.','Chola baja levanta para combos.'],
 moves:[
 {name:'clog',title:'Chola',duration:.46,cool:2.2,sfx:'whizz'},
 {name:'rescue',title:'Ascenso',duration:.54,cool:1,sfx:'bell'},
 {name:'cake',title:'Tortita',duration:.44,cool:2.0,sfx:'open'},
 {name:'lift',title:'Ropero',duration:.33,cool:5,sfx:'wood'},
 {name:'bells',title:'Repique',duration:1.28,cool:0,sfx:'bell'},
 {name:'taunt',title:'Amén',duration:.76,cool:2,sfx:'heal'}]};
const litaImages=['personajes/lita.png','personajes/litaextras.png','personajes/litaaire.png','personajes/litagolpes.png','personajes/litagestos.png'].map(src=>{let i=new Image();i.src=src;return i});
const litaCells=[
 // left, top, width, bottom, pivot
 [60,14,207,306,153],[372,64,191,306,459],[668,15,212,306,772],[968,22,233,306,1095],
 [69,326,200,613,151],[397,326,155,613,463],[680,326,214,613,771],[1020,326,153,613,1089],
 [15,632,280,905,145],[374,632,202,915,456],[644,632,275,905,769],[1000,632,190,915,1081],
 [70,934,188,1183,163],[397,940,146,1248,471],[681,933,184,1221,771],[972,935,206,1243,1050],
 [64,39,194,305,155],[349,4,224,305,450],[642,28,286,305,756],[960,68,277,305,1080],
 [63,367,209,601,154],[365,317,188,601,459],[664,316,230,601,764],[940,330,294,601,1064],
 [14,638,305,926,129],[402,628,143,926,464],[677,605,190,906,765],[934,628,290,861,1041],
 [35,939,251,1245,160],[347,994,242,1203,468],[657,957,251,1230,785],[966,1007,273,1194,1102]
];
function litaCell(n,x,y,k){
 const raw=litaImages[+(n>=16)];if(!raw.naturalWidth)return;
 const img=n<28?skinSheet(raw,6):raw;
 const [sx,sy,w,end,pivot]=litaCells[n],h=end-sy;
 ctx.drawImage(img,sx,sy,w,h,x+(sx-pivot)*k,y-h*k,w*k,h*k)
}
// Recortes en coordenadas normalizadas a 440. Cada fila comparte base y pivotes de cadera.
const litaFrames=[
 [
  [0,110,[0,110,220,330,440],[58,165,280,385]],
  [110,215,[0,110,220,330,440],[49,155,251,380]],
  [215,329,[0,110,220,330,440],[60,180,288,385]],
  [329,436,[0,110,220,330,440],[53,158,267,380]]
 ],[
  [0,109,[0,110,220,325,440],[48,155,265,377]],
  [109,223,[0,110,210,342,440],[55,151,257,378]],
  [223,313,[0,110,215,335,440],[52,158,264,381]],
  [313,440,[0,110,220,330,440],[51,159,270,376]]
 ],[
  [0,106,[0,110,220,330,440],[53,161,271,380]],
  [106,220,[0,110,220,330,440],[56,165,273,385]],
  [220,330,[0,110,220,330,440],[56,165,275,382]],
  [330,440,[0,110,220,330,440],[52,162,271,381]]
 ]
];
function litaFrame(sheet,index,h,dy=0){
 const raw=litaImages[sheet+2];if(!raw.naturalWidth)return;
 const img=skinSheet(raw,6);
 const [top,end,edges,pivots]=litaFrames[sheet][index>>2],i=index%4;
 const left=edges[i],w=edges[i+1]-left,r=raw.naturalWidth/440,k=h/(sheet===1?94:100);
 ctx.drawImage(img,left*r,top*r,w*r,(end-top)*r,(left-pivots[i])*k,dy-(end-top)*k,w*k,(end-top)*k)
}
function litaEffort(f){return Math.sin(elapsed*(12+8*f.load))*(.6+1.6*f.load)+f.load*4}
function litaSprite(x,y,scale,dir,pose,a,t,flash,f){
 const h=scale===2?137:scale===3?188:scale===1?57:scale;
 const step=Math.floor(a*4)%4,frame=a<.22?0:a<.49?1:a<.71?2:3;
 let n=({duck:1,guard:2,hurt:3,jump:12,evade:1,
  grab:a<.56?2:23,air:27,lowKick:19,rise:26,walk:4+step,run:8+step,
  cake:a<.21?2:a<.72?24:0,lift:a<.4?1:20,toss:23})[pose]??0;
 if(['hook','clog'].includes(pose))n=a<.15?16:a<.25?17:a<.75?18:0;
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;
 if(pose==='aerial2'&&frame===1){
  ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.beginPath();
  ctx.arc(-23,-77,74,Math.PI*.98,Math.PI*1.41);ctx.stroke()
 }
 if(pose==='rescue')litaCell(30,0,-164,.18);
 if(pose==='bells'){
  ctx.save();
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6+a*3;
   ctx.globalAlpha=.72*Math.sin(Math.PI*a);
   line(ctx,Math.cos(angle)*64,-76+Math.sin(angle)*64,Math.cos(angle)*128,-76+Math.sin(angle)*128,gold,5)
  }
  ctx.restore()
 }
 if(pose==='rescue'||pose==='bells'||pose==='prayer'){
  ctx.shadowColor=gold;ctx.shadowBlur=14;
  ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,-153,29,7,0,0,Math.PI*2);ctx.stroke()
 }
 drawWithFlash(flash,()=>{
  if(f?.carrying){
   const walk=!f.ground?1:Math.abs(f.stride||0)>.1?Math.floor(f.walk*4)%4:0;
   ctx.save();ctx.translate(0,litaEffort(f));ctx.scale(1,1-f.load*.03);litaFrame(2,walk,h);ctx.restore()
  }else if(pose.startsWith('aerial'))litaFrame(0,4*Number(pose.at(-1))+frame,h,-9);
  else if(pose==='jab'||pose==='cross'){
   if(a<.2||a>.73)litaCell(a<.2?2:0,0,0,h/280);
   else litaFrame(1,pose==='jab'?0:1,h)
  }else if(pose==='powerHit'||pose==='charge'){
   const style=pose==='charge'?f.chargeDir:f.move.style;
   const row=style==='rise'||style==='up'?12:style==='low'||style==='down'?8:4;
   litaFrame(1,row+(pose==='charge'?0:a<.21?1:a<.69?2:3),h)
  }else if(pose==='dashHit')litaFrame(1,a<.23||a>.76?2:3,h);
  else if(pose==='rescue')litaFrame(2,4+frame,h);
  else if(pose==='prayer')litaFrame(2,a<.75?4:6,h);
  else if(pose==='bells')litaFrame(2,a<.12?4:a>.9?7:6,h);
  else if(pose==='taunt')litaFrame(2,8+step,h);
  else if(pose==='win'||pose==='lose')litaFrame(2,(pose==='win'?12:14)+Number(Math.sin(t*5)>0),h);
  else litaCell(n,0,0,h/280)
 });
 ctx.restore()
}
let wardrobes=[];
function throwCabinet(f,drop=false){
 const q=f.load||0;
 // Release at chest level. A forced drop still starts above her head.
 wardrobes.push({owner:f.i,x:f.x+(drop?0:f.face*22),y:f.y-(drop?134:96),origin:f.y,vx:drop?0:f.face*(175+q*340),vy:drop?0:-95-q*92,hp:2,q,dir:f.face});
 f.carrying=false;f.load=0;f.cd[3]=lita.moves[3].cool;
 if(!drop){f.move={name:'toss',time:0,duration:.36,hit:true};sound('whizz')}
}
function litaMotion(f,b,m,a){
 if(m.name==='bells'){
  if(m.stage<6&&a>.09+m.stage*.15){
   const finale=m.stage===5,x=b.x+[0,-85,85,-50,50,0][m.stage++];
   shots.push({name:'bell',owner:f,x,y:b.y-340,dir:f.face,finale,vy:finale?720:545,time:0});sound('campana')
  }
  return
 }
 if(m.stage||a<({lift:.78,cake:.34,prayer:.72,clog:.25}[m.name]??2))return;
 m.stage++;
 if(m.name==='lift'){f.carrying=true;f.load=0;notice(f,'GOLPE PARA LANZAR',1)}
 if(m.name==='clog')f.vx=f.face*405;
 if(m.name==='prayer'){f.damage=Math.max(0,f.damage-12);spray(f.x,f.y-78,20,[paper,gold]);sound('heal')}
 if(m.name==='cake')shots.push({name:'cake',owner:f,x:f.x+55*f.face,y:f.y-94,dir:f.face,vy:-74,time:0})
}
function litaShot(s,b,dt){
 if(s.name==='flyingClog'){
  const old=s.y;
  s.x+=s.dir*465*dt;
  if(s.time>.23)s.vy+=960*dt;
  s.y+=s.vy*dt;
  // El mismo ataque no puede conectar dos veces.
  if(!s.spent&&Math.abs(b.x-s.x)<39&&s.y>=b.y-hurtHeight(b)-11&&s.y<=b.y+11){
   impact(s.owner,b,{name:s.name,damage:9,launch:true,lift:160,knockback:.8},s.dir,s.y);
   spray(s.x,s.y,9,[paper,'#c4ea63']);return false
  }
  if(decks.some(([l,r,y])=>s.x>=l&&s.x<=r&&old<y&&s.y>=y)){
   spray(s.x,s.y,5,[paper,'#c4ea63']);sound('drop');return false
  }
  return s.y<780&&s.time<3
 }
 const bell=s.name==='bell',prev=s.y;
 s.vy+=(bell?420:445)*dt;s.y+=s.vy*dt;
 if(!bell)s.x+=s.dir*330*dt;
 if(Math.abs(b.x-s.x)<(s.finale?84:bell?52:39)&&s.y>=b.y-hurtHeight(b)-14&&s.y<=b.y+17){
  impact(s.owner,b,{name:bell?'ult':'cake',damage:s.finale?25:bell?12:8,launch:bell,lift:s.finale?400:bell?270:70,knockback:s.finale?1.22:1},Math.sign(b.x-s.x)||s.dir,s.y);
  if(s.finale)finalChime(s);else spray(s.x,s.y,12,[paper,gold]);return false
 }
 for(const [l,r,y] of decks)if(s.x>=l&&s.x<=r&&prev<y&&s.y>=y){
  if(s.finale){finalChime(s);return false}
  if(bell||s.bounced){spray(s.x,y,9,[gold,paper]);return false}
  s.bounced=true;s.vy=-310;s.y=y-1;sound('drop')
 }
 return s.y<780&&s.time<3
}
function finalChime(s){
 shake=6;sound('campana');sound('slam');
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16;
  sparks.push({x:s.x,y:s.y,vx:Math.cos(a)*390,vy:Math.sin(a)*390,life:.38,col:i%2?paper:gold})
 }
}
function breakWood(w){
 w.hp=0;shake=5;sound('wood');sound('slam');
 for(let i=0;i<4;i++)spray(w.x,w.y-i*28,6,['#713623','#d19560',gold]);
 for(let i=0;i<13;i++)sparks.push({x:w.x+(i%3-1)*32,y:w.y-20-i*7,vx:(Math.random()-.5)*410,vy:-140-Math.random()*245,life:.57+Math.random()*.23,col:i%2?'#773820':'#ac5b32',wood:12+Math.random()*22});

}
function woodContact(source,x,y,rx,ry){
 if(source.woodHit)return false;
 for(const w of wardrobes){
  if(!w.rest||!w.hp||Math.abs(w.x-x)>rx+50||y+ry<w.y-125||y-ry>w.y)continue;
  source.woodHit=true;
  if(--w.hp===0)breakWood(w);
  else{sound('wood');spray(x,y,9,['#c87944',paper])}
  return true
 }
 return false
}
function advanceWood(dt,previous){
 for(const w of wardrobes){
  if(!w.hp)continue;
  if(!w.rest){
   const old=w.y;w.vy+=1070*dt;w.y+=w.vy*dt;w.x+=w.vx*dt;
   const f=players[w.owner],b=nearestEnemy(f,w);
   if(b&&!w.hit&&Math.abs(b.x-w.x)<71&&w.y>=b.y-hurtHeight(b)&&w.y-125<=b.y){
    w.hit=true;impact(f,b,{name:'wardrobe',damage:Math.round(25+w.q*22),launch:true,lift:325,knockback:1.15+w.q*.25},w.dir,w.y-42);
    sound('wood')
   }
   for(const [l,r,y] of [...plates.filter(p=>p.deck).map(p=>p.deck),...decks].sort((a,b)=>a[2]-b[2])){
    if(y<w.origin||w.x<l||w.x>r||old>y||w.y<y)continue;
    w.y=y;
    if(y-w.origin>104){breakWood(w);break}
    w.rest=true;w.vx=w.vy=0;shake=4;sound('slam');break
   }
  }
  if(!w.rest||!w.hp)continue;
  for(const f of players){
   if(f.ledge||f.climb||f.y<=w.y-125||f.y-hurtHeight(f)>=w.y||Math.abs(f.x-w.x)>=71)continue;
   const side=Math.sign(previous[f.i]-w.x)||-w.dir;
   f.x=w.x+side*71;
   if(f.vx*side<0)f.vx=0
  }
 }
 wardrobes=wardrobes.filter(w=>w.hp&&w.y<780)
}
function drawWood(){
 for(const w of wardrobes){
  ctx.save();ctx.translate(w.x,w.y);ctx.imageSmoothingEnabled=true;
  if(!w.rest)ctx.rotate(w.dir*Math.min(.28,Math.max(-.22,w.vy*.00044)));
  litaCell(28,0,0,.42);
  if(w.hp===1){
   for(const [x,y,u,v] of [[-25,-113,8,-83],[8,-83,-7,-60],[-7,-60,24,-20]])line(ctx,x,y,u,v,ink,5)
  }
  ctx.restore()
 }
 for(const f of players)if(f.carrying){
  ctx.save();ctx.translate(f.x+10*f.face,f.y-131+litaEffort(f)+4*f.load);ctx.rotate(.028*Math.sin(elapsed*15));ctx.imageSmoothingEnabled=true;
  litaCell(28,0,6,.42);ctx.restore();
  rect(ctx,f.x-50,f.y-276,100,10,ink);rect(ctx,f.x-48,f.y-274,96*f.load,6,f.load>=1?orange:gold)
 }
}
