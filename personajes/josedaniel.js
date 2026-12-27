'use strict';
const joseDaniel={
 id:14,name:'José Daniel',short:'J.Daniel',alias:'Dev 1,90m',
 speed:192,jump:456,hp:106,power:1,reach:12,scale2:162,scale3:214,hurtH:152,hurtLow:82,
 stats:[7,8,7,6,8,9,7],
 bio:['Mide 1,90m: patas largas + Espada de Diamante.','←→ Ender Pearl (re-pulsa o aterriza = TP). Centro: Comando (+Encantar).','↓ Capucha Dimensional (sin indicador). ↑ Claude Code (se cansa).'],
 moves:[
  ['jdPearl','Ender Pearl',.40,2.6,'whizz'],
  ['rescue','Claude Code',2.0,1,'jump'],
  ['jdPrompt','Comando',.38,1.8,'open'],
  ['jdCape','Capucha',.95,3.2,'whizz'],
  ['jdUlt','Deploy',1.55,0,'super'],
  ['taunt','200 OK',.92,2,'ok']
 ].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))
};

const jdSheets=[
 'personajes/jdbase.png',
 'personajes/jdextras.png',
 'personajes/jdanims.png',
 'personajes/jdcombat.png'
].map(src=>{const i=new Image();i.src=src;return i});

