'use strict';
const joseDaniel={
 id:14,name:'José Daniel',short:'J.Daniel',alias:'Dev 1,90m',
 speed:192,jump:456,hp:106,power:1,reach:12,scale2:162,scale3:214,hurtH:152,hurtLow:82,
 stats:[7,8,7,6,8,9,7],
 bio:['Mide 1,90m: patas largas + Espada de Diamante.','↓ Capucha Dimensional (sin indicador). ←→ Ender Pearl.','↑ Vuelo en Claude Code (se cansa) y Centro: Prompt.'],
 moves:[
  ['jdPearl','Ender Pearl',.42,2.4,'whizz'],
  ['rescue','Claude Code',2.0,1,'jump'],
  ['jdPrompt','Prompt',.38,1.6,'open'],
  ['jdCape','Capucha',.95,3.2,'whizz'],
  ['jdUlt','Deploy',1.18,0,'super'],
  ['taunt','200 OK',.92,2,'ok']
 ].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))
};

const jdSheets=[
 'personajes/jdbase.png',
 'personajes/jdextras.png',
 'personajes/jdanims.png'
].map(src=>{const i=new Image();i.src=src;return i});

// Exact measured cells on 1024x1024 transparent atlases
const jdBaseCells=[
 [74,10,107,240,123],[322,14,123,237,378],[553,26,161,225,668],[830,37,120,213,885],
 [50,274,175,231,113],[282,276,205,230,359],[535,270,210,236,618],[795,329,201,175,909],
 [69,527,128,218,118],[276,541,218,193,349],[527,538,223,200,663],[818,534,155,228,908],
 [76,776,93,238,116],[278,797,234,218,344],[566,771,132,247,625],[831,776,125,243,901]
];
const jdExtrasCells=[
 [103,25,342,463,248],[586,73,361,386,784],[48,583,416,337,237],[598,547,342,455,733]
];
const jdAnimsCells=[
 [146,46,212,437,248],[609,51,315,437,763],[54,569,427,429,219],[634,542,272,446,759]
];

function jdHidden(f){
 return f?.p?.id===14&&f.move?.name==='jdCape'&&f.move.stage===1
}

function jdPortrait(x,y,w,h){
 const raw=jdSheets[0];if(!raw.naturalWidth)return;
 const img=skinSheet(raw,14),s=raw.naturalWidth/1024;
 ctx.save();ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,72*s,8*s,110*s,100*s,x,y,w,h);
 ctx.restore()
}

function drawDiamondPixels(cx,cy,count,spread,t){
 for(let i=0;i<count;i++){
  const ang=i*2.3+t*7,dist=((i*17+t*80)%spread);
  const px=cx+Math.cos(ang)*dist,py=cy+Math.sin(ang)*dist;
  rect(ctx,px-2.5,py-2.5,5,5,i%3===0?paper:i%2?'#4ef3ff':'#b46bff')
 }
}

function drawClaudeSpark(x,y,r,t,col='#d97757'){
 ctx.save();ctx.translate(x,y);ctx.rotate(t*7);
 ctx.strokeStyle=col;ctx.lineWidth=Math.max(2.5,r*.28);ctx.lineCap='round';
 for(let i=0;i<6;i++){
  const ang=i*Math.PI/3;
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r);ctx.stroke()
 }
 oval(ctx,0,0,r*.26,r*.26,paper);
 ctx.restore()
}

