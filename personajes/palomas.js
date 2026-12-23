'use strict';
const palomas={id:11,name:'Bandada',short:'Palomas',alias:'Laurisilva',speed:205,jump:465,hp:85,power:1,reach:5,hurtH:81,hurtLow:47,
 stats:[3,5,8,4,9,7,6],bio:['Dos rabiches y dos turqués.','Pizcos deja 6 migas y Caca mancha.','↑ Planeo: S pica, atrás remonta.'],
 moves:[['crumbs','Pizcos',.46,4.0,'crujido'],['rescue','Planeo',1.14,1,'alas'],['guano','Caca',.50,6.2,'poop'],['skim','Rasante',.44,2.6,'swing'],['gale','Relevo',1.48,0,'super'],['taunt','Burla',.77,2,'ok']].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))};
// La posición es la de las patas. La líder ocupa el origen.
const groundBirds=[[-65,0,.52],[39,0,.47],[-33,0,.55],[0,0,1]];
const formation=[[-36,-52,.56],[30,-79,.5],[-45,-1,.54],[0,0,1]];
function flockCast(f,m,a){
 if(m.name==='gale'){
  if(!m.relay){
   const deck=f.ground,edge=deck?deck[f.face>0?1:0]:f.x+f.face*300;
   m.relay={start:f.x,span:Math.max(0,Math.min(300,(edge-f.x)*f.face-9)),hits:[]}
  }
  if(m.stage<4&&m.time>=relayStart(m.stage)){sound(m.stage===3?'alas':'whizz');m.stage++}
  f.vy=0;f.vx=0;
  f.x=m.relay.start+f.face*m.relay.span*relayProgress(m,3);
  return
 }
 if(m.name==='skim')f.vx=a>.16&&a<.6?f.face*475:0;
 if(m.name!=='crumbs'&&m.name!=='guano')return;
 const bread=m.name==='crumbs',count=bread?6:4;
 while(m.stage<count&&a>=(bread?.22+m.stage*.052:.26+m.stage*.065)){
  const s=m.stage++,i=s%4,[x,y,k]=(f.ground?groundBirds:formation)[i],dir=f.face;
  shots.push({name:m.name,owner:f,dir,time:0,x:f.x+dir*(x+(bread?39:45)*k),y:f.y+y-(bread?57:29)*k,
   vx:dir*(bread?[205,270,340,415,485,540][s]:470+i*23),vy:bread?-155-(s%3)*34:-64-i*16})
 }
}
function flockShot(s,dt){
 const f=s.owner,bread=s.name==='crumbs';
 if(!s.rest){
  const old=s.y;
  s.vy+=(bread?880:575)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  let floor=Infinity;
  for(const [l,r,y] of [...decks,...plates.filter(p=>p.deck).map(p=>p.deck)])
   if(s.x>=l&&s.x<=r&&old<=y&&s.y>=y)floor=Math.min(floor,y);
  if(isFinite(floor)){
   if(!bread)return false;
   s.rest=s.time;s.y=floor;sound('crujido')
  }
 }
 if(!bread||s.rest)for(const b of players){
  if(!enemies(f,b)||b.inv||Math.abs(b.x-s.x)>bodyWidth(b)+6)continue;
  if(bread){
   if(!b.ground||Math.abs(b.y-s.y)>5||b.guard)continue;
   // No interrumpir una acción ni modificar el lanzamiento en curso.
   b.damage+=b.blessing?2:b.stain?5:4;
   spray(s.x,s.y-4,6,[gold,paper]);sound('crujido')
  }else{
   if(s.y<b.y-hurtHeight(b)-7||s.y>b.y+7)continue;
   if(b.guard){sound('block');return false}
   if(!b.stain)sound('poop');
   b.stain=5;spray(s.x,s.y,6,[paper,'#a4aa53'])
  }
  return false
 }
 return s.rest?s.time-s.rest<7.5:s.time<2&&s.y<600
}
function flockAir(f,row){
 f.move={name:'aerial'+row,row,time:0,duration:[.36,.32,.37,1.15,.36][row]};
 f.chain=0;
 if(row===3){f.vy=-60;f.vx*=.25}
 sound('whizz')
}
function flockFlight(f,m){
 if(m.row===2&&!m.push&&m.time>=.092){m.push=true;f.vx=f.face*328;f.vy=Math.min(f.vy,0)}
 if(m.row===3&&m.time>=.108){f.vy=855;f.vx*=.86}
}
// Centro, radio, daño, inicio y fin de actividad en segundos.
const flockHits={
 aerial0:[7,109,40,11,.07,.23],aerial1:[65,54,31,10,.065,.19],
 aerial2:[-69,50,42,14,.092,.225],aerial3:[0,0,40,16,.108,1.15],aerial4:[0,46,74,9,.09,.26],
 fan:[18,99,59,12,.12,.3],skim:[40,23,37,11,.1,.33]
};
function flockContact(f,b,m){
 if(m.name==='gale')return relayContact(f,b,m);
 const spec=flockHits[m.name];
 if(!spec||b.inv||m.hit)return;
 const [dx,h,r,damage,start,end]=spec,x=f.x+dx*f.face,y=f.y-h;
 if(m.time<start||m.time>end)return;
 if(mode==='training')lab.areas.push({x,y,w:r,h:r});
 if(Math.hypot(Math.max(0,Math.abs(b.x-x)-bodyWidth(b)),Math.max(0,y-b.y,b.y-hurtHeight(b)-y))>r)return;
 m.hit=true;
 const up=m.row===0||m.name==='fan',dir=m.row===2?-f.face:Math.sign(b.x-f.x)||f.face;
 impact(f,b,{...m,damage,launch:true,lift:up?355:185,style:up?'rise':'normal',spike:m.row===3},dir,y)
}
function guanoBlob(x,y,k){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 for(const [u,v,r] of [[0,0,9],[7,2,5],[-6,4,6],[1,8,4]]){
  oval(ctx,u,v,r+1,r+1,'#35352d')
 }
 oval(ctx,0,1,11,7,paper);oval(ctx,1,6,3,7,paper);
 oval(ctx,-1,-1,7,5,'#757738');oval(ctx,-3,-3,3,2,'#ced57d');
 ctx.restore()
}
function drawStain(f){
 const y=f.y-hurtHeight(f)*.72;
 guanoBlob(f.x+6*f.face,y,1.35);
 rect(ctx,f.x-17,y+19,34,5,ink);rect(ctx,f.x-16,y+20,32*f.stain/5,3,'#daff53')
}
function drawFlockShot(s){
 if(s.name==='guano')return guanoBlob(s.x,s.y,.75);
 ctx.save();ctx.translate(s.x,s.y-5);
 if(!s.rest)ctx.rotate(s.dir*s.time*10);
 else if(s.time-s.rest>6.2)ctx.globalAlpha=.6+.35*Math.sin(22*s.time);
 oval(ctx,0,0,9,6,'#442233');oval(ctx,0,0,7,5,'#d57c29');
 oval(ctx,-1,-1,6,3,'#fff2b6');rect(ctx,0,-2,2,2,'#d49750');ctx.restore()
}