// Exact measured cells on 1024x1024 transparent atlases
// jdbase: 0 idle, 1 walk, 2 run, 3 crouch, 4 jab, 5 front kick, 6 high kick, 7 low sweep,
//         8 jump, 9 airF, 10 airB, 11 hurt, 12 hang, 13 sword thrust/lunge, 14 sword overhead two-handed, 15 glasses taunt
const jdBaseCells=[
 [74,10,107,240,123],[322,14,123,237,378],[553,26,161,225,668],[830,37,120,213,885],
 [50,274,175,231,113],[282,276,205,230,359],[535,270,210,236,618],[795,329,201,175,909],
 [69,527,128,218,118],[276,541,218,193,349],[527,538,223,200,663],[818,534,155,228,908],
 [76,776,93,238,116],[278,797,234,218,344],[566,771,132,247,625],[831,776,125,243,901]
];
// jdextras: 0 Claude flight happy, 1 Claude flight tired, 2 floating empty hoodie, 3 sword charged over shoulder (two-handed!)
const jdExtrasCells=[
 [103,25,342,463,248],[586,73,361,386,784],[48,583,416,337,237],[598,547,342,455,733]
];
// jdanims: 0 Toon Link two-handed downward sword plunge, 1 alt sprint, 2 reach/throw, 3 rising leap/pogo
const jdAnimsCells=[
 [146,46,212,437,248],[609,51,315,437,763],[54,569,427,429,219],[634,542,272,446,759]
];
// jdcombat: 0 knee chamber, 1 wide follow-through kick, 2 tucked midair spin, 3 alt walk stride
const jdCombatCells=[
 [125,36,254,460,258],[550,44,430,452,767],[108,549,270,389,265],[646,542,239,464,753]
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

function drawDiamondPixels(cx,cy,count,spread,t,enchanted=false){
 for(let i=0;i<count;i++){
  const ang=i*2.3+t*7,dist=((i*17+t*80)%spread);
  const px=cx+Math.cos(ang)*dist,py=cy+Math.sin(ang)*dist;
  rect(ctx,px-2.5,py-2.5,5,5,i%3===0?paper:enchanted?(i%2?'#c77dff':'#4ef3ff'):(i%2?'#4ef3ff':'#9a6bff'))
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

// Authentic 14x14 pixel-art Minecraft Ender Pearl bitmap!
let _jdPearlCanvas=null;
function getJdPearlCanvas(){
 if(_jdPearlCanvas)return _jdPearlCanvas;
 const c=document.createElement('canvas');c.width=14;c.height=14;
 const g=c.getContext('2d');
 const pal={
  '.':null,'k':'#061c1a','d':'#0a443c','m':'#137a6a','b':'#24c2a6','l':'#7efce5','w':'#ffffff','p':'#b46bff'
 };
 const rows=[
  '....kkkkkk....',
  '..kkddmmddkk..',
  '.kdmbbllbbmdk.',
  '.kmblwllbbmmk.',
  'kdmblwllbbbmdk',
  'kdmbllbbbbdmdk',
  'kmbbbbddbbbmkk',
  'kmbbbddddbbmmk',
  'kdmbbddmbbmddk',
  'kdmmbmmmmbmddk',
  '.kdmbbbbbmddk.',
  '.kddmmmmmmddk.',
  '..kkddddddkk..',
  '....kkkkkk....'
 ];
 for(let y=0;y<rows.length;y++){
  for(let x=0;x<rows[y].length;x++){
   const col=pal[rows[y][x]];
   if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}
  }
 }
 _jdPearlCanvas=c;
 return c
}

// Smash-style crescent slash ribbon aligned to José Daniel's real hand-held sword trajectory!
function drawSwordRibbon(cx,cy,rIn,rOut,a0,a1,cols,alpha=.85){
 if(Math.abs(a1-a0)<.03||alpha<=.02)return;
 const ccw=a1<a0;
 const midR=(rIn+rOut)*.5;
 ctx.save();
 ctx.globalAlpha=alpha*.42;ctx.fillStyle=cols[0];
 ctx.beginPath();ctx.arc(cx,cy,rOut+5,a0,a1,ccw);ctx.arc(cx,cy,Math.max(4,rIn-4),a1,a0,!ccw);ctx.closePath();ctx.fill();
 ctx.globalAlpha=alpha*.80;ctx.fillStyle=cols[1];
 ctx.beginPath();ctx.arc(cx,cy,rOut,a0,a1,ccw);ctx.arc(cx,cy,midR*.92,a1,a0,!ccw);ctx.closePath();ctx.fill();
 ctx.globalAlpha=alpha;ctx.fillStyle=cols[2];
 ctx.beginPath();ctx.arc(cx,cy,rOut,a0+(a1-a0)*.42,a1,ccw);ctx.arc(cx,cy,rOut-7,a1,a0+(a1-a0)*.42,!ccw);ctx.closePath();ctx.fill();
 ctx.restore()
}

// Consume Minecraft Sword Enchantment (gained by landing Neutral B: Comando!)
function jdApplyEnchant(f,m){
 if(!f||f.p.id!==14||!(f.jdEnchant>0))return m;
 f.jdEnchant=0;
 notice(f,'ESPADA ENCANTADA!',.7);
 sound('shatter');
 spray(f.x+f.face*46,f.y-88,18,['#c77dff','#4ef3ff',paper]);
 return {...m,damage:Math.round((m.damage||12)*1.25),knockback:(m.knockback??1)*1.15,sweet:true}
}

function jdHud(f,x){
 if(f.p.id!==14||!(f.jdEnchant>0))return;
 const pulse=.75+.25*Math.sin(elapsed*12);
 plaque(x+87,51,144,17,ink,'#c77dff');
 label('ENCANTADA '+Math.ceil(f.jdEnchant)+'S (+25%)',x+87,56,1,pulse>.85?paper:'#d9a6ff','center',1)
}

function jdSprite(x,y,scale,dir,pose,a,t,flash,f){
 // Completely invisible during Meta Knight-style Dimensional Cape teleport (ZERO visual indicator!)
 if(jdHidden(f))return;

 const h=scale===2?162:scale===3?214:scale===1?62:scale;
 const kBase=h/240;
 const enchanted=!!(f?.jdEnchant>0);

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
   ctx.save();ctx.globalAlpha=.45;
   oval(ctx,0,-12,48,10,'#d97757');
   ctx.restore()
  }
  drawWithFlash(flash,()=>ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k));
  const rem=Math.max(0,1-m.time/1.92);
  ctx.scale(dir,1);
  rect(ctx,-30,8,60,7,ink);
  rect(ctx,-28,10,56*rem,3,tired?'#ff4757':'#d97757');
  ctx.restore();return
 }

 let sheetIdx=0,cellIdx=0,dx=0,dy=0,tilt=0,sxScale=1,syScale=1,shearX=0,scaleMul=1;
 let heavyInfo=null,swordArc=null,kickArc=null,ghostTrail=false,handOrb=null,airRing=0,ultStage=null;

 const easeOut=u=>1-Math.pow(1-saturate(u),3);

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
  if(wStep===2){sheetIdx=3;cellIdx=3;scaleMul=.99}
  else{sheetIdx=0;cellIdx=[1,0,1,0][wStep]}
  const stride=Math.sin(ph*Math.PI*2);
  dy=-Math.abs(stride)*4.5;
  shearX=.045+.04*stride;
  syScale=1+.024*Math.abs(stride);
  sxScale=1-.014*Math.abs(stride);
  break
 }
 case 'run':{
  const ph=((a||0)%1+1)%1;
  const wStep=Math.floor(ph*4)%4;
  if(wStep===1){sheetIdx=2;cellIdx=1;scaleMul=1.01}
  else if(wStep===2){sheetIdx=3;cellIdx=3;scaleMul=1.00}
  else{sheetIdx=0;cellIdx=wStep===0?2:1}
  const stride=Math.sin(ph*Math.PI*2);
  dy=-Math.abs(stride)*8.5-1.5;
  shearX=.12+.055*stride;
  tilt=.038*stride;
  syScale=1+.038*Math.abs(stride);
  sxScale=1-.022*Math.abs(stride);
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
  if(a>.25&&a<.75){sheetIdx=3;cellIdx=2;scaleMul=.90}else{cellIdx=3}
  tilt=.22*p;shearX=.16*p;dx=8*p;ghostTrail=p>.35;break
 }
 case 'jab':{
  if(a<.12){cellIdx=3;dx=-5*(a/.12);syScale=.95;sxScale=1.04;shearX=-.07}
  else if(a<.22){sheetIdx=3;cellIdx=0;scaleMul=.99;dx=-2;syScale=.97;shearX=-.04}
  else if(a<.64){
   const u=(a-.22)/.42,p=Math.sin(Math.PI*u);
   cellIdx=4;dx=14*p+4;sxScale=1+.08*p;syScale=1-.03*p;shearX=.09*p;
   if(u<.75)kickArc={kind:'jab',u:u/.75,fade:1-u*.75}
  }else if(a<.84){
   const r=(a-.64)/.20;sheetIdx=2;cellIdx=2;scaleMul=.98;dx=9*(1-r);shearX=.06*(1-r)
  }else{
   const r=(a-.84)/.16;cellIdx=0;dx=3*(1-r)
  }
  break
 }
 case 'cross':case 'dashHit':{
  if(a<.10){cellIdx=3;dx=-7*(a/.10);syScale=.92;sxScale=1.06;shearX=-.11}
  else if(a<.22){sheetIdx=3;cellIdx=0;scaleMul=1.00;dx=-2;dy=-3;syScale=1.02;shearX=-.05}
  else if(a<.64){
   const u=(a-.22)/.42,p=Math.sin(Math.PI*u);
   cellIdx=5;dx=18*p+5;dy=-4*p;sxScale=1+.11*p;syScale=1-.03*p;shearX=.10*p;
   if(u<.80)kickArc={kind:'front',u:u/.80,fade:1-u*.72}
  }else if(a<.84){
   const r=(a-.64)/.20;sheetIdx=3;cellIdx=1;scaleMul=1.00;dx=10*(1-r);shearX=.06*(1-r)
  }else{
   const r=(a-.84)/.16;cellIdx=3;dx=4*(1-r);syScale=.96+.04*r
  }
  break
 }
 case 'hook':{
  if(a<.16){sheetIdx=3;cellIdx=0;scaleMul=1.00;dx=-7*(a/.16);dy=-2;syScale=.95;shearX=-.11}
  else if(a<.28){cellIdx=5;dx=6;dy=-5;sxScale=1.05;shearX=.04}
  else if(a<.66){
   const u=(a-.28)/.38,p=Math.sin(Math.PI*u);
   cellIdx=6;dx=16*p+4;dy=-12*p;sxScale=1+.09*p;syScale=1+.06*p;tilt=-.08*p;
   if(u<.82)kickArc={kind:'high',u:u/.82,fade:1-u*.72}
  }else if(a<.85){
   const r=(a-.66)/.19;sheetIdx=3;cellIdx=1;scaleMul=1.00;dx=9*(1-r);dy=-4*(1-r);shearX=.05*(1-r)
  }else{
   const r=(a-.85)/.15;cellIdx=3;dx=4*(1-r);syScale=.95+.05*r
  }
  break
 }
 case 'rise':{
  // Up Tilt: Real two-handed Diamond Sword sprites ONLY (zero floating prop!):
  // 1) jdextras[3] coiled over shoulder -> 2) jdbase[14] overhead two-handed cleave -> 3) jdbase[13] forward follow-through!
  if(a<.18){
   const w=a/.18;
   sheetIdx=1;cellIdx=3;scaleMul=1.04;
   dx=-8*w;dy=4*w;syScale=1-.09*w;sxScale=1+.07*w;shearX=-.11*w;tilt=-.06*w;
  }else if(a<.62){
   const u=(a-.18)/.44,sw=easeOut(u),p=Math.sin(Math.PI*u);
   sheetIdx=0;cellIdx=14;
   dx=-4+14*sw;dy=-14*p;syScale=1+.09*p;sxScale=1-.03*p;tilt=-.15+sw*.30;shearX=-.06+sw*.14;
   const aStart=-2.65,aEnd=.25,ang=aStart+(aEnd-aStart)*sw;
   swordArc={kind:'ribbon',cx:dx+14,cy:-112+dy*.5,rIn:42,rOut:116,a0:Math.max(aStart,ang-1.65),a1:ang,fade:1-u*.45};
  }else if(a<.84){
   const u=(a-.62)/.22;
   sheetIdx=0;cellIdx=13;
   dx=14*(1-u*.3);dy=-4*(1-u);tilt=.10*(1-u);shearX=.08*(1-u);
  }else{
   const r=(a-.84)/.16;cellIdx=0;dx=5*(1-r)
  }
  break
 }
 case 'lowKick':{
  if(a<.12){cellIdx=3;syScale=.88;sxScale=1.08;dx=-5}
  else if(a<.22){sheetIdx=3;cellIdx=0;scaleMul=.96;dy=6;syScale=.90;dx=2}
  else if(a<.68){
   const u=(a-.22)/.46,p=Math.sin(Math.PI*u);
   cellIdx=7;dx=17*p+4;syScale=.94+.04*p;sxScale=1+.10*p;
   if(u<.78)kickArc={kind:'low',u:u/.78,fade:1-u*.72}
  }else if(a<.86){
   const r=(a-.68)/.18;sheetIdx=3;cellIdx=1;scaleMul=.96;dx=8*(1-r);syScale=.92+.06*r
  }else{
   const r=(a-.86)/.14;cellIdx=3;dx=3*(1-r)
  }
  break
 }
 case 'jump':{
  const riseV=f?saturate(-f.vy/460):.6;
  cellIdx=8;syScale=1+.08*riseV;sxScale=1-.06*riseV;tilt=-.05*riseV;break
 }
 case 'doubleJump':{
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
  // Up Air: Real sword-in-hand sequence: jdextras[3] windup -> jdbase[14] overhead sweep -> jdbase[13] finish!
  if(a<.17){
   const w=a/.17;sheetIdx=1;cellIdx=3;scaleMul=1.03;syScale=.93;sxScale=1.06;tilt=-.16*w;
  }else if(a<.66){
   const u=(a-.17)/.49,sw=easeOut(u),p=Math.sin(Math.PI*u);
   sheetIdx=0;cellIdx=14;
   dy=-12*p;syScale=1+.08*p;tilt=-.18+sw*.34;
   const aStart=-2.70,aEnd=.32,ang=aStart+(aEnd-aStart)*sw;
   swordArc={kind:'ribbon',cx:14,cy:-116+dy*.5,rIn:44,rOut:120,a0:Math.max(aStart,ang-1.75),a1:ang,fade:1-u*.45};
  }else if(a<.84){
   const u=(a-.66)/.18;sheetIdx=0;cellIdx=13;dx=8*(1-u);tilt=.12*(1-u);
  }else{
   cellIdx=8
  }
  break
 }
 case 'aerial1':case 'air':{
  if(a<.16){sheetIdx=3;cellIdx=2;scaleMul=.92;dx=-6*(a/.16);tilt=-.10}
  else if(a<.70){
   const u=(a-.16)/.54,p=Math.sin(Math.PI*u);
   cellIdx=9;dx=14*p;sxScale=1+.09*p;tilt=.07*p;
   if(u<.78)kickArc={kind:'airF',u:u/.78,fade:1-u*.72}
  }else if(a<.88){
   sheetIdx=3;cellIdx=1;scaleMul=.96;dx=6*(1-(a-.70)/.18)
  }else{cellIdx=8}
  break
 }
 case 'aerial2':{
  if(a<.16){sheetIdx=3;cellIdx=2;scaleMul=.92;dx=6*(a/.16);tilt=.10}
  else if(a<.70){
   const u=(a-.16)/.54,p=Math.sin(Math.PI*u);
   cellIdx=10;dx=-15*p;sxScale=1+.09*p;tilt=-.09*p;
   if(u<.78)kickArc={kind:'airB',u:u/.78,fade:1-u*.72}
  }else if(a<.88){
   sheetIdx=3;cellIdx=1;scaleMul=.96;dx=-6*(1-(a-.70)/.18)
  }else{cellIdx=8}
  break
 }
 case 'aerial3':{
  // TRUE TOON LINK DOWN AIR (100% real hand-held sword sprites!):
  // 1) Brief stall raising sword overhead (jdbase[14]) -> 2) Vertical two-handed plunge (jdanims[0]) -> 3) Pogo bounce leap (jdanims[3])!
  const m=f?.move;
  if(m?.bounced){
   const rb=saturate((m.time-(m.bounceAt||0))/.24);
   sheetIdx=2;cellIdx=3;scaleMul=1.01;
   const pop=Math.sin(Math.PI*rb);
   syScale=1+.13*(1-rb);sxScale=1-.08*(1-rb);
   dy=-14*pop;tilt=-.12*(1-rb);
   airRing=Math.max(.02,rb);
   swordArc={kind:'pogoBounce',u:rb,range:86,fade:1-rb};
  }else if((m?m.time:a*.66)<.11){
   const st=saturate((m?m.time:a*.66)/.11);
   sheetIdx=0;cellIdx=14;
   dy=-14*st;syScale=.95+.08*st;sxScale=1.04-.04*st;tilt=-.16*(1-st);
  }else if(a<.92){
   const u=saturate(((m?m.time:a*.66)-.11)/.50);
   const vib=Math.sin(t*56)*1.3;
   sheetIdx=2;cellIdx=0;scaleMul=1.16;
   dx=vib;dy=28;syScale=1.06;sxScale=.95;tilt=0;
   ghostTrail=true;
   swordArc={kind:'downThrust',u,range:128,fade:1-u*.2};
  }else{
   const r=(a-.92)/.08;cellIdx=8;dy=4*(1-r);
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
  if(a<.14){sheetIdx=3;cellIdx=0;scaleMul=.99;dx=-8*(a/.14);shearX=-.09}
  else if(a<.30){
   const w=(a-.14)/.16;
   sheetIdx=2;cellIdx=2;scaleMul=.99;
   dx=-6*(1-w);syScale=.95+.04*w;shearX=-.06*(1-w);
   handOrb={kind:pose==='jdPearl'?'pearl':'prompt',q:w}
  }else if(a<.80){
   const u=(a-.30)/.50,p=Math.sin(Math.PI*u);
   sheetIdx=2;cellIdx=2;scaleMul=.99;
   dx=15*p+5;sxScale=1+.09*p;shearX=.10*p;
  }else{
   const r=(a-.80)/.20;cellIdx=0;dx=5*(1-r)
  }
  break
 }
 case 'jdCape':{
  const st=f?.move?.stage??0;
  if(st===0){
   const v=saturate(a*9);
   cellIdx=3;shearX=.14*v;syScale=1-.14*v;sxScale=1-.12*v;
  }else{
   // Real sword-in-hand reappearance slash: jdextras[3] -> jdbase[14] -> jdbase[13]!
   const slashT=f?.move?.slashAt!=null?saturate((f.move.time-f.move.slashAt)/.34):a;
   const sw=easeOut(saturate(slashT/.68));
   if(slashT<.16){sheetIdx=1;cellIdx=3;scaleMul=1.06;dx=-10;shearX=-.14;tilt=-.08}
   else if(slashT<.38){sheetIdx=0;cellIdx=14;dx=8*sw;dy=-8*sw;shearX=.06;tilt=-.10+sw*.25}
   else if(slashT<.84){sheetIdx=0;cellIdx=13;dx=22*sw;sxScale=1+.10*(1-slashT);shearX=.14*(1-slashT*.5);tilt=.08}
   else{cellIdx=0;dx=10*(1-(slashT-.84)/.16)}
   ghostTrail=slashT<.68;
   const aStart=-2.45,aEnd=1.05,ang=aStart+(aEnd-aStart)*sw;
   if(slashT<.78)swordArc={kind:'ribbon',cape:true,cx:dx+26,cy:-96,rIn:42,rOut:132,a0:Math.max(aStart,ang-1.85),a1:ang,fade:1-slashT*.85};
  }
  break
 }
 case 'jdUlt':{
  const m=f?.move,st=m?.stage??0;
  ultStage={st,caught:m?.caught!=null,t:m?.time||0,cinT:m?.cinStart!=null?m.time-m.cinStart:0};
  if(st===0){
   // Opening forward dash: crouched blade-forward lunge (jdbase[13]) — if it misses, it stops!
   const u=saturate((m?.time||0)/.28);
   sheetIdx=0;cellIdx=13;
   dx=18*Math.sin(Math.PI*u)+8;shearX=.18;sxScale=1.08;syScale=.94;ghostTrail=true;
   swordArc={kind:'dashLance',u,fade:1-u*.35};
  }else if(st===1){
   const u=saturate((ultStage.cinT-.06)/.26),sw=easeOut(u);
   sheetIdx=0;cellIdx=14;dx=-6+20*sw;shearX=.12*sw;tilt=-.12+sw*.24;ghostTrail=true;
   const ang=-2.55+3.55*sw;
   swordArc={kind:'ribbon',cape:true,cx:dx+22,cy:-98,rIn:40,rOut:136,a0:Math.max(-2.55,ang-1.8),a1:ang,fade:.95};
  }else if(st===2){
   const u=saturate((ultStage.cinT-.34)/.26),sw=easeOut(u);
   sheetIdx=0;cellIdx=13;dx=24*sw;shearX=.16*sw;sxScale=1.08;ghostTrail=true;
   const ang=1.25-3.45*sw;
   swordArc={kind:'ribbon',cape:true,cx:dx+24,cy:-92,rIn:40,rOut:136,a0:Math.min(1.25,ang+1.8),a1:ang,fade:.95};
  }else if(st===3){
   const u=saturate((ultStage.cinT-.62)/.26);
   sheetIdx=2;cellIdx=0;scaleMul=1.18;dy=18*u;ghostTrail=true;
   swordArc={kind:'downThrust',u,range:132,fade:.95};
  }else{
   // Finale: triumphant 200 OK landing pose while Claude Code slams the target!
   sheetIdx=0;cellIdx=15;syScale=1.05;dx=0;
  }
  break
 }
 case 'taunt':case 'win':
  cellIdx=15;dy=-Math.abs(Math.sin(t*6.5))*4;syScale=1+.025*Math.sin(t*6.5);break;
 case 'lose':cellIdx=11;break;
 case 'grab':
  if(a<.35){sheetIdx=3;cellIdx=0;scaleMul=.99;dx=4}
  else if(a<.75){sheetIdx=2;cellIdx=2;scaleMul=.99;dx=10}
  else{cellIdx=5;dx=6}
  break;
 case 'charge':{
  // Real two-handed over-the-shoulder Diamond Sword charge sprite (jdextras[3]) — ZERO floating sword!
  const k=heavyIndex(f?.chargeDir||'side'),q=saturate(a);
  const vib=Math.sin(t*(48+q*42))*(.014+.022*q);
  const pulse=Math.sin(t*14)*.022*(.4+q);
  sheetIdx=1;cellIdx=3;scaleMul=1.06;
  if(k===1){
   dx=Math.sin(t*72)*2*q;dy=7*q;syScale=.94-.11*q+pulse;sxScale=1.04+.08*q;shearX=-.06-.05*q+vib;
  }else if(k===2){
   dx=-5*q+Math.sin(t*72)*2*q;dy=11*q;syScale=.88-.10*q+pulse;sxScale=1.07+.07*q;shearX=-.10-.06*q+vib;tilt=.09*q;
  }else{
   dx=-10*q+Math.sin(t*72)*2.2*q;dy=3*q;syScale=.95-.07*q+pulse;sxScale=1.03+.06*q;shearX=-.10-.09*q+vib;tilt=-.05*q;
  }
  heavyInfo={mode:'charge',k,q};
  break
 }
 case 'powerHit':{
  // 100% REAL HAND-HELD DIAMOND SWORD HEAVIES (jdextras[3] -> jdbase[14] -> jdbase[13]):
  const m=f?.move,k=m?.k??0,q=m?.charge??0;
  const u=m?((m.time-m.start)/(m.active||.13)):(a<.2?-.5:(a-.2)/.5);
  const tail=m?saturate((m.time-m.start-m.active)/Math.max(.01,m.duration-m.start-m.active)):saturate((a-.7)/.3);
  const sLen=106+q*18;
  if(u<0){
   // Coiled back gripping sword at shoulder (jdextras[3])
   sheetIdx=1;cellIdx=3;scaleMul=1.06;
   dx=k===0?-14:k===2?-8:-5;dy=k===2?10:4;
   syScale=.89;sxScale=1.09;shearX=-.15;tilt=k===2?.08:-.09;
  }else if(tail<.68){
   const prog=saturate(u*.72+tail*.45),sw=easeOut(prog),arc=4*saturate(u)*(1-saturate(u));
   ghostTrail=tail<.32;
   if(k===1){
    // UP HEAVY (Corte Ender): leaps into two-handed overhead cleave (jdbase[14]) -> finish (jdbase[13])
    sheetIdx=0;cellIdx=prog<.72?14:13;
    dx=-4+18*sw;dy=-18*Math.sin(Math.PI*Math.min(1,prog*1.1));
    syScale=1+.11*arc;tilt=-.18+sw*.32;shearX=-.08+sw*.16;
    const a0=-2.80,a1=.38,ang=a0+(a1-a0)*sw;
    swordArc={kind:'ribbon',cx:dx+16,cy:-112+dy*.5,rIn:44,rOut:sLen+22,a0:Math.max(a0,ang-1.95),a1:ang,fade:Math.max(0,1-tail*1.5)};
   }else if(k===2){
    // DOWN HEAVY (Barrido Diamante): deep low lunge tilting real sword sprite down along the ground!
    sheetIdx=0;cellIdx=13;
    dx=-4+24*sw;dy=14+4*arc;
    sxScale=1.04+.10*arc;syScale=.86;shearX=.10+.14*sw;tilt=.26;
    const a0=2.35,a1=-.18,ang=a0+(a1-a0)*sw;
    swordArc={kind:'ribbon',cx:dx+28,cy:-38,rIn:34,rOut:sLen+16,a0:Math.min(a0,ang+1.75),a1:ang,fade:Math.max(0,1-tail*1.5)};
   }else{
    // SIDE HEAVY (Tajo Diamante): overhead snap (jdbase[14]) -> explosive forward thrust/cleave (jdbase[13])!
    sheetIdx=0;cellIdx=prog<.26?14:13;
    dx=-10+32*sw;dy=-3*arc;
    sxScale=1+.13*arc;shearX=-.10+.24*sw;tilt=prog<.26?-.12:.08*sw;
    const a0=-2.50,a1=1.02,ang=a0+(a1-a0)*sw;
    swordArc={kind:'ribbon',cx:dx+32,cy:-94,rIn:44,rOut:sLen+24,a0:Math.max(a0,ang-1.95),a1:ang,fade:Math.max(0,1-tail*1.5)};
   }
  }else{
   const r=(tail-.68)/.32;
   sheetIdx=0;cellIdx=r>.55?0:13;dx=12*(1-r);shearX=.10*(1-r);syScale=.96+.04*r;
  }
  heavyInfo={mode:'hit',k,q,u,tail,range:m?.range||140};
  break
 }
 default:cellIdx=0
 }

 const raw=jdSheets[sheetIdx];if(!raw.naturalWidth)return;
 const img=skinSheet(raw,14);
 const cells=sheetIdx===0?jdBaseCells:sheetIdx===1?jdExtrasCells:sheetIdx===2?jdAnimsCells:jdCombatCells;
 const [sx,sy,w,ch,piv]=cells[cellIdx]||jdBaseCells[0];
 const sRatio=raw.naturalWidth/1024;
 const k=sheetIdx===0?kBase:sheetIdx===1?(h*scaleMul)/ch:(h*scaleMul)/ch;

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

 // Persistent purple/cyan Minecraft Enchantment glint around José Daniel when Comando empowered his blade!
 if(enchanted&&scale===2){
  ctx.save();
  ctx.globalAlpha=.45+.22*Math.sin(t*14);
  drawDiamondPixels(0,-h*.54,5,52,t,true);
  ctx.restore()
 }

 // Diamond + Minecraft enchantment charge aura behind José Daniel!
 if(heavyInfo?.mode==='charge'){
  const {k:hk,q}=heavyInfo;
  const cy=-h*(hk===2?.34:.54),cx=hk===0?-20:0;
  ctx.save();
  for(let j=0;j<10;j++){
   const p=(j*.1+t*(1+q*1.1))%1,ang=j*2.4+t*2.4,dist=(1-p)*66+16;
   ctx.globalAlpha=p*(.55+.45*q);
   const col=q>=.98?paper:j%2?'#4ef3ff':'#b46bff';
   line(ctx,cx+Math.cos(ang)*dist,cy+Math.sin(ang)*dist,cx+Math.cos(ang)*(dist+13),cy+Math.sin(ang)*(dist+13),col,3)
  }
  ctx.globalAlpha=.88;
  ctx.strokeStyle=q>=.98?paper:enchanted?'#c77dff':'#4ef3ff';ctx.lineWidth=3.2;
  ctx.beginPath();ctx.arc(0,cy,h*.54+Math.sin(t*18)*2,-1.57,6.28*q-1.57);ctx.stroke();
  drawDiamondPixels(10,-h*.68,6,48,t,enchanted);
  ctx.restore()
 }

 // Terminal code-rain aura during active DEPLOY DIAMANTE! cinematic (only after opening dash connects!)
 if(ultStage?.caught&&ultStage.st>=1){
  ctx.save();
  ctx.scale(dir,1);
  ctx.globalAlpha=.72;
  plaque(0,-h-30,152,22,ink,'#5ef278');
  label(ultStage.st>=4?'$ 200 OK — DEPLOYED!':'$ deploy --prod ...',0,-h-23,1,'#5ef278','center',1);
  ctx.restore()
 }

 // Draw Smash-style crescent ribbon behind/around the real hand-held sword swing!
 if(swordArc&&swordArc.kind==='ribbon'){
  const {fade=1}=swordArc;
  const cols=swordArc.cape||enchanted?['#b46bff','#4ef3ff',paper]:['#17c5d8','#4ef3ff',paper];
  drawSwordRibbon(swordArc.cx,swordArc.cy,swordArc.rIn,swordArc.rOut,swordArc.a0,swordArc.a1,cols,.86*fade);
  const tipX=swordArc.cx+Math.cos(swordArc.a1)*swordArc.rOut;
  const tipY=swordArc.cy+Math.sin(swordArc.a1)*swordArc.rOut;
  drawDiamondPixels(tipX,tipY,6,34,t,enchanted)
 }

 // Subtle cyan/purple speed-afterimage during Cape slash, Ult, Heavy, and Evade!
 if(ghostTrail){
  ctx.save();
  ctx.globalAlpha=.28;
  ctx.translate(dx-18,dy);
  ctx.transform(sxScale,0,shearX,syScale,0,0);
  if(tilt)ctx.rotate(tilt);
  ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k);
  ctx.restore()
 }

 ctx.save();
 ctx.translate(dx,dy);
 ctx.transform(sxScale,0,shearX,syScale,0,0);
 if(tilt)ctx.rotate(tilt);
 if(enchanted&&(pose==='powerHit'||pose==='charge'||pose==='rise'||pose==='aerial0'||pose==='aerial3'||pose==='jdCape')){
  ctx.shadowColor='#c77dff';ctx.shadowBlur=12;
 }
 const chargeFlash=heavyInfo?.mode==='charge'&&heavyInfo.q>=.97&&Math.sin(t*36)>.2;
 const strikeFlash=heavyInfo?.mode==='hit'&&heavyInfo.u>=0&&heavyInfo.u<.28;
 drawWithFlash(flash||chargeFlash||strikeFlash,()=>ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k),chargeFlash?.45:.9);
 ctx.restore();

 // Glowing Ender Pearl / Claude Terminal chip in outstretched hand during throw windup!
 if(handOrb){
  const hx=78,hy=-104,r=7+handOrb.q*5;
  ctx.save();
  if(handOrb.kind==='pearl'){
   const pc=getJdPearlCanvas();
   ctx.shadowColor='#4ef3ff';ctx.shadowBlur=10;
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(pc,hx-r,hy-r,r*2,r*2);
  }else{
   ctx.shadowColor='#d97757';ctx.shadowBlur=10;
   rect(ctx,hx-12,hy-8,24,16,'#181c30');
   rect(ctx,hx-10,hy-6,20,12,'#d97757');
   drawClaudeSpark(hx,hy,r*.9,t,paper);
  }
  ctx.restore()
 }

 // Opening dash lance wind-cone during DEPLOY DIAMANTE! stage 0
 if(swordArc?.kind==='dashLance'){
  ctx.save();ctx.globalAlpha=.85*swordArc.fade;
  ctx.fillStyle='#4ef3ff55';
  ctx.beginPath();ctx.moveTo(124,-92);ctx.lineTo(-10,-128);ctx.lineTo(14,-92);ctx.lineTo(-10,-56);ctx.closePath();ctx.fill();
  line(ctx,40,-92,138,-92,paper,4);
  line(ctx,10,-110,118,-98,'#4ef3ff',3);
  line(ctx,10,-74,118,-86,'#b46bff',3);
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

 // Toon Link dive aura & pogo bounce ring centered on jdanims[0]'s real downward Diamond Sword!
 if(swordArc){
  const {kind,u=0,fade=1}=swordArc;
  if(kind==='downThrust'){
   ctx.save();ctx.globalAlpha=.88*fade;ctx.lineCap='round';
   const bx=15,topY=-145,botY=40+Math.sin(t*40)*4;
   for(let j=0;j<4;j++){
    const lx=(j-1.5)*22,off=(t*320+j*41)%70;
    line(ctx,bx+lx-8,topY+off,bx+lx-8,topY+off+58,j%2?(enchanted?'#c77dff':'#4ef3ff'):paper,j%2?3:2);
   }
   ctx.fillStyle=enchanted?'#c77dff48':'#4ef3ff40';
   ctx.beginPath();ctx.moveTo(bx-18,-24);ctx.lineTo(bx,botY+16);ctx.lineTo(bx+18,-24);ctx.closePath();ctx.fill();
   ctx.strokeStyle=paper;ctx.lineWidth=2.8;
   ctx.beginPath();ctx.moveTo(bx-14,botY-18);ctx.lineTo(bx,botY+12);ctx.lineTo(bx+14,botY-18);ctx.stroke();
   drawDiamondPixels(bx,botY,6,24,t,enchanted);
   ctx.restore()
  }else if(kind==='pogoBounce'){
   ctx.save();ctx.globalAlpha=.9*fade;
   ctx.strokeStyle=enchanted?'#c77dff':'#4ef3ff';ctx.lineWidth=4.5*(1-u)+1;
   ctx.beginPath();ctx.ellipse(4,16+u*18,26+u*48,8+u*10,0,0,Math.PI*2);ctx.stroke();
   drawDiamondPixels(4,18,7,36,t,enchanted);
   ctx.restore()
  }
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
  duration:[.38,.34,.37,.66][row],
  damage:[13,12,14,16][row],
  launch:true,spike:row===3,
  lift:[355,175,215,205][row],
  knockback:[.94,.84,1.08,1.18][row],
  style:row===0?'rise':row===3?'dive':'normal',
  bounced:false,bounceAt:0
 };
 if(row===3)f.vy=Math.min(f.vy,-65);
 f.chain=0;sound(row===0||row===3?'cut':'whizz')
}