function jdSprite(x,y,scale,dir,pose,a,t,flash,f){
 // Completely invisible during Meta Knight-style Dimensional Cape teleport (ZERO visual indicator!)
 if(jdHidden(f))return;

 const h=scale===2?162:scale===3?214:scale===1?62:scale;
 const kBase=h/240;

 // Special Recovery Sprite: Riding on top of the Claude Code mascot (energetic -> tired/sweating!)
 if(pose==='rescue'&&f?.move?.name==='rescue'){
  const img=jdSheets[1];if(!img.naturalWidth)return;
  const m=f.move,tired=m.time>=1.22;
  const [sx,sy,w,ch,piv]=jdExtrasCells[tired?1:0];
  const sRatio=img.naturalWidth/1024;
  const k=(tired?196:212)/ch;
  const bob=tired?Math.sin(t*30)*2.5:Math.sin(t*11)*5;
  const vibX=tired?Math.sin(t*52)*2.4:0;
  ctx.save();ctx.translate(x+vibX,y+bob+16);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;
  if(!tired){
   // Subtle terracotta flight aura under Claude Code
   ctx.save();ctx.globalAlpha=.45;
   oval(ctx,0,-12,48,10,'#d97757');
   ctx.restore()
  }
  drawWithFlash(flash,()=>ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k));
  // Stamina bar under Claude Code showing remaining flight before exhaustion!
  const rem=Math.max(0,1-m.time/1.92);
  ctx.scale(dir,1); // keep bar upright
  rect(ctx,-30,8,60,7,ink);
  rect(ctx,-28,10,56*rem,3,tired?'#ff4757':'#d97757');
  ctx.restore();return
 }

 let sheetIdx=0,cellIdx=0,dx=0,dy=0,tilt=0,sxScale=1,syScale=1,shearX=0,scaleMul=1;
 let heavyInfo=null,swordArc=null,kickArc=null,ghostTrail=false,handOrb=null,airRing=0;

 switch(pose){
 case 'idle':{
  const beat=t*4.6+(f?.i||0)*2;
  const cycle=(t+(f?.i||0)*1.9)%6.6;
  const glasses=cycle>5.85&&cycle<6.5&&(!f||f.ground&&!f.stun&&!f.move);
  if(glasses){
   const u=Math.sin(Math.PI*(cycle-5.85)/.65);
   cellIdx=15;syScale=1+.022*u;sxScale=1-.012*u;shearX=-.02*Math.sin(beat*.5);
  }else{
   cellIdx=0;
   const breath=Math.sin(beat)*.024+Math.sin(beat*2)*.008;
   const sway=Math.sin(beat*.5)*.038+Math.sin(beat+.6)*.012;
   syScale=1+breath;sxScale=1-breath*.5;shearX=-sway;
  }
  break
 }
 case 'walk':{
  const ph=((a||0)%1+1)%1;
  const wStep=Math.floor(ph*4)%4;
  cellIdx=[1,0,1,2][wStep];
  const stride=Math.sin(ph*Math.PI*2);
  dy=-Math.abs(stride)*4.5;
  shearX=.05+.045*stride;
  syScale=1+.025*Math.abs(stride);
  sxScale=1-.015*Math.abs(stride);
  break
 }
 case 'run':{
  // Smooth 4-phase sprint alternating jdbase & jdanims opposite stride!
  const ph=((a||0)%1+1)%1;
  const wStep=Math.floor(ph*4)%4;
  if(wStep===1){sheetIdx=2;cellIdx=1;scaleMul=1.01}
  else{sheetIdx=0;cellIdx=[2,2,1,2][wStep]}
  const stride=Math.sin(ph*Math.PI*2);
  dy=-Math.abs(stride)*8.5-1.5;
  shearX=.11+.055*stride;
  tilt=.035*stride;
  syScale=1+.035*Math.abs(stride);
  sxScale=1-.02*Math.abs(stride);
  break
 }
 case 'brake':
  cellIdx=3;shearX=-.19;syScale=.93;sxScale=1.06;dx=-4;break;
 case 'land':{
  const q=1-saturate(a);
  cellIdx=a<.65?3:0;
  syScale=1-.17*q;sxScale=1+.15*q;dy=3*q;break
 }
 case 'guard':case 'duck':{
  const br=Math.sin(t*5)*.015;
  cellIdx=3;syScale=.95+br;sxScale=1.04-br*.6;break
 }
 case 'evade':{
  const p=Math.sin(Math.PI*saturate(a));
  cellIdx=3;tilt=.22*p;shearX=.16*p;dx=8*p;ghostTrail=p>.35;break
 }
 case 'jab':{
  // 3-phase punch: coil -> snap jab + fist swoosh -> follow-through
  if(a<.16){cellIdx=3;dx=-5*(a/.16);syScale=.95;sxScale=1.04;shearX=-.07}
  else if(a<.76){
   const u=(a-.16)/.60,p=Math.sin(Math.PI*u);
   cellIdx=4;dx=12*p+3;sxScale=1+.07*p;syScale=1-.03*p;shearX=.08*p;
   if(u<.65)kickArc={kind:'jab',u:u/.65,fade:1-u*.8}
  }else{
   const r=(a-.76)/.24;cellIdx=0;dx=4*(1-r);shearX=.05*(1-r)
  }
  break
 }
 case 'cross':case 'dashHit':{
  // 1.90m long-legged front kick with crisp coil, kick swoosh & recovery!
  if(a<.15){cellIdx=3;dx=-7*(a/.15);syScale=.92;sxScale=1.06;shearX=-.11}
  else if(a<.78){
   const u=(a-.15)/.63,p=Math.sin(Math.PI*u);
   cellIdx=5;dx=18*p+4;dy=-3*p;sxScale=1+.10*p;syScale=1-.03*p;shearX=.09*p;
   if(u<.72)kickArc={kind:'front',u:u/.72,fade:1-u*.75}
  }else{
   const r=(a-.78)/.22;cellIdx=3;dx=6*(1-r);syScale=.96+.04*r
  }
  break
 }
 case 'hook':{
  // High long-legged roundhouse kick with upward lift & curved swoosh arc!
  if(a<.15){cellIdx=3;dx=-8*(a/.15);syScale=.90;sxScale=1.08;shearX=-.12}
  else if(a<.80){
   const u=(a-.15)/.65,p=Math.sin(Math.PI*u);
   cellIdx=6;dx=15*p+3;dy=-11*p;sxScale=1+.08*p;syScale=1+.05*p;tilt=-.07*p;
   if(u<.74)kickArc={kind:'high',u:u/.74,fade:1-u*.75}
  }else{
   const r=(a-.80)/.20;cellIdx=3;dx=5*(1-r);syScale=.95+.05*r
  }
  break
 }
 case 'rise':{
  // Up Tilt: Minecraft Diamond Sword sweeping upward slash!
  if(a<.14){cellIdx=3;dy=4*(a/.14);syScale=.90;sxScale=1.07;shearX=-.10}
  else if(a<.78){
   const u=(a-.14)/.64,p=Math.sin(Math.PI*u);
   cellIdx=14;dy=-13*p;dx=5*(u-.3);syScale=1+.08*p;tilt=(u-.45)*-.16;
   swordArc={kind:'up',u,range:152,fade:1-u*.55}
  }else{
   const r=(a-.78)/.22;cellIdx=0;dy=-4*(1-r);tilt=-.06*(1-r)
  }
  break
 }
 case 'lowKick':{
  // Long-legged ground sweep with crouch coil & ground trail!
  if(a<.14){cellIdx=3;syScale=.88;sxScale=1.08;dx=-4}
  else if(a<.76){
   const u=(a-.14)/.62,p=Math.sin(Math.PI*u);
   cellIdx=7;dx=16*p+4;syScale=.94+.04*p;sxScale=1+.09*p;
   if(u<.72)kickArc={kind:'low',u:u/.72,fade:1-u*.75}
  }else{
   const r=(a-.76)/.24;cellIdx=3;dx=6*(1-r)
  }
  break
 }
 case 'jump':{
  const riseV=f?saturate(-f.vy/460):.6;
  cellIdx=8;syScale=1+.08*riseV;sxScale=1-.06*riseV;tilt=-.05*riseV;break
 }
 case 'doubleJump':{
  // Dedicated energetic upward rebound leap + crisp air ring!
  const q=saturate(a);
  sheetIdx=2;cellIdx=3;scaleMul=1.01;
  syScale=1+.11*(1-q);sxScale=1-.07*(1-q);
  dy=-8*Math.sin(Math.PI*q);tilt=-.09*(1-q);
  airRing=Math.max(.01,q);
  break
 }
 case 'fall':{
  const dropV=f?saturate((f.vy||0)/620):.4;
  cellIdx=8;tilt=.08+.06*dropV;syScale=1+.05*dropV;sxScale=1-.04*dropV;break
 }
 case 'aerial0':{
  if(a<.14){cellIdx=8;syScale=.92;sxScale=1.06}
  else if(a<.80){
   const u=(a-.14)/.66,p=Math.sin(Math.PI*u);
   cellIdx=14;dy=-11*p;syScale=1+.08*p;tilt=(u-.45)*-.18;
   swordArc={kind:'up',u,range:154,fade:1-u*.55}
  }else{cellIdx=8}
  break
 }
 case 'aerial1':case 'air':{
  if(a<.15){cellIdx=8;dx=-6*(a/.15);tilt=-.08}
  else if(a<.80){
   const u=(a-.15)/.65,p=Math.sin(Math.PI*u);
   cellIdx=9;dx=13*p;sxScale=1+.08*p;tilt=.06*p;
   if(u<.72)kickArc={kind:'airF',u:u/.72,fade:1-u*.75}
  }else{cellIdx=8}
  break
 }
 case 'aerial2':{
  if(a<.15){cellIdx=8;dx=6*(a/.15);tilt=.08}
  else if(a<.80){
   const u=(a-.15)/.65,p=Math.sin(Math.PI*u);
   cellIdx=10;dx=-14*p;sxScale=1+.08*p;tilt=-.08*p;
   if(u<.72)kickArc={kind:'airB',u:u/.72,fade:1-u*.75}
  }else{cellIdx=8}
  break
 }
 case 'aerial3':{
  // Down Air: Downward Minecraft Diamond Sword Pogo Thrust -> Springs into Rebound Pose on hit!
  const m=f?.move;
  if(m?.bounced){
   const rb=saturate((m.time-(m.bounceAt||0))/.24);
   sheetIdx=2;cellIdx=3;scaleMul=1.02;
   const pop=Math.sin(Math.PI*rb);
   syScale=1+.14*(1-rb);sxScale=1-.09*(1-rb);
   dy=-12*pop;tilt=-.12*(1-rb);
   airRing=Math.max(.02,rb);
   swordArc={kind:'pogoBounce',u:rb,range:76,fade:1-rb};
  }else if(a<.13){
   cellIdx=8;dy=-8*(a/.13);syScale=.90;sxScale=1.08;
  }else if(a<.84){
   const u=(a-.13)/.71,pump=Math.sin(Math.min(1,u*3.2)*Math.PI*.5);
   sheetIdx=2;cellIdx=0;scaleMul=1.10;
   dy=28+10*pump;syScale=1+.06*pump;sxScale=1-.04*pump;
   swordArc={kind:'downThrust',u,range:112,fade:1-u*.35};
  }else{
   cellIdx=8;dy=8*(1-(a-.84)/.16)
  }
  break
 }
 case 'hurt':{
  const j=Math.sin(t*58)*3.5;
  cellIdx=11;dx=j;
  tilt=f?Math.max(-.32,Math.min(.32,(f.vx||0)*dir*.0006)):.12;
  syScale=.96;sxScale=1.04;break
 }
 case 'hang':cellIdx=12;break;
 case 'jdPearl':case 'jdPrompt':{
  // Dedicated athletic casting lunge pose (jdanims[2]) + glowing orb in hand during windup!
  if(a<.26){
   const w=a/.26;
   sheetIdx=2;cellIdx=2;scaleMul=.99;
   dx=-6*(1-w);syScale=.95+.04*w;shearX=-.06*(1-w);
   handOrb={kind:pose==='jdPearl'?'pearl':'prompt',q:w}
  }else if(a<.82){
   const u=(a-.26)/.56,p=Math.sin(Math.PI*u);
   sheetIdx=2;cellIdx=2;scaleMul=.99;
   dx=14*p+4;sxScale=1+.08*p;shearX=.09*p;
  }else{
   const r=(a-.82)/.18;cellIdx=0;dx=5*(1-r)
  }
  break
 }
 case 'jdCape':{
  const st=f?.move?.stage??0;
  if(st===0){
   const v=saturate(a*9);
   cellIdx=3;shearX=.14*v;syScale=1-.14*v;sxScale=1-.12*v;
  }else{
   // Dramatic reappearance slash with Minecraft Diamond Sword + ghost afterimage!
   const slashT=f?.move?.slashAt!=null?saturate((f.move.time-f.move.slashAt)/.34):a;
   cellIdx=slashT<.78?13:0;
   dx=22*(1-slashT);sxScale=1+.14*Math.sin(Math.PI*slashT);shearX=.10*(1-slashT);
   ghostTrail=slashT<.58;
   if(slashT<.74)swordArc={kind:'cape',u:slashT/.74,range:148,fade:1-slashT*.6};
  }
  break
 }
 case 'jdUlt':{
  const st=f?.move?.stage??0;
  cellIdx=st%2===0?13:14;
  dx=16*Math.sin(t*30);sxScale=1.08;ghostTrail=true;
  swordArc={kind:st%2===0?'cape':'up',u:(a*3)%1,range:158};
  break
 }
 case 'taunt':case 'win':
  cellIdx=15;dy=-Math.abs(Math.sin(t*6.5))*4;syScale=1+.025*Math.sin(t*6.5);break;
 case 'lose':cellIdx=11;break;
 case 'grab':cellIdx=a<.5?4:5;dx=6*Math.sin(Math.PI*a);break;
 case 'charge':{
  // Dedicated two-handed Minecraft Diamond Sword charge stance (jdExtrasCells[3])!
  const k=heavyIndex(f?.chargeDir||'side'),q=saturate(a);
  const vib=Math.sin(t*(48+q*42))*(.014+.022*q);
  const pulse=Math.sin(t*18)*.016*q;
  sheetIdx=1;cellIdx=3;
  if(k===1){dx=Math.sin(t*76)*2*q;syScale=.96-.09*q+pulse;sxScale=1.03+.06*q;shearX=.03*q+vib}
  else if(k===2){dx=-4*q+Math.sin(t*76)*2*q;syScale=.93-.11*q+pulse;sxScale=1.04+.07*q;shearX=-.08*q+vib}
  else{dx=-7*q+Math.sin(t*76)*2.2*q;syScale=.97-.06*q+pulse;sxScale=1.02+.05*q;shearX=(.10+.05*q)+vib}
  heavyInfo={mode:'charge',k,q};
  break
 }
 case 'powerHit':{
  const m=f?.move,k=m?.k??0,q=m?.charge??0;
  const u=m?((m.time-m.start)/(m.active||.13)):(a<.2?-.5:(a-.2)/.5);
  const tail=m?saturate((m.time-m.start-m.active)/Math.max(.01,m.duration-m.start-m.active)):saturate((a-.7)/.3);
  if(u<0){
   sheetIdx=1;cellIdx=3;
   dx=k===0?-9:-4;syScale=k===1?.88:.92;sxScale=1.06;shearX=k===0?.14:k===1?.05:-.08;
  }else if(tail<.48){
   const uClip=saturate(u),arc=4*uClip*(1-uClip);
   cellIdx=k===1?14:13;ghostTrail=q>.35&&tail<.28;
   if(k===1){dx=6*(uClip-.3);dy=-(10+16*arc);syScale=1+.11*arc;tilt=(uClip-.45)*-.22}
   else if(k===2){dx=16*(1-tail)+6*arc;dy=14*arc;sxScale=1+.12*arc;syScale=.90-.04*arc;tilt=.28*arc}
   else{dx=18*(1-tail)+8*arc;dy=-3*arc;sxScale=1+.12*arc;tilt=(uClip-.35)*.14}
   swordArc={kind:k===1?'up':k===2?'low':'side',u:uClip,range:m?.range||138,fade:Math.max(0,1-tail*1.9)};
  }else{
   cellIdx=tail>.78?0:3;dx=7*(1-tail);shearX=-.15*(1-tail);syScale=.96+.04*tail;
  }
  heavyInfo={mode:'hit',k,q,u,tail,range:m?.range||138};
  break
 }
 default:cellIdx=0
 }

 const raw=jdSheets[sheetIdx];if(!raw.naturalWidth)return;
 const img=skinSheet(raw,14);
 const cells=sheetIdx===0?jdBaseCells:sheetIdx===1?jdExtrasCells:jdAnimsCells;
 const [sx,sy,w,ch,piv]=cells[cellIdx]||jdBaseCells[0];
 const sRatio=raw.naturalWidth/1024;
 const k=sheetIdx===0?kBase:sheetIdx===1?(h*1.12)/ch:(h*scaleMul)/ch;

 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;

 // Expanding air-jump / pogo-bounce shockwave ring under sneakers!
 if(airRing>0){
  ctx.save();
  ctx.globalAlpha=(1-airRing)*.85;
  ctx.strokeStyle=swordArc?.kind==='pogoBounce'?'#4ef3ff':paper;
  ctx.lineWidth=3.5*(1-airRing)+1;
  ctx.beginPath();ctx.ellipse(0,8+airRing*24,18+airRing*46,5+airRing*8,0,0,Math.PI*2);ctx.stroke();
  ctx.restore()
 }

 // Diamond + Minecraft enchantment charge aura behind José Daniel!
 if(heavyInfo?.mode==='charge'){
  const {k:hk,q}=heavyInfo;
  const cy=-h*(hk===2?.32:.54),cx=hk===0?-22:0;
  ctx.save();
  for(let j=0;j<10;j++){
   const p=(j*.1+t*(1+q*1.1))%1,ang=j*2.4+t*2.4,dist=(1-p)*66+16;
   ctx.globalAlpha=p*(.55+.45*q);
   const col=q>=.98?paper:j%2?'#4ef3ff':'#b46bff';
   line(ctx,cx+Math.cos(ang)*dist,cy+Math.sin(ang)*dist,cx+Math.cos(ang)*(dist+13),cy+Math.sin(ang)*(dist+13),col,3)
  }
  ctx.globalAlpha=.88;
  ctx.strokeStyle=q>=.98?paper:'#4ef3ff';ctx.lineWidth=3.2;
  ctx.beginPath();ctx.arc(0,cy,h*.54+Math.sin(t*18)*2,-1.57,6.28*q-1.57);ctx.stroke();
  drawDiamondPixels(10,-h*.68,6,48,t);
  ctx.restore()
 }

 // Subtle cyan/purple speed-afterimage during Cape slash, Ult, Heavy, and Evade!
 if(ghostTrail){
  ctx.save();
  ctx.globalAlpha=.26;
  ctx.translate(dx-16,dy);
  ctx.transform(sxScale,0,shearX,syScale,0,0);
  if(tilt)ctx.rotate(tilt);
  ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k);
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

 // Glowing orb in outstretched hand during Ender Pearl / Prompt windup!
 if(handOrb){
  const hx=78,hy=-104,r=6+handOrb.q*6;
  ctx.save();
  if(handOrb.kind==='pearl'){
   ctx.shadowColor='#4ef3ff';ctx.shadowBlur=10;
   oval(ctx,hx,hy,r,r,'#17a89e');oval(ctx,hx-2,hy-2,r*.45,r*.45,'#7efcf0');
  }else{
   ctx.shadowColor='#d97757';ctx.shadowBlur=10;
   drawClaudeSpark(hx,hy,r*1.25,t,'#d97757');
  }
  ctx.restore()
 }

 // Crisp motion swoosh arcs on punches & 1.90m long-leg kicks!
 if(kickArc){
  const {kind,u,fade=1}=kickArc;
  ctx.save();ctx.globalAlpha=.78*fade;ctx.lineCap='round';
  if(kind==='jab'){
   line(ctx,24+u*18,-102,74+u*14,-102,'#4ef3ff',5);
   line(ctx,32+u*18,-102,78+u*14,-102,paper,2.5);
  }else if(kind==='front'||kind==='airF'){
   const cy=kind==='airF'?-78:-82;
   ctx.strokeStyle='#4ef3ff';ctx.lineWidth=6;
   ctx.beginPath();ctx.arc(22,cy,76,-.55+.2*u,.38+.2*u);ctx.stroke();
   ctx.strokeStyle=paper;ctx.lineWidth=2.8;
   ctx.beginPath();ctx.arc(26,cy,72,-.48+.2*u,.32+.2*u);ctx.stroke();
  }else if(kind==='high'){
   ctx.strokeStyle='#4ef3ff';ctx.lineWidth=6;
   ctx.beginPath();ctx.arc(16,-92,84,-1.35+.25*u,-.15+.25*u);ctx.stroke();
   ctx.strokeStyle=paper;ctx.lineWidth=2.8;
   ctx.beginPath();ctx.arc(20,-92,79,-1.28+.25*u,-.22+.25*u);ctx.stroke();
  }else if(kind==='low'){
   line(ctx,22+u*14,-14,104+u*10,-10,'#4ef3ff',5);
   line(ctx,32+u*14,-14,108+u*10,-10,paper,2.5);
  }else if(kind==='airB'){
   ctx.strokeStyle='#4ef3ff';ctx.lineWidth=6;
   ctx.beginPath();ctx.arc(-22,-80,76,2.72-.2*u,3.62-.2*u);ctx.stroke();
   ctx.strokeStyle=paper;ctx.lineWidth=2.8;
   ctx.beginPath();ctx.arc(-26,-80,72,2.78-.2*u,3.55-.2*u);ctx.stroke();
  }
  ctx.restore()
 }

 // Minecraft Diamond Sword cyan + enchantment slash arcs!
 if(swordArc){
  const {kind,u,range,fade=1}=swordArc;
  ctx.save();ctx.globalAlpha=.86*fade;ctx.lineCap='round';
  const cols=kind==='cape'?['#b46bff','#4ef3ff',paper]:['#17c5d8','#4ef3ff',paper];
  if(kind==='up'){
   for(let j=0;j<3;j++){
    ctx.strokeStyle=cols[j];ctx.lineWidth=6-j*1.5;
    ctx.beginPath();ctx.arc(10,-range+82,102-j*8,-.45-u*2.3,-.45-u*2.3+1.25);ctx.stroke()
   }
   drawDiamondPixels(14,-range+20,5,34,t)
  }else if(kind==='low'){
   for(let j=0;j<3;j++)line(ctx,26+u*20,-18-j*6,range+12-j*8,-22-j*6,cols[j],4.5-j*1);
   drawDiamondPixels(range-8,-22,5,28,t)
  }else if(kind==='downThrust'){
   // Vertical downward Diamond Sword pogo thrust gleam + speed lines below sneakers!
   const bx=6,topY=-18,botY=46+Math.sin(u*Math.PI)*10;
   for(let j=0;j<3;j++){
    line(ctx,bx+(j-1)*5,topY,bx+(j-1)*2,botY-j*4,cols[j],5.5-j*1.4);
   }
   ctx.strokeStyle='#4ef3ff';ctx.lineWidth=2.5;
   ctx.beginPath();ctx.moveTo(bx-14,botY-22);ctx.lineTo(bx,botY+6);ctx.lineTo(bx+14,botY-22);ctx.stroke();
   drawDiamondPixels(bx,botY-6,5,24,t)
  }else if(kind==='pogoBounce'){
   // Expanding diamond burst underneath right as José Daniel pogo-bounces!
   ctx.strokeStyle='#4ef3ff';ctx.lineWidth=4*(1-u)+1;
   ctx.beginPath();ctx.ellipse(4,16+u*16,24+u*42,7+u*8,0,0,Math.PI*2);ctx.stroke();
   drawDiamondPixels(4,18,6,34,t)
  }else{
   for(let j=0;j<3;j++){
    ctx.strokeStyle=cols[j];ctx.lineWidth=6-j*1.4;
    ctx.beginPath();ctx.arc(28+u*16,-88,68+j*12,-1.12,1.12);ctx.stroke()
   }
   drawDiamondPixels(range*.85,-88,6,36,t)
  }
  ctx.restore()
 }

 // Glasses glint & terminal bubble on taunt!
 if(pose==='taunt'&&scale===2){
  ctx.save();
  ctx.scale(dir,1);
  plaque(0,-h-22,68,18,ink,'#d97757');
  label('200 OK!',0,-h-16,1,'#5ef278','center',1);
  ctx.restore()
 }

 ctx.restore()
}

