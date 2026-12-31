'use strict';
let blows=[],finish=null,lastZoomAt=-9;
const bodyWidth=f=>[21,26,27,23,24,23,26,31,22,32,19,29,22,23,24,24][f.p.id];
function stopPair(f,b,frames){
 const seconds=frames/60;
 for(const p of [f,b])p.stop=Math.max(p.stop||0,seconds)
}
function launchVelocity(f,b,m,dir,damage,protection){
 const power=b.damage*100/b.p.hp,up=m.style==='rise',meteor=m.spike&&!b.ground;
 const q=m.powered?m.charge:0;
 const ultBoost=m.name==='ult'&&m.knockback==null?1.16:1;
 const push=protection*(m.knockback??1)*ultBoost*(m.sweet?1.16:1)*(1+q*.40);
 const horizontal=(180+power*6.35+damage*3.45)*push;
 const vertical=((m.lift||198)+power*(up?(m.powered?3.95:3.15):2.15))*push;
 let vx=horizontal*(up?.32:1),vy=-vertical;
 if(m.powered){
  const angle=m.angle*Math.PI/180;
  const speed=(228+power*6.65+damage*3.7)*push;
  vx=speed*Math.cos(angle)*(up?.86:1.24);vy=-speed*Math.sin(angle)*(up?1.18:1.03)
 }else if(m.row===2){vx*=1.12;vy*=.86}
 if(meteor){vx*=.26;vy=(435+power*5.65+damage*3.1)*push}
 b.vx=vx*dir;b.vy=vy;
 b.stun=Math.min(.96,.148+power*.0038+damage*.0042+q*.07);
 b.flight={dir,time:0,duration:b.stun,meteor,turned:false,bounce:false};
 if(vy<0)b.ground=null
}
function steerLaunch(f,axis,down){
 const v=f.flight;
 if(!v||v.turned||!f.stun)return;
 v.turned=true;
 const ax=Number(axis)||0,dn=down?1:0;
 const angle=(ax*.118+dn*Math.sign(f.vx||0)*.061),c=Math.cos(angle),s=Math.sin(angle),x=f.vx;
 if(!Number.isFinite(angle)||!Number.isFinite(x)||!Number.isFinite(f.vy))return;
 f.vx=x*c-f.vy*s;f.vy=x*s+f.vy*c
}
function flightPath(f){
 const points=[];let {x,y,vx,vy,stun}=f;
 const limit=stage===1?-220:-295,dt=1/60;
 for(let j=0;j<110;j++){
  const prev=y;
  x+=vx*dt;vx*=Math.exp(-dt*(stun>0?1.13:4));vy+=1040*dt;y+=vy*dt;
  if(j%3===0)points.push([x,y]);
  if(Math.abs(x-320)>=870||y<limit&&stun>0&&vy<=-320||stage!==1&&y>760)return {points,ko:true};
  if(decks.some(([l,r,h])=>prev<=h&&y>=h&&x>=l&&x<=r))break;
  stun-=dt
 }
 return {points,ko:false}
}
function hitEffect(f,b,m,dir,y,block,damage,strong){
 const willKO=!block&&strong&&!finish&&mode!=='training'&&flightPath(b).ko;
 const critical=willKO&&(b.lives===1||(elapsed-lastZoomAt>2.6&&(m.powered&&m.charge>=.5||m.name==='ult'||m.spike&&!b.ground)));
 const frames=block?2:critical?19:m.powered?Math.round(6+m.charge*7):strong?7:damage<=6?2:4;
 const cut=f.p.id===5&&f.glass&&isRum(m.name)||m.name==='vine';
 const kind=block?'block':critical?'final':m.powered?'power':m.row===2?'back':strong?'heavy':damage<=6?'light':'normal';
 const x=b.x-dir*bodyWidth(b)*.6;
 stopPair(f,b,frames);
 if(!block){
  b.reaction=dir;b.hit=strong?.145:.088;
  if(f.move&&Math.abs(f.x-b.x)<180){
   f.recoil=dir*(strong?10:4);
   if(f.move.powered)f.move.landed=true;
   if(!f.move.powered&&f.ground&&(['jab','cross','rise','press','sweep'].includes(f.move.name)||f.p.id>=2&&f.move.name==='lowKick')&&f.move.skill==null)f.move.jumpCancel=true
  }
  if(critical){finish={x,y,at:elapsed,dir,lastStock:b.lives===1};lastZoomAt=elapsed}
  if(mode==='training'&&!f.i)recordHit(f,b,m,damage,frames)
 }
 const life=frames/60+.16;
 blows.push({x,y,kind,dir,at:elapsed,life,cut,size:critical?101:m.powered?61+23*m.charge:strong?56:damage<=6?23:35,sweet:m.sweet});
 if(blows.length>12)blows.shift();
 const contact=hitSfx(f,m,damage,block,strong);
 if(contact)sound(contact);
 if(critical)sound('finish');
 else if(strong&&!block)sound('salida');
 if(!block&&strong)shake=Math.max(shake,Math.min(5,1+damage*.13));
 if(tactile&&typeof haptic==='function'&&(f.i===mine()||b.i===mine()))haptic(critical?48:m.powered?28:strong?20:block?8:11)
}
function motionTick(f,dt){
 f.recoil=(f.recoil||0)*Math.exp(-24*dt);
 f.lag=Math.max(0,(f.lag||0)-dt);
 if(!f.stun){f.flight=null;f.hitBy=null}
 if(f.flight){
  f.flight.time+=dt;
  if(Math.hypot(f.vx,f.vy)>485&&f.flight.time>=(f.smokeAt||0)){
   f.smokeAt=f.flight.time+.029;
   blows.push({kind:'smoke',x:f.x,y:f.y-57,at:elapsed,life:.27,size:13+Math.random()*9})
  }
 }else f.smokeAt=0
}
function floorResponse(f,deck){
 if(!f.flight||!f.stun||f.flight.bounce||f.vy<365)return false;
 f.flight.bounce=true;
 const cpuTech=cpuSlot(f.i)&&party()&&rules.cpuLevel>=2&&Math.random()<(rules.cpuLevel===3?.75:.42);
 if(f.techUntil>=elapsed||cpuTech){
  f.techUntil=0;f.stun=0;f.inv=.24;f.flight=null;f.vx*=.3;
  blows.push({kind:'tech',x:f.x,y:deck[2]-8,at:elapsed,life:.28,dir:f.face,size:52});
  spray(f.x,deck[2]-6,12,['#5efaff',paper,gold]);
  notice(f,'RECUPERACIÓN',.55);sound('tip');return false
 }
 f.y=deck[2]-1;f.vy=-Math.min(360,f.vy*.44);f.vx*=.68;f.stun=Math.max(.22,f.stun);
 dust(f,12);sound('thump');return true
}
function drawReaction(f,t,buffed){
 const cx=f.x-(f.recoil||0),cy=f.y;
 ctx.save();
 if(f.pose==='hurt'){
  const d=f.reaction||1;
  const spin=f.flight&&!f.ground?d*Math.PI*2*saturate(f.flight.time/Math.min(.52,f.flight.duration)):0;
  ctx.translate(cx+(f.stop?3*d*Math.sin(t*113):0),cy-60);
  ctx.rotate(spin+d*Math.min(.42,f.hit*3));ctx.translate(-cx,60-cy)
 }
 fighter(f.p,cx,cy,2,f.face,f.pose,f.phase,t,f.hit>.05,buffed,f);
 ctx.restore()
}
function drawBlows(t){
 for(const e of blows){
  const a=(t-e.at)/e.life;if(a<0||a>=1)continue;
  ctx.save();ctx.translate(e.x,e.y);
  if(e.kind==='smoke'){
   ctx.globalAlpha=.6*(1-a);oval(ctx,0,-12*a,e.size*(1+a),e.size,'#fff6e8');ctx.restore();continue
  }
  if(e.kind==='parry'||e.kind==='tech'){
   const ringCol=e.kind==='parry'?gold:'#5efaff';
   const rad=e.size*(.35+a*1.15);
   ctx.globalAlpha=1-a;
   ctx.strokeStyle=ringCol;ctx.lineWidth=6*(1-a)+1;
   ctx.beginPath();ctx.arc(0,0,rad,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle=paper;ctx.lineWidth=2.5*(1-a)+.5;
   ctx.beginPath();ctx.arc(0,0,rad*.72,0,Math.PI*2);ctx.stroke();
   for(let i=0;i<8;i++){
    const ang=i*Math.PI/4+a*.9;
    line(ctx,Math.cos(ang)*rad*.78,Math.sin(ang)*rad*.78,Math.cos(ang)*rad*1.18,Math.sin(ang)*rad*1.18,i%2?paper:ringCol,3*(1-a)+1)
   }
   ctx.restore();continue
  }
  ctx.scale(e.dir,1);ctx.globalAlpha=Math.min(1,(1-a)*2);
  const c=({block:blue,light:paper,normal:gold,heavy:orange,back:'#f38bff',power:'#ff6529',final:'#fa143e'})[e.kind];
  const r=e.size*(.6+.6*Math.sin(a*2.7));
  for(let i=0;i<10;i++){
   const angle=i*Math.PI/5+.24,len=r*(i%2?.56:1);
   const v=Math.cos(angle),w=Math.sin(angle);
   ctx.beginPath();ctx.moveTo(-w*8,v*8);ctx.lineTo(len*v,len*w);ctx.lineTo(w*8,-v*8);ctx.fillStyle=i%2?paper:c;ctx.fill();
   if(e.kind==='power'||e.kind==='final'){
    line(ctx,v*len,w*len,v*len*1.16-6,w*len*1.16+4,c,3);
    line(ctx,v*len*1.16-6,w*len*1.16+4,v*len*1.38,w*len*1.38,paper,2)
   }
  }
  oval(ctx,0,0,r*.26,r*.26,paper);
  if(e.cut){
   ctx.rotate(-.8);ctx.scale(1,.26);
   for(let j=0;j<3;j++){
    ctx.beginPath();ctx.arc(0,0,1.7*r+j*5,Math.PI+.35,2*Math.PI-.35);
    ctx.strokeStyle=j===1?paper:'#6deaff';ctx.lineWidth=7;ctx.stroke()
   }
  }
  if(!e.cut&&(e.sweet||e.size>50||e.kind==='block')){
   ctx.beginPath();ctx.arc(0,0,e.size*(.45+a),0,Math.PI*2);ctx.strokeStyle=e.sweet?gold:paper;ctx.lineWidth=4*(1-a);ctx.stroke()
  }
  ctx.restore()
 }
}
function drawMoveSmear(f){
 const m=f.move;
 if(!m||m.powered||m.skill!=null||f.p.id===15||f.p.id===14&&['rise','aerial0','aerial1','aerial2','aerial3'].includes(m.name))return;
 const p=m.time/Math.max(.01,m.duration);
 if(p<.18||p>.74)return;
 const air=!f.ground||m.name==='air'||m.name.startsWith('aerial');
 const heavyLike=['hook','rise','cross','lowKick','sweep'].includes(m.name);
 if(!air&&!heavyLike)return;
 const u=(p-.18)/.56,alpha=Math.sin(Math.PI*u)*.76;
 if(alpha<=.05)return;
 const col=tint(f.i),rad=air?54:m.name==='rise'?62:48;
 const cy=m.name==='rise'?f.y-92:m.name==='lowKick'||m.name==='sweep'?f.y-28:f.y-68;
 ctx.save();
 ctx.translate(f.x+f.face*(m.name==='rise'?8:16),cy);
 ctx.scale(f.face,1);
 const a0=m.name==='rise'?-2.35:m.spike?.15:-1.25;
 const a1=m.name==='rise'?-.35:m.spike?2.15:.95;
 const sweepStart=a0+(a1-a0)*Math.max(0,u-.52);
 const sweepEnd=a0+(a1-a0)*Math.min(1,u+.18);
 ctx.globalAlpha=alpha*.65;ctx.strokeStyle=col;ctx.lineWidth=11*(1-u*.45);ctx.lineCap='round';
 ctx.beginPath();ctx.arc(0,0,rad,sweepStart,sweepEnd);ctx.stroke();
 ctx.globalAlpha=alpha*.9;ctx.strokeStyle=paper;ctx.lineWidth=4.5*(1-u*.4);
 ctx.beginPath();ctx.arc(0,0,rad*.94,sweepStart+.12,sweepEnd);ctx.stroke();
 ctx.restore()
}
function cinematic(t){
 if(!finish)return;
 const a=(t-finish.at)/.52;if(a>=1||a<0)return;
 const pulse=Math.sin(Math.PI*Math.pow(a,.68)),k=1+(finish.lastStock?.38:.28)*pulse;
 const x=Math.max(70,Math.min(570,320+(finish.x-camX)*zoom)),y=Math.max(75,Math.min(275,camY+(finish.y-300)*zoom));
 ctx.save();
 ctx.globalAlpha=(finish.lastStock?.88:.68)*pulse;rect(ctx,0,0,640,360,'#170416');
 if(a<.13){
  ctx.globalAlpha=(1-a/.13)*.42;rect(ctx,0,0,640,360,paper)
 }
 ctx.translate(x,y);
 for(let i=0;i<30;i++){
  ctx.rotate(Math.PI/15);
  ctx.beginPath();ctx.moveTo(42+i%4*28,0);ctx.lineTo(760,-46);ctx.lineTo(760,48);
  ctx.fillStyle=i%4===0?'#ffea75':i%3?'#b80628':'#fc493c';ctx.fill()
 }
 if(a<.28){
  const bolt=1-a/.28;
  ctx.globalAlpha=bolt*.92;
  line(ctx,-260,-18,260,18,'#ffea75',8*bolt+2);
  line(ctx,-260,-18,260,18,paper,3*bolt+1);
  line(ctx,-18,-210,18,210,'#ff4d5a',6*bolt+1);
  line(ctx,-18,-210,18,210,paper,2.5*bolt+1)
 }
 ctx.restore();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y)
}