function jdDiveLand(f,deck){
 const h=deck[2];
 spray(f.x,h-6,18,['#4ef3ff','#b46bff',paper]);
 shake=4;sound('slam');sound('clink');f.land=.20;
 for(const e of players){
  if(!enemies(f,e)||e.inv)continue;
  if(Math.abs(e.x-f.x)<76&&Math.abs(e.y-h)<56){
   impact(f,e,{name:'diveLand',damage:7,launch:true,lift:205,knockback:.72,style:'normal'},Math.sign(e.x-f.x)||f.face,h-36)
  }
 }
}

function jdAirHit(f,b,m){
 if(m.hit||m.bounced)return;
 const k=m.row,dir=k===2?-f.face:f.face;
 if(k===3){if(m.time<.11||f.phase>.92)return}
 else if(f.phase<.16||f.phase>.74)return;
 const [dx,dy,rx,ry]=[[16,-142,56,56],[82,-82,56,34],[-84,-82,56,34],[4,20,42,60]][k];
 const cx=f.x+dx*f.face,cy=f.y+dy;
 const hitW=hitWashers(f,cx,cy,rx,ry,dir);
 if(mode==='training')lab.areas.push({x:cx,y:cy,w:rx,h:ry});
 if(k===3&&hitW){
  m.hit=true;m.bounced=true;m.bounceAt=m.time;m.duration=m.time+.24;
  f.vy=-485;f.vx*=.84;f.jumps=Math.max(f.jumps,1);f.ground=null;
  spray(cx,cy+18,16,['#4ef3ff',paper,'#b46bff']);sound('clink');sound('jump');return
 }
 if(!b||b.inv)return;
 if(Math.abs(b.x-cx)<=rx+bodyWidth(b)&&b.y>=cy-ry&&b.y-hurtHeight(b)<=cy+ry){
  m.hit=true;
  const hitMove=(k===0||k===3)?jdApplyEnchant(f,m):m;
  impact(f,b,hitMove,dir,cy);
  if(k===3){
   m.bounced=true;m.bounceAt=m.time;m.duration=m.time+.24;
   f.vy=-495;f.vx*=.82;f.jumps=Math.max(f.jumps,1);f.ground=null;
   spray(cx,cy+22,20,['#4ef3ff',paper,'#b46bff']);
   sound('clink');sound('cut');sound('jump')
  }else if(k===0)spray(cx,cy,10,['#4ef3ff',paper,'#b46bff'])
 }
}