function jdAir(f,row,dir){
 f.move={
  name:'aerial'+row,row,time:0,
  duration:[.38,.34,.37,.46][row],
  damage:[13,12,14,14][row],
  launch:true,spike:row===3,
  lift:[355,175,215,195][row],
  knockback:[.92,.84,1.08,1.08][row],
  style:row===0?'rise':row===3?'dive':'normal',
  bounced:false,bounceAt:0
 };
 if(row===3)f.vy=Math.max(f.vy,120);
 f.chain=0;sound(row===0||row===3?'cut':'whizz')
}

function jdAirHit(f,b,m){
 if(m.hit||m.bounced)return;
 const k=m.row,dir=k===2?-f.face:f.face;
 const startP=k===3?.13:.16,endP=k===3?.80:.74;
 if(f.phase<startP||f.phase>endP)return;
 // Extended reach: Downward Diamond Sword Pogo below sneakers (k=3), Up Sword (k=0), 1.90m long legs (k=1,2)!
 const [dx,dy,rx,ry]=[[16,-142,56,56],[82,-82,56,34],[-84,-82,56,34],[4,16,40,56]][k];
 const cx=f.x+dx*f.face,cy=f.y+dy;
 const hitW=hitWashers(f,cx,cy,rx,ry,dir);
 if(mode==='training')lab.areas.push({x:cx,y:cy,w:rx,h:ry});
 if(k===3&&hitW){
  // Pogo bounce off Maruca's washer!
  m.hit=true;m.bounced=true;m.bounceAt=m.time;m.duration=m.time+.24;
  f.vy=-475;f.vx*=.84;f.jumps=Math.max(f.jumps,1);f.ground=null;
  spray(cx,cy+18,16,['#4ef3ff',paper,'#b46bff']);sound('clink');sound('jump');return
 }
 if(!b||b.inv)return;
 if(Math.abs(b.x-cx)<=rx+bodyWidth(b)&&b.y>=cy-ry&&b.y-hurtHeight(b)<=cy+ry){
  m.hit=true;impact(f,b,m,dir,cy);
  if(k===3){
   // Classic Link/Hollow Knight Diamond Sword Pogo Bounce upward on enemy hit!
   m.bounced=true;m.bounceAt=m.time;m.duration=m.time+.24;
   f.vy=-485;f.vx*=.82;f.jumps=Math.max(f.jumps,1);f.ground=null;
   spray(cx,cy+22,18,['#4ef3ff',paper,'#b46bff']);
   sound('clink');sound('cut');sound('jump')
  }else if(k===0)spray(cx,cy,10,['#4ef3ff',paper,'#b46bff'])
 }
}