const pigeonSheet=new Image();
pigeonSheet.src='personajes/palomas.png';
// Recorte y pivote de las patas o del centro del cuerpo durante el vuelo.
const pigeonFrames=[
 [24,22,248,255,177,273],[331,23,260,254,495,273],[620,111,318,166,785,271],[946,124,290,149,1092,260],
 [26,311,267,293,179,514],[318,380,311,193,478,481],[636,393,300,219,789,467],[961,323,279,235,1110,459]
];
function flockPortrait(x,y,w,h){
 if(!pigeonSheet.naturalWidth)return;
 ctx.save();ctx.imageSmoothingEnabled=true;
 ctx.drawImage(pigeonSheet,125,_drawSkin?648:21,145,135,x,y,w,h);ctx.restore()
}

// El morro se orienta progresivamente. Ganar altura consume velocidad.
function steerFlock(f,m,axis,down,dt){
 const stick=axis*f.face;
 const target=m.time<.19?-1.07:down?.96:stick<0?-.79:stick>0?.16:-.06;
 m.pitch+=(target-m.pitch)*(1-Math.exp(-8*dt));
 m.speed=Math.max(138,Math.min(650,m.speed+dt*(385*Math.sin(m.pitch)-138)));
 const stall=saturate((290-m.speed)/145);
 f.vx=f.face*m.speed*Math.cos(m.pitch)*(.24+.76*saturate((m.duration-m.time)/.24));
 f.vy=m.speed*Math.sin(m.pitch)+stall*325+46*m.time;
 if(m.time>.32&&f.queue.some(q=>[4,5,14].includes(q.n))){
  f.move=null;f.vx*=.43;f.vy*=.55
 }
}
const relayStart=i=>.34+i*.19;
const relayProgress=(m,i)=>saturate((m.time-relayStart(i))/.36);
// La animación y el golpe leen la misma posición en el relevo.
function relayPoint(m,i){
 const q=relayProgress(m,i),lead=i===3;
 const x=(lead?m.relay.span:m.relay.span+58)*q;
 const y=[-185,-139,-94,-44][i];
 return [x,y+(-48-y)*Math.sin(q*Math.PI/2),q]
}
function relayContact(f,b,m){
 if(!m.relay||b.inv)return;
 const r=m.relay;
 for(let i=0;i<4;i++){
  const [offset,h,q]=relayPoint(m,i),last=i===3;
  if(q<=0||q>=1||r.hits[b.i]&(1<<i))continue;
  const x=r.start+f.face*(offset+(last?33:15)),y=f.y+h,rad=last?38:24;
  if(mode==='training')lab.areas.push({x,y,w:rad,h:rad});
  if(Math.hypot(Math.max(0,Math.abs(b.x-x)-bodyWidth(b)),Math.max(0,y-b.y,b.y-hurtHeight(b)-y))>rad)continue;
  r.hits[b.i]=(r.hits[b.i]||0)|(1<<i);
  impact(f,b,{name:'ult',damage:last?17:4,launch:last,stun:.22,knockback:last?1.12:.45,lift:last?230:0},f.face,y);
  break
 }
}
const pigeonActions=new Image();
pigeonActions.src='personajes/palomasataques.png';
// Pivote en el pecho para los aéreos, en las patas para la preparación.
const attackFrames=[
 [6,0,302,312,166,145],[310,89,314,125,474,157],[625,24,313,268,837,159],[1021,0,160,307,1097,153],
 [0,330,313,294,155,467],[314,321,312,286,469,592],[627,314,312,300,780,599],[940,319,314,291,1093,478]
];
function paintPigeon(i,n,u,v,k,angle,reverse,flash){
 const action=n>=8,img=action?pigeonActions:pigeonSheet;
 if(!img.naturalWidth)return;
 const [l,h,w,b,cx,cy]=(action?attackFrames:pigeonFrames)[n%8];
 const turque=(i===0||i===2)!==!!_drawSkin;
 const z=k*(action?.33:n>=4?.37:.34);
 ctx.save();ctx.translate(u,v);ctx.scale(reverse?-z:z,z);ctx.rotate(angle);
 drawWithFlash(flash,()=>ctx.drawImage(img,l,h+(turque?627:0),w,b,l-cx,h-cy,w,b));
 ctx.restore()
}
function flockSprite(x,y,scale,dir,pose,a,t,flash,f){
 const s=scale===2?1:scale===1?.43:scale===3?.92:scale/155,m=f?.move;
 const fly=['jump','doubleJump','fall','hang','rescue','air'].includes(pose)||pose.startsWith('aerial')||f&&!f.ground;
 const sprint=pose==='run'||pose==='walk',charge=pose==='charge',power=pose==='powerHit';
 const turn=pose==='guano'&&a>.14&&a<.84;
 const push=Math.sin(Math.PI*saturate(a*1.35));
 ctx.save();ctx.translate(x,y);ctx.scale(dir*s,s);ctx.imageSmoothingEnabled=true;
 if(charge){
  rect(ctx,-33,-127,66,8,ink);rect(ctx,-31,-125,62*saturate(a),4,a>=1?paper:gold)
 }
 for(const i of [0,1,3,2]){
  const lead=i===3,beat=t*17+i*1.8;
  const [ox,oy,k]=(fly?formation:groundBirds)[i];
  const flap=[4,5,6,5][Math.floor(beat)%4];
  let u=ox,v=oy,n=0,angle=0,reverse=false;
  if(fly){
   n=flap;v-=36*k;
   if(!lead)v+=Math.max(-12,Math.min(14,-(f?.vy||0)*(.015+i*.009)))+3*Math.sin(beat*.4)
  }else if(sprint){
   n=[1,0,1,2][(Math.floor(a*8)+i)%4];u+=Math.sin(a*12.56+i)*3
  }else angle=Math.sin(beat*.26)*.028;
  if(pose==='gale'&&m?.relay){
   const [dx,h,q]=relayPoint(m,i),p=saturate(m.time/.26),end=saturate((m.time-1.28)/.18);
   const shift=(m.relay.start-f.x)*dir;
   u=ox*(1-p)+shift+dx;v=(oy-36*k)*(1-p)+h*p;
   n=q===0&&p===1?5:q>0&&q<1?9:flap;
   if(q===1){
    const returnArc=saturate((m.time-relayStart(i)-.36)/.24);
    if(!lead){
     u-=returnArc*(20+i*36);
     v-=returnArc*[80,47,19][i];
    }
    u+=(ox-u)*end;v+=(oy-36*k-v)*end;if(end===1&&!fly){n=0;v=0}}
   if(q>0&&q<1)line(ctx,u-64*k,v,u-20*k,v,lead?gold:paper,lead?4:2)
  }else if(pose==='rescue'){
   n=a<.12?8:5;angle=(m?.pitch||0)+.26;
   if(!lead){u=[-75,-42,-51][i];v=[-48,-86,-8][i]+u*Math.sin(angle)*.65}
  }else if(pose.startsWith('aerial')){
   const row=Number(pose.slice(-1)),time=m?.time??a*.4;
   const hit=flockHits[pose],p=saturate(time/hit[4])*saturate((1-a)*3);
   const stagger=lead?0:i*.009;
   n=time<hit[4]- .035+stagger?4:a>.78&&row!==3?6:8+row;
   const tx=[[-54,62,0,7],[12,37,14,60],[-30,16,-19,-49],[-34,33,8,0]][row];
   const ty=[[-76,-72,-39,-103],[-90,-14,-47,-54],[-91,-71,-14,-48],[-42,-45,-85,-19]][row];
   if(row===4){
    const r=a*6.28+i*2.094;
    u=lead?0:64*Math.cos(r);v=lead?-47:-47+53*Math.sin(r);angle=lead?.24*Math.sin(a*12):r+1.57
   }else{
    u+=(tx[i]-u)*p;v+=(ty[i]-v)*p;
    if(row===3){angle=(1-p)*-.7;if(p>.8)line(ctx,u,v-64*k,u,v-31*k,'#97e6ffbd',3)}
    if(row===2)angle=.3-.65*p
   }
  }else if(charge||power){
   const j=charge?heavyIndex(f.chargeDir):m.k;
   const c=charge?saturate(a):m.charge;
   const pulse=Math.sin(t*(10+14*c)+i*.5);
   const fire=power?saturate(m.time/m.start)*saturate((m.duration-m.time)/.13):0;
   const ready=[[2,13,13],[0,13,14],[2,3,3]][j];
   n=ready[c<.16?0:c<.44?1:2];angle=(.04+c*.08)*pulse*(1-fire);
   if(charge){
    u+=(ox*.12+(j===2?6:0))*c;
    if(c>.2){
     const phase=(t*2+i*.27)%1;
     const px=u-(10+22*phase)*k,py=-k*(12+phase*(j===1?98:47));
     line(ctx,px,py,px-6*k,py+10*k,c>=1?paper:gold,2)
    }
   }
   u+=([-12,0,-6][j]*c+3*c*pulse)*(1-fire);
   if(fire>.05){
    n=[9,8,15][j];u+=fire*(lead?[63,14,58][j]:[37,5,28][j]);
    v=-[50,105,34][j]*k;
    if(fire<.64){n=ready[2];v=0}
    if(j===1&&!lead&&fire>=.64)v-=fire*25;
    angle+=j===2?-.23*fire:0
   }
  }else if(turn){n=3;reverse=true;angle=.13}
  else if(pose==='hurt'){n=6;v-=fly?0:39*k;angle=-.5}
  else if(pose==='taunt')n=Math.sin(beat*.5)>0?3:0;
  else if(['duck','land','evade','skim','lowKick'].includes(pose)){n=3;u+=push*25}
  else if(['rise','fan'].includes(pose)){n=14;if(push>.35){n=8;v-=push*85*k}}
  else if(['jab','cross','hook','dashHit','grab','crumbs'].includes(pose)){u+=push*(lead?29:20);if(push>.42&&!fly)n=2}
  paintPigeon(i,n,u,v,k,angle,reverse,flash)
 }
 ctx.restore()
}