// Re-pressing Side Special while José Daniel's Ender Pearl is mid-flight warps straight to it!
function jdPearlTeleport(f){
 const idx=shots.findIndex(s=>s.owner===f&&s.name==='jdPearl');
 if(idx<0)return false;
 const s=shots[idx];
 shots.splice(idx,1);
 const [dl,dr]=decks[0];
 spray(f.x,f.y-70,12,['#8d42ff','#4ef3ff']);
 f.x=Math.max(dl-120,Math.min(dr+120,s.x));
 f.y=Math.max(-180,Math.min(300,s.y));
 f.ground=null;f.vx=s.dir*150;f.vy=-165;f.inv=Math.max(f.inv,.16);
 f.move=null;f.cd[0]=Math.max(f.cd[0],1.6);
 spray(f.x,f.y-60,20,['#4ef3ff','#8d42ff',paper]);
 notice(f,'TP PERLA!',.6);sound('shatter');sound('whizz');
 return true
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

 if(t>.18&&(down||(!cpu&&f.queue.some(q=>[4,5].includes(q.n))))){
  f.move=null;f.vy=down?140:-95;sound('whizz');return
 }

 const tired=t>=1.22;
 if(tired&&!m.tiredNotified){
  m.tiredNotified=true;
  notice(f,'CLAUDE CANSADO!',.75);sound('yawn')
 }
 if(t>=1.92&&!m.dropped){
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
  const sink=115+(t-1.22)*220;
  f.vy+=(sink-f.vy)*Math.min(1,dt*5);
  if(Math.random()<.28)sparks.push({x:f.x+(Math.random()-.5)*44,y:f.y-42,vx:(Math.random()-.5)*60,vy:-40,life:.25,col:'#7fd4ff'})
 }else{
  const targetVy=lift?-225:-30;
  f.vy+=(targetVy-f.vy)*Math.min(1,dt*6.5);
  if(Math.random()<.3)sparks.push({x:f.x-f.face*14+(Math.random()-.5)*24,y:f.y-6,vx:-f.face*40,vy:45+Math.random()*50,life:.26,col:Math.random()<.5?'#d97757':gold})
 }
}