function jdRescue(f,axis){
 f.rescue=false;f.chain=0;f.duck=false;
 f.move={name:'rescue',duration:2.02,time:0,damage:10,lift:290,launch:true,style:'rise',originY:f.y,tiredNotified:false,dropped:false};
 f.vy=-425;f.vx=(axis||(!f.i||online()?f.face:0))*195;f.ground=null;
 spray(f.x,f.y-10,16,['#d97757','#ffb784',paper]);
 notice(f,'CLAUDE CODE!',.75);sound('jump');sound('ok')
}

function jdUpdateRescue(f,b,axis,down,dt){
 const m=f.move,t=m.time;
 const cpu=cpuSlot(f.i),r=remote(f),rem=r?remoteOf(f):null;
 const gp=!cpu&&!r&&typeof padInput==='function'?padInput(f.i):null;
 const lift=cpu?(f.y>205||f.x<decks[0][0]+20||f.x>decks[0][1]-20):r?!!rem.lift:gp?.active?gp.lift:flightHeld();

 // Allow dismounting cleanly early with Down or an attack!
 if(t>.18&&(down||(!cpu&&f.queue.some(q=>[4,5].includes(q.n))))){
  f.move=null;f.vy=down?140:-95;sound('whizz');return
 }

 const tired=t>=1.22;
 if(tired&&!m.tiredNotified){
  m.tiredNotified=true;
  notice(f,'CLAUDE CANSADO!',.75);sound('yawn')
 }
 if(t>=1.92&&!m.dropped){
  // Claude Code completely runs out of stamina and falls off puffing smoke!
  m.dropped=true;
  shots.push({name:'claudeDrop',owner:f,dir:f.face,x:f.x,y:f.y+12,vx:-f.face*45,vy:120,time:0});
  notice(f,'SIN CONTEXTO!',.9);sound('thump');
  spray(f.x,f.y-20,14,['#d97757','#7a7f94',paper]);
  f.move=null;f.vy=140;return
 }

 if(axis)f.face=axis;
 const maxSpd=tired?160:275;
 f.vx+=((axis*maxSpd)-f.vx)*Math.min(1,dt*8);
 if(tired){
  // Losing altitude as Claude Code gets exhausted!
  const sink=115+(t-1.22)*220;
  f.vy+=(sink-f.vy)*Math.min(1,dt*5);
  if(Math.random()<.28)sparks.push({x:f.x+(Math.random()-.5)*44,y:f.y-42,vx:(Math.random()-.5)*60,vy:-40,life:.25,col:'#7fd4ff'})
 }else{
  const targetVy=lift?-225:-30;
  f.vy+=(targetVy-f.vy)*Math.min(1,dt*6.5);
  if(Math.random()<.3)sparks.push({x:f.x-f.face*14+(Math.random()-.5)*24,y:f.y-6,vx:-f.face*40,vy:45+Math.random()*50,life:.26,col:Math.random()<.5?'#d97757':gold})
 }
}