const hangingBirds=new Image();
hangingBirds.src='personajes/palomasborde.png';
const flockDepth=213;
function drawFlockGrip(f,side,t,climb=0){
 if(!hangingBirds.naturalWidth)return;
 const edge=decks[0][side<0?0:1],age=f.ledgeMax-f.ledgeTime;
 const previousSkin=_drawSkin;_drawSkin=f.skin||0;
 const edgeY=decks[0][2],fatigue=saturate(1-f.ledgeTime);
 ctx.save();ctx.translate(edge,edgeY);ctx.scale(-side,1);ctx.imageSmoothingEnabled=true;
 // Cada articulación sigue el extremo de la cola anterior, incluso al oscilar.
 let x=0,y=0;
 for(let j=0;j<4;j++){
  const i=[3,0,1,2][j],k=groundBirds[i][2],z=.154*k;
  const phase=age-j*.065;
  const swing=.19*Math.cos(Math.max(0,phase)*7)*Math.exp(-2.2*Math.max(0,phase))+
   .058*Math.sin(phase*4)+fatigue*.025*Math.sin(t*35-j);
  const tilt=(j===0?.34:.015)+swing;
  const open=phase<.14||Math.cos(phase*5+j)>.925||fatigue>.4&&Math.sin(t*14-j)>0;
  const turque=(i===0||i===2)!==!!_drawSkin;
  const px=open?980:380,py=turque?661:34;
  const q=saturate((climb-j*.065)/.8);
  if(q<.18){
   ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
   const l=open?670:156,h=turque?630:0;
   ctx.drawImage(hangingBirds,l,h,open?530:325,605,(l-px)*z,(h-py)*z,(open?530:325)*z,605*z);
   ctx.restore()
  }else{
   const u=(q-.18)/.82,e=u*u*(3-2*u);
   const dest=(f.climb.type==='attack'?14:30)+groundBirds[i][0];
   const bx=(x-25*k)*(1-e)+dest*e,by=(y+42*k)*(1-e)-36*k*e-65*Math.sin(u*Math.PI);
   if(u>.92)paintPigeon(i,0,bx,0,k,0,false,false);
   else paintPigeon(i,[4,6,4,5,6][Math.floor(u*5)],bx,by,k,-.65*(1-u),false,false)
  }
  const tailX=-39*z,tailY=510*z;
  x+=tailX*Math.cos(tilt)-tailY*Math.sin(tilt);
  y+=tailX*Math.sin(tilt)+tailY*Math.cos(tilt)
 }
 ctx.restore();_drawSkin=previousSkin
}