const JD_CMDS=['> git push','> claude','> deploy','> npm run'];

function jdCast(f,b,m,a){
 if(m.name==='jdPrompt'){
  if(!m.stage&&a>=.30){
   m.stage=1;
   const cmd=JD_CMDS[Math.floor(Math.random()*JD_CMDS.length)];
   shots.push({
    name:'jdPrompt',owner:f,dir:f.face,cmd,
    x:f.x+f.face*54,y:f.y-92,vx:f.face*490,vy:0,time:0
   });
   spray(f.x+f.face*54,f.y-92,10,['#d97757','#5ef278',paper]);
   sound('open');sound('whizz')
  }
  return
 }

 if(m.name==='jdPearl'){
  if(!m.stage&&a>=.28){
   m.stage=1;
   shots.push({
    name:'jdPearl',owner:f,dir:f.face,
    x:f.x+f.face*46,y:f.y-96,vx:f.face*520,vy:-225,time:0
   });
   spray(f.x+f.face*46,f.y-96,10,['#4ef3ff','#8d42ff',paper]);
   sound('whizz')
  }
  return
 }

 if(m.name==='jdCape'){
  // Meta Knight Dimensional Cape:
  // stage 0: vanish & leave floating dark hoodie behind
  // stage 1: invisible movement (ZERO visual indicator!) for up to 0.44s (distance bounded by time!)
  // stage 2: reappear & execute sweeping Diamond Sword slash!
  if(m.stage===0&&m.time>=.10){
   m.stage=1;m.tpStart=m.time;f.inv=Math.max(f.inv,.52);f.ground=null;
   shots.push({name:'jdHood',owner:f,dir:f.face,x:f.x,y:f.y,time:0});
   spray(f.x,f.y-75,16,['#2a355c','#4ef3ff','#9a4dff']);
   sound('whizz')
  }else if(m.stage===1){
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
   f.vx=(mx/mag)*480;
   f.vy=(my/mag)*410;
   f.inv=Math.max(f.inv,.12);
   f.x=Math.max(-220,Math.min(860,f.x));
   f.y=Math.max(-260,Math.min(560,f.y));
   if(f.y>300&&f.x>=decks[0][0]&&f.x<=decks[0][1])f.y=300;
   const earlySlash=!cpu&&m.time-m.tpStart>=.12&&f.queue.some(q=>[4,5,10].includes(q.n));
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
  // ULTIMATE (DEPLOY DIAMANTE):
  // Stage 0: Opening explosive forward dash (0.28s). If it MISSES, it stops and does NOTHING!
  // Stage 1..4 (only if dash connects!): Terminal $ deploy --prod combo -> 3 real-sword TP slashes -> Claude Code 200 OK slam!
  if(m.stage===0){
   f.inv=Math.max(f.inv,.2);
   if(m.time<.28){
    f.vx=f.face*780;f.vy=0;
    if(Math.random()<.55)sparks.push({x:f.x-f.face*24,y:f.y-82+(Math.random()-.5)*40,vx:-f.face*140,vy:(Math.random()-.5)*40,life:.22,col:Math.random()<.5?'#4ef3ff':'#b46bff'})
   }else if(m.caught==null){
    // Missed the opening dash -> stops cleanly and does nothing!
    f.vx*=0.22;f.inv=0;m.time=m.duration;
    notice(f,'FALLO DEPLOY!',.65);sound('back')
   }
   return
  }
  const target=players[m.caught];
  if(!target||!target.lives){m.time=m.duration;return}
  const ct=m.time-(m.cinStart||0);
  f.inv=Math.max(f.inv,.25);
  // Keep target locked in place during stages 1..3 until the explosive finale!
  if(m.stage<4){target.vx=0;target.vy=0;target.stun=Math.max(target.stun,.35)}
  if(m.stage===1&&ct>=.30){
   m.stage=2;m.hit=false;
   f.x=target.x+f.face*68;f.y=target.y;f.face=-f.face;f.ground=target.ground;f.vx=f.face*160;f.vy=0;
   spray(f.x,f.y-80,18,['#4ef3ff','#b46bff',paper]);sound('cut');sound('whizz')
  }else if(m.stage===2&&ct>=.58){
   m.stage=3;m.hit=false;
   f.x=target.x;f.y=target.y-115;f.ground=null;f.vx=0;f.vy=420;
   spray(f.x,f.y-60,18,['#4ef3ff','#d97757',paper]);sound('cut');sound('whizz')
  }else if(m.stage===3&&ct>=.86){
   m.stage=4;m.hit=false;
   f.x=target.x-f.face*72;f.y=target.y;f.ground=target.ground;f.vx=0;f.vy=0;
   shots.push({name:'claudeUltSlam',owner:f,dir:f.face,x:target.x,y:target.y-210,vy:980,targetY:target.y-24,hit:false,time:0});
   spray(target.x,target.y-160,22,['#d97757','#5ef278',paper]);sound('super');sound('whizz')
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
   const hitMove=jdApplyEnchant(f,{name:'jdCape',damage:19,launch:true,lift:290,knockback:1.26,style:'heavy',sweet:true});
   impact(f,b,hitMove,f.face,b.y-78);
   shake=7;spray(b.x,b.y-78,22,['#4ef3ff','#b46bff',paper]);sound('cut');sound('slam')
  }
  return
 }
 if(m.name==='jdUlt'){
  // Stage 0: Opening dash catch hitbox! Only triggers the cinematic if this connects!
  if(m.stage===0&&m.caught==null){
   if(dx>=-22&&dx<=126&&Math.abs(dy)<=105){
    m.caught=b.i;m.stage=1;m.cinStart=m.time;m.duration=m.time+1.22;m.hit=false;
    f.x=b.x-f.face*64;f.y=b.y;f.ground=b.ground;f.vx=f.face*140;f.vy=0;
    impact(f,b,{name:'ult',damage:7,launch:false,stun:.95,lift:20,knockback:.12},f.face,b.y-76);
    shake=6;spray(b.x,b.y-76,22,['#5ef278','#4ef3ff',paper]);
    notice(f,'$ DEPLOY --PROD!',1.1);sound('cut');sound('ok')
   }
   return
  }
  if(m.caught!==b.i||m.hit||m.stage<1||m.stage>3)return;
  if(Math.abs(b.x-f.x)<145&&Math.abs(b.y-f.y)<145){
   m.hit=true;
   impact(f,b,{name:'ult',damage:m.stage===3?10:8,launch:false,stun:.55,lift:m.stage===3?95:30,knockback:.18},f.face,b.y-76);
   shake=5;spray(b.x,b.y-76,16,['#4ef3ff','#b46bff','#5ef278',paper]);sound('cut')
  }
 }
}

function jdShot(s,b,dt){
 const f=s.owner,t=s.time;
 if(s.name==='jdHood'){
  s.y+=Math.sin(t*7)*14*dt;
  if(Math.random()<.22)sparks.push({x:s.x+(Math.random()-.5)*46,y:s.y-68,vx:(Math.random()-.5)*40,vy:-35,life:.25,col:'#9a4dff'});
  return t<.82
 }
 if(s.name==='claudeDrop'){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=760*dt;
  return t<1.4&&s.y<780
 }
 if(s.name==='claudeUltSlam'){
  // Giant Claude Code drop-slam finishing DEPLOY DIAMANTE!
  if(!s.hit){
   s.y+=s.vy*dt;
   if(s.y>=s.targetY){
    s.y=s.targetY;s.hit=true;s.slamAt=t;
    shake=10;sound('crush');sound('slam');sound('ok');
    spray(s.x,s.y,34,['#d97757','#5ef278','#4ef3ff',paper]);
    for(const e of players){
     if(!enemies(f,e)||e.inv)continue;
     if(Math.abs(e.x-s.x)<125&&Math.abs(e.y-s.y)<120){
      const outDir=Math.sign(e.x-f.x)||s.dir;
      impact(f,e,{name:'ult',damage:21,launch:true,lift:365,knockback:1.38,style:'heavy',sweet:true},outDir,e.y-72)
     }
    }
   }
   return t<.6
  }
  return t-(s.slamAt||0)<.36
 }
 if(s.name==='jdPrompt'){
  s.x+=s.vx*dt;
  if(s.x<-280||s.x>920)return false;
  if(Math.random()<.35)sparks.push({x:s.x-s.dir*14,y:s.y+(Math.random()-.5)*14,vx:-s.dir*70,vy:(Math.random()-.5)*30,life:.2,col:Math.random()<.5?'#d97757':'#5ef278'});
  hitWashers(f,s.x,s.y,26,20,s.dir,s);
  if(b&&!b.inv&&Math.abs(b.x-s.x)<32+bodyWidth(b)&&s.y+22>=b.y-hurtHeight(b)&&s.y-22<=b.y){
   impact(f,b,{name:'jdPrompt',damage:11,launch:false,stun:.30,lift:125,knockback:.52},s.dir,s.y);
   f.jdEnchant=6.5;
   notice(f,'ESPADA ENCANTADA!',.85);
   spray(s.x,s.y,16,['#d97757','#c77dff','#5ef278',paper]);sound('open');sound('heal');return false
  }
  return t<1.12
 }
 if(s.name==='jdPearl'){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=660*dt;
  if(s.x<-300||s.x>940||s.y>760)return false;
  if(Math.random()<.45)sparks.push({x:s.x,y:s.y,vx:(Math.random()-.5)*48,vy:(Math.random()-.5)*48,life:.26,col:Math.random()<.5?'#9a4dff':'#4ef3ff'});
  hitWashers(f,s.x,s.y,20,20,s.dir,s);
  if(b&&!b.inv&&Math.abs(b.x-s.x)<26+bodyWidth(b)&&s.y+20>=b.y-hurtHeight(b)&&s.y-20<=b.y){
   const [dl,dr]=decks[0];
   f.x=Math.max(dl+24,Math.min(dr-24,b.x-s.dir*56));
   f.y=b.y;f.face=s.dir;f.ground=b.ground;f.vx=s.dir*145;f.vy=-65;
   f.move={name:'cross',time:.06,duration:.30,damage:13,launch:true,lift:215,hit:true};
   impact(f,b,{name:'jdPearl',damage:13,launch:true,lift:230,knockback:.92,style:'normal'},s.dir,b.y-75);
   spray(b.x,b.y-75,20,['#4ef3ff','#8d42ff',paper]);
   notice(f,'ENDER TP!',.65);sound('shatter');sound('slap');
   return false
  }
  // Passes cleanly through all floating platforms — landing on main floor (decks[0]) warps José Daniel right there like Minecraft!
  const [dl,dr,dh]=decks[0];
  if(s.vy>0&&s.x>=dl&&s.x<=dr&&s.y+12>=dh&&s.y-12<=dh){
   spray(f.x,f.y-60,10,['#8d42ff','#4ef3ff']);
   f.x=Math.max(dl+18,Math.min(dr-18,s.x));
   f.y=dh;f.ground=decks[0];f.vx=s.dir*120;f.vy=0;f.inv=Math.max(f.inv,.14);
   spray(s.x,dh-16,18,['#4ef3ff','#8d42ff',paper]);
   notice(f,'TP PERLA!',.55);sound('shatter');return false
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
 if(s.name==='claudeUltSlam'){
  const img=jdSheets[1];
  const fade=s.hit?Math.max(0,1-(t-(s.slamAt||0))/.36):1;
  ctx.save();ctx.translate(s.x,s.y);ctx.globalAlpha=fade;
  if(s.hit){
   const u=(t-(s.slamAt||0))/.36;
   ctx.strokeStyle='#5ef278';ctx.lineWidth=6*(1-u)+1;
   ctx.beginPath();ctx.arc(0,-10,36+u*98,0,Math.PI*2);ctx.stroke();
   plaque(0,-92-u*22,94,22,ink,'#5ef278');
   label('200 OK!',0,-85-u*22,2,'#5ef278','center',1)
  }
  if(img.naturalWidth){
   const [sx,sy,w,ch,piv]=jdExtrasCells[0];
   const sRatio=img.naturalWidth/1024,k=195/ch;
   ctx.imageSmoothingEnabled=true;
   ctx.shadowColor='#d97757';ctx.shadowBlur=16;
   ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k+24,w*k,ch*k);
  }
  ctx.restore();return
 }
 if(s.name==='jdPrompt'){
  // Crisp pixel-art terminal chip (> git push / > claude) with terracotta Claude glow!
  ctx.save();ctx.translate(s.x,s.y);
  ctx.shadowColor='#d97757';ctx.shadowBlur=10;
  rect(ctx,-32,-12,64,24,ink);
  rect(ctx,-30,-10,60,20,'#171b2e');
  rect(ctx,-30,-10,60,3,'#d97757');
  label(s.cmd||'> claude',0,-4,1,'#5ef278','center',1);
  drawClaudeSpark(-s.dir*36,0,8,t,'#d97757');
  ctx.restore();return
 }
 if(s.name==='jdPearl'){
  // Authentic crisp 14x14 pixel-art Minecraft Ender Pearl!
  const pc=getJdPearlCanvas();
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(t*9*s.dir);
  ctx.shadowColor='#4ef3ff';ctx.shadowBlur=12;
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(pc,-14,-14,28,28);
  ctx.restore()
 }
}