function jdCast(f,b,m,a){
 if(m.name==='jdPrompt'){
  if(!m.stage&&a>=.30){
   m.stage=1;
   shots.push({
    name:'jdPrompt',owner:f,dir:f.face,
    x:f.x+f.face*52,y:f.y-92,vx:f.face*520,vy:0,time:0
   });
   spray(f.x+f.face*52,f.y-92,10,['#d97757','#ffd199',paper]);
   sound('open');sound('whizz')
  }
  return
 }

 if(m.name==='jdPearl'){
  if(!m.stage&&a>=.28){
   m.stage=1;
   shots.push({
    name:'jdPearl',owner:f,dir:f.face,
    x:f.x+f.face*46,y:f.y-96,vx:f.face*510,vy:-225,time:0
   });
   spray(f.x+f.face*46,f.y-96,10,['#4ef3ff','#8d42ff',paper]);
   sound('whizz')
  }
  return
 }

 if(m.name==='jdCape'){
  // Meta Knight Dimensional Cape:
  // stage 0: vanish & leave floating dark hoodie behind
  // stage 1: invisible movement (ZERO visual indicator!) for 0.44s (time naturally limits max teleport distance!)
  // stage 2: reappear & execute sweeping Diamond Sword slash!
  if(m.stage===0&&m.time>=.10){
   m.stage=1;m.tpStart=m.time;f.inv=Math.max(f.inv,.52);f.ground=null;
   shots.push({name:'jdHood',owner:f,dir:f.face,x:f.x,y:f.y,time:0});
   spray(f.x,f.y-75,16,['#2a355c','#4ef3ff','#9a4dff']);
   sound('whizz')
  }else if(m.stage===1){
   const dtStep=1/120; // called once per tick step; read live steering
   const cpu=cpuSlot(f.i),r=remote(f),rem=r?remoteOf(f):null;
   const gp=!cpu&&!r&&typeof padInput==='function'?padInput(f.i):null;
   let mx=0,my=0;
   if(cpu&&b){
    const tx=b.x-(Math.sign(b.x-f.x)||1)*58,ty=b.y-10;
    const dx=tx-f.x,dy=ty-f.y,d=Math.max(1,Math.hypot(dx,dy));
    mx=dx/d;my=dy/d
   }else if(r){
    mx=rem.a?.axis||0;
    my=rem.down?1:rem.jumpHeld||rem.a?.zone==='up'?-1:0;
    if(!mx&&!my)mx=rem.a?.dir||f.face
   }else if(gp?.active){
    mx=gp.axis;my=gp.down?1:gp.zone==='up'?-1:0;
    if(!mx&&!my)mx=gp.dir||f.face
   }else{
    mx=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    my=Number(keys.has('KeyS'))-Number(keys.has('KeyW')||keys.has('Space'));
    if(!mx&&!my&&pointer.active){
     const wx=camX+(pointer.x-320)/zoom,wy=300+(pointer.y-camY)/zoom;
     const dx=wx-f.x,dy=wy-(f.y-70),d=Math.max(1,Math.hypot(dx,dy));
     if(d>18){mx=dx/d;my=dy/d}
    }
    if(!mx&&!my)mx=f.face
   }
   const mag=Math.hypot(mx,my)||1;
   // Move invisibly — distance strictly bounded by the 0.44s window!
   f.vx=(mx/mag)*480;
   f.vy=(my/mag)*410;
   f.inv=Math.max(f.inv,.12);
   // Clamp slightly above bottom void & inside blastzones so invisible TP never self-KOs
   f.x=Math.max(-220,Math.min(860,f.x));
   f.y=Math.max(-260,Math.min(560,f.y));
   if(f.y>300&&f.x>=decks[0][0]&&f.x<=decks[0][1])f.y=300;
   const earlySlash=!cpu&&m.time-m.tpStart>=.14&&f.queue.some(q=>[4,5,10].includes(q.n));
   if(earlySlash)f.queue=f.queue.filter(q=>![4,5,10].includes(q.n));
   if(earlySlash||m.time-m.tpStart>=.44){
    m.stage=2;m.slashAt=m.time;m.hit=false;
    f.vx=0;f.vy=0;f.inv=.12;
    if(b)f.face=Math.sign(b.x-f.x)||f.face;
    spray(f.x,f.y-75,20,['#4ef3ff','#b46bff',paper]);
    sound('cut');sound('whizz')
   }
  }else if(m.stage===2){
   f.vx*=0.86;
   if(m.time-m.slashAt>=.36)m.time=m.duration
  }
  return
 }

 if(m.name==='jdUlt'){
  // 4-step lightning teleport Diamond Sword barrage!
  const step=Math.min(3,Math.floor(a*4));
  if(step>m.stage){
   m.stage=step;m.hit=false;
   if(b&&b.lives){
    const side=step%2===0?-1:1;
    f.x=b.x+side*68;f.y=b.y;f.face=-side;f.ground=b.ground;
   }
   f.vx=f.face*220;f.vy=0;f.inv=.35;
   spray(f.x,f.y-80,18,['#4ef3ff','#d97757','#b46bff',paper]);
   sound('cut');sound('whizz')
  }
 }
}

function jdStrike(f,b,m,dx,dy){
 if(b.inv)return;
 if(m.name==='jdCape'&&m.stage===2){
  const st=m.time-(m.slashAt||0);
  if(m.hit||st<.02||st>.24)return;
  hitWashers(f,f.x+f.face*64,f.y-82,76,68,f.face);
  if(mode==='training')lab.areas.push({x:f.x+f.face*64,y:f.y-82,w:76,h:68});
  if(dx>=-28&&dx<=148&&dy>=-155&&dy<=36){
   m.hit=true;
   impact(f,b,{name:'jdCape',damage:18,launch:true,lift:285,knockback:1.24,style:'heavy',sweet:true},f.face,b.y-78);
   shake=7;spray(b.x,b.y-78,22,['#4ef3ff','#b46bff',paper]);sound('cut');sound('slam')
  }
  return
 }
 if(m.name==='jdUlt'){
  if(m.hit||m.stage<1)return;
  if(Math.abs(b.x-f.x)<128&&Math.abs(b.y-f.y)<118){
   m.hit=true;
   const fin=m.stage>=3;
   impact(f,b,{name:'ult',damage:fin?14:6,launch:fin,stun:.38,lift:fin?335:85,knockback:fin?1.32:.35,sweet:fin},f.face,b.y-76);
   shake=fin?8:4;spray(b.x,b.y-76,fin?26:12,['#4ef3ff','#d97757',paper]);sound(fin?'crush':'cut')
  }
 }
}

function jdShot(s,b,dt){
 const f=s.owner,t=s.time;
 if(s.name==='jdHood'){
  // Billowing empty dark hoodie hovers in place then fades into shadow particles!
  s.y+=Math.sin(t*7)*14*dt;
  if(Math.random()<.22)sparks.push({x:s.x+(Math.random()-.5)*46,y:s.y-68,vx:(Math.random()-.5)*40,vy:-35,life:.25,col:'#9a4dff'});
  return t<.82
 }
 if(s.name==='claudeDrop'){
  // Exhausted Claude Code falls offscreen after stamina ran out!
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=760*dt;
  return t<1.4&&s.y<780
 }
 if(s.name==='jdPrompt'){
  s.x+=s.vx*dt;
  if(s.x<-280||s.x>920)return false;
  hitWashers(f,s.x,s.y,22,22,s.dir,s);
  if(b&&!b.inv&&Math.abs(b.x-s.x)<28+bodyWidth(b)&&s.y+22>=b.y-hurtHeight(b)&&s.y-22<=b.y){
   impact(f,b,{name:'jdPrompt',damage:9,launch:false,stun:.28,lift:110,knockback:.5},s.dir,s.y);
   spray(s.x,s.y,14,['#d97757','#ffd199',paper]);sound('open');return false
  }
  return t<1.05
 }
 if(s.name==='jdPearl'){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=660*dt;
  if(s.x<-300||s.x>940||s.y>760)return false;
  if(Math.random()<.4)sparks.push({x:s.x,y:s.y,vx:(Math.random()-.5)*45,vy:(Math.random()-.5)*45,life:.24,col:'#9a4dff'});
  hitWashers(f,s.x,s.y,20,20,s.dir,s);
  if(b&&!b.inv&&Math.abs(b.x-s.x)<26+bodyWidth(b)&&s.y+20>=b.y-hurtHeight(b)&&s.y-20<=b.y){
   // Ender Pearl hit: teleport José Daniel right beside the opponent for a surprise long-leg kick!
   const [dl,dr]=decks[0];
   f.x=Math.max(dl+24,Math.min(dr-24,b.x-s.dir*56));
   f.y=b.y;f.face=s.dir;f.ground=b.ground;f.vx=s.dir*140;f.vy=-60;
   f.move={name:'cross',time:.06,duration:.30,damage:12,launch:true,lift:210,hit:true};
   impact(f,b,{name:'jdPearl',damage:12,launch:true,lift:225,knockback:.86,style:'normal'},s.dir,b.y-75);
   spray(b.x,b.y-75,20,['#4ef3ff','#8d42ff',paper]);
   notice(f,'ENDER TP!',.65);sound('shatter');sound('slap');
   return false
  }
  if(s.vy>0&&decks.some(([dl,dr,dh])=>s.x>=dl&&s.x<=dr&&s.y+12>=dh&&s.y-12<=dh)){
   spray(s.x,s.y,14,['#4ef3ff','#8d42ff']);sound('clink');return false
  }
  return t<1.6
 }
 return false
}

function drawJdShot(s){
 const t=s.time;
 if(s.name==='jdHood'){
  const raw=jdSheets[1];if(!raw.naturalWidth)return;
  const prevSkin=_drawSkin;_drawSkin=s.owner?.skin||0;
  const img=skinSheet(raw,14);_drawSkin=prevSkin;
  const [sx,sy,w,ch,piv]=jdExtrasCells[2];
  const sRatio=raw.naturalWidth/1024;
  const k=134/ch;
  const fade=t>.52?Math.max(0,(.82-t)/.30):1;
  ctx.save();ctx.translate(s.x,s.y-16);ctx.scale(s.dir,1);
  ctx.globalAlpha=.92*fade;ctx.imageSmoothingEnabled=true;
  ctx.shadowColor='#7b5cff';ctx.shadowBlur=14;
  ctx.rotate(Math.sin(t*8)*.06);
  ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k);
  ctx.restore();return
 }
 if(s.name==='claudeDrop'){
  const img=jdSheets[1];if(!img.naturalWidth)return;
  const [sx,sy,w,ch,piv]=jdExtrasCells[1];
  const sRatio=img.naturalWidth/1024;
  const k=150/ch;
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(t*4*s.dir);ctx.scale(s.dir,1);
  ctx.globalAlpha=Math.max(0,1-t/1.4);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k);
  ctx.restore();return
 }
 if(s.name==='jdPrompt'){
  ctx.save();
  ctx.shadowColor='#d97757';ctx.shadowBlur=12;
  drawClaudeSpark(s.x,s.y,17,t,'#d97757');
  line(ctx,s.x-s.dir*14,s.y,s.x-s.dir*42,s.y,'#ffd199',3);
  ctx.restore();return
 }
 if(s.name==='jdPearl'){
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(t*11);
  ctx.shadowColor='#4ef3ff';ctx.shadowBlur=12;
  oval(ctx,0,0,13,13,'#0e4a52');
  oval(ctx,0,0,10,10,'#17a89e');
  oval(ctx,-2,-2,5.5,5.5,'#7efcf0');
  oval(ctx,3,3,2.5,2.5,'#c77dff');
  ctx.restore()
 }
}
