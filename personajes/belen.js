'use strict';
const belen={
 id:12,name:'Belén',short:'Belén',alias:'Cine UNAM',
 speed:184,jump:454,hp:102,power:1,reach:6,scale2:139,scale3:188,hurtH:132,hurtLow:74,
 stats:[6,8,7,6,8,8,7],
 bio:['Estudiante de cine (UNAM).','Cámara: Flash + Hologramas CPU. ←→ Látigo 35mm.','↓ Bloque Instagram (Kirby) y ↑ Carlo + Pértiga.'],
 moves:[
  ['filmWhip','Cinta 35mm',.48,2.3,'whizz'],
  ['rescue','Carlo',.56,1,'jump'],
  ['cameraToggle','Cámara',.26,.5,'open'],
  ['instaStone','Bloque IG',2.85,2.8,'open'],
  ['premiere','Estreno',1.02,0,'super'],
  ['taunt','Encuadre',.92,2,'ok']
 ].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))
};

const belenSheets=[
 'personajes/belenbase.png',
 'personajes/belencine.png',
 'personajes/belenproyeccion.png',
 'personajes/belencarlo.png',
 'personajes/beleninsta.png'
].map(src=>{const i=new Image();i.src=src;return i});

// Exact measured cells in native atlas coordinates (belenbase: 1254x1254, cine/holo/carlo/insta: 1024x1024)
const belenBaseCells=[
 [91,15,131,292,151],[395,20,149,288,462],[677,33,197,274,783],[1016,47,148,260,1088],
 [61,338,214,281,141],[355,348,241,269,448],[709,323,142,296,775],[974,404,246,213,1067],
 [84,647,157,265,161],[338,664,267,235,457],[646,662,273,242,796],[997,660,196,273,1086],
 [94,950,113,292,147],[341,977,273,266,428],[696,963,192,285,759],[1020,958,144,291,1101]
];
const belenCineCells=[
 [122,52,288,446,202],[546,52,420,444,657],[149,518,226,499,234],[573,562,309,439,744]
];
const belenHoloCells=[
 [154,40,260,452,252],[647,47,231,443,753],[98,560,325,435,237],[650,550,255,454,748]
];
const belenCarloCells=[
 [133,134,259,360,243],[651,22,243,471,757],[131,534,255,474,252],[656,572,261,436,743]
];
const belenInstaCells=[
 [50,54,417,417,258],[613,120,315,340,770],[66,690,385,280,258],[589,583,363,392,770]
];

function belenPortrait(x,y,w,h){
 const raw=belenSheets[0];if(!raw.naturalWidth)return;
 const img=skinSheet(raw,12),s=raw.naturalWidth/1254;
 ctx.save();ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,83*s,11*s,144*s,124*s,x,y,w,h);
 ctx.restore()
}

function drawMiniStar(x,y,r,col,rot=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=col;
 ctx.beginPath();
 for(let j=0;j<10;j++){
  const ang=j*Math.PI/5-Math.PI/2,rad=j%2?r*.44:r;
  const px=Math.cos(ang)*rad,py=Math.sin(ang)*rad;
  if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)
 }
 ctx.closePath();ctx.fill();ctx.restore()
}

function drawLetterboxdBar(x,y,q,t){
 // 3 iconic Letterboxd dots (orange, green, cyan) + 5 stars filling green with charge!
 const dots=['#ff8000','#00e054','#40bcf4'];
 const full=q>=.96;
 for(let i=0;i<3;i++){
  const pulse=1+Math.sin(t*(full?20:12)+i*1.2)*(full?.22:.14);
  oval(ctx,x+(i-1)*15,y-14,5.5*pulse,5.5*pulse,ink);
  oval(ctx,x+(i-1)*15,y-14,4.2*pulse,4.2*pulse,full&&Math.sin(t*26+i)>0?paper:dots[i])
 }
 const stars=Math.max(1,Math.min(5,Math.ceil(q*5)));
 rect(ctx,x-36,y-6,72,13,ink);
 rect(ctx,x-34,y-4,68,9,'#141824');
 for(let i=0;i<5;i++){
  const sx=x-26+i*13,sy=y+.5,lit=i<stars;
  const pop=lit&&i===stars-1?1+.18*Math.sin(t*18):1;
  drawMiniStar(sx,sy,5.1*pop,lit?(full?'#9effac':'#00e054'):'#3c4459',full?Math.sin(t*10+i)*.15:0)
 }
}

function belenSprite(x,y,scale,dir,pose,a,t,flash,f){
 const h=scale===2?139:scale===3?188:scale===1?56:scale;
 const kBase=h/292,kCine=h/434;
 const cam=!!f?.cameraMode;

 // Special Kirby-style Instagram Stone Block transformation sheet (beleninsta.png)!
 if(pose==='instaStone'){
  const img=belenSheets[4];if(!img.naturalWidth)return;
  const st=f?.move?.stage??1;
  const [sx,sy,w,ch,piv]=belenInstaCells[Math.min(3,Math.max(0,st))];
  const sRatio=img.naturalWidth/1024;
  // Scale block cleanly (~88px tall when falling, ~78px when slammed, ~150px when transforming/popping out)
  const k=st===1?92/ch:st===2?76/ch:150/ch;
  const slamT=f?.move?.slamAt!=null?Math.max(0,f.move.time-f.move.slamAt):0;
  const squash=st===2&&slamT<.18?1+.16*Math.sin(Math.PI*(slamT/.18)):1;
  ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;
  if(st===1){
   // High-speed Instagram gradient fall streaks!
   const cols=['#4f5bd5','#962fbf','#d62976','#fa7e1e','#feda75'];
   ctx.save();ctx.globalAlpha=.72;
   for(let i=0;i<5;i++){
    const lx=(i-2)*16;
    line(ctx,lx,-88,lx,-148-Math.abs(i-2)*10,cols[i],4)
   }
   ctx.restore();
  }else if(st===2&&slamT<.24){
   // Ground slam radial shockwave rings!
   const u=slamT/.24;
   ctx.save();ctx.globalAlpha=.85*(1-u);ctx.strokeStyle='#feda75';ctx.lineWidth=5*(1-u)+1;
   ctx.beginPath();ctx.ellipse(0,-4,28+92*u,8+14*u,0,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='#d62976';ctx.lineWidth=3*(1-u)+1;
   ctx.beginPath();ctx.ellipse(0,-4,18+72*u,6+10*u,0,0,Math.PI*2);ctx.stroke();
   ctx.restore();
  }
  ctx.scale(squash,1/squash);
  drawWithFlash(flash,()=>ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k));
  ctx.restore();return
 }

 let sheetIdx=0,cellIdx=0,dx=0,dy=0,tilt=0,sxScale=1,syScale=1,shearX=0,customScale=1;
 let heavyInfo=null;
 const lbCols=['#ff8000','#00e054','#40bcf4'];

 if(pose==='belenFlash'){
  sheetIdx=1;cellIdx=1;dx=-6*Math.sin(Math.PI*saturate(a*1.4));
 }else if(pose==='aerial0'){
  // Super-long vertical boom-pole cinema camera overhead!
  sheetIdx=1;cellIdx=2;
  // Scale by her body height (~285px inside the 499px box) so the pole towers ~245px high!
  customScale=(h/285)/kCine;
  dy=-10*Math.sin(Math.PI*saturate(a*1.3));
 }else if(pose==='aerial3'){
  sheetIdx=1;cellIdx=3;
  dy=-4;tilt=.06*Math.sin(Math.PI*a);
 }else if(cam&&['idle','walk','run','jump','doubleJump','fall','land','brake','cameraToggle'].includes(pose)){
  if(pose==='walk'||pose==='run'){
   const step=((Math.floor((a||0)*4)%2)+2)%2;
   if(step===1){sheetIdx=1;cellIdx=0}else{sheetIdx=0;cellIdx=14}
   dy=-3*Math.abs(Math.sin((a||0)*Math.PI*2));
  }else{
   sheetIdx=0;cellIdx=14;
   if(pose==='idle'){
    // Heavy cinema camera breathing + slight weight sway with grounded feet
    const beat=t*3.5+(f?.i||0)*2;
    syScale=1+Math.sin(beat)*.018+Math.sin(beat*2)*.005;
    sxScale=1-Math.sin(beat)*.011;
    shearX=-Math.sin(beat*.5)*.024;
   }else if(pose==='jump'||pose==='doubleJump'||pose==='fall')dy=-6;
  }
 }else{
  switch(pose){
  case 'idle':{
   // Lively arcade fighting stance: grounded breathing, knee bounce, weight sway + periodic director framing gesture!
   const beat=t*4.9+(f?.i||0)*2;
   const cycle=(t+(f?.i||0)*1.9)%6.4;
   const framing=cycle>5.65&&cycle<6.28&&(!f||f.ground&&!f.stun&&!f.move);
   if(framing){
    const u=Math.sin(Math.PI*(cycle-5.65)/.63);
    cellIdx=15;
    syScale=1+.022*u+Math.sin(beat)*.012;
    sxScale=1-.012*u;
    shearX=-.022*Math.sin(beat*.5);
   }else{
    cellIdx=0;
    const breath=Math.sin(beat)*.024+Math.sin(beat*2)*.008;
    const sway=Math.sin(beat*.5)*.038+Math.sin(beat+.7)*.012;
    syScale=1+breath;
    sxScale=1-breath*.55;
    shearX=-sway;
   }
   break
  }
  case 'walk':case 'run':{
   const wStep=((Math.floor((a||0)*4)%4)+4)%4;
   cellIdx=pose==='run'?[2,1,2,1][wStep]:[1,0,1,0][wStep];
   dy=-Math.abs(Math.sin((a||0)*Math.PI*2))*(pose==='run'?6:3);
   break
  }
  case 'guard':case 'duck':case 'land':case 'brake':case 'evade':
   cellIdx=3;if(pose==='evade')tilt=.18*Math.sin(Math.PI*a);break;
  case 'jab':{
   const p=Math.sin(Math.PI*saturate(a));
   cellIdx=a<.16||a>.8?0:4;dx=8*p;sxScale=1+.04*p;break
  }
  case 'cross':case 'hook':case 'dashHit':{
   const p=Math.sin(Math.PI*saturate(a));
   cellIdx=a<.16||a>.82?3:5;dx=12*p;sxScale=1+.06*p;syScale=1-.03*p;break
  }
  case 'rise':{
   const p=Math.sin(Math.PI*saturate(a));
   cellIdx=a<.16?3:a<.78?6:0;dy=-8*p;syScale=1+.05*p;break
  }
  case 'lowKick':{
   const p=Math.sin(Math.PI*saturate(a));
   cellIdx=a<.14?3:a<.76?7:3;dx=10*p;sxScale=1+.05*p;break
  }
  case 'jump':case 'doubleJump':case 'fall':case 'rescue':
   cellIdx=8;if(pose==='fall')tilt=.07;break;
  case 'aerial1':case 'air':cellIdx=a<.16||a>.82?8:9;break;
  case 'aerial2':cellIdx=a<.16||a>.82?8:10;break;
  case 'hurt':cellIdx=11;break;
  case 'hang':cellIdx=12;break;
  case 'filmWhip':cellIdx=a<.12||a>.88?0:13;dx=8*Math.sin(Math.PI*a);break;
  case 'cameraToggle':cellIdx=a<.3?0:14;break;
  case 'premiere':case 'taunt':case 'win':
   cellIdx=15;if(pose==='win'||pose==='taunt')dy=-Math.abs(Math.sin(t*7))*4;break;
  case 'lose':cellIdx=11;break;
  case 'grab':cellIdx=a<.5?4:5;break;
  case 'charge':{
   const k=heavyIndex(f?.chargeDir||'side'),q=saturate(a);
   const vib=Math.sin(t*(48+q*42))*(.014+.022*q);
   const pulse=Math.sin(t*18)*.018*q;
   cellIdx=3;
   if(k===1){
    // Coiling down tightly before exploding upward into Plano Picado!
    dx=Math.sin(t*76)*2.2*q;
    syScale=.96-.11*q+pulse;
    sxScale=1.03+.07*q-pulse;
    shearX=.035*q+vib;
   }else if(k===2){
    // Low crouch coil preparing Corte Bajo sweep!
    dx=-4*q+Math.sin(t*76)*2.4*q;
    syScale=.94-.12*q+pulse;
    sxScale=1.04+.08*q;
    shearX=-.085*q+vib;
   }else{
    // Leaning back into coiled windup for Reseña 5★!
    dx=-7*q+Math.sin(t*76)*2.4*q;
    syScale=.97-.065*q+pulse;
    sxScale=1.02+.05*q;
    shearX=(.11+.05*q)+vib;
   }
   heavyInfo={mode:'charge',k,q};
   break
  }
  case 'powerHit':{
   const m=f?.move,k=m?.k??0,q=m?.charge??0;
   const u=m?((m.time-m.start)/(m.active||.12)):(a<.2?-.5:(a-.2)/.5);
   const tail=m?saturate((m.time-m.start-m.active)/Math.max(.01,m.duration-m.start-m.active)):saturate((a-.7)/.3);
   if(u<0){
    // Crisp windup coil right before the strike connects!
    cellIdx=3;
    dx=k===0?-9:-4;
    syScale=k===1?.86:.91;
    sxScale=1.07;
    shearX=k===0?.15:k===1?.05:-.08;
   }else if(tail<.46){
    const uClip=saturate(u),arc=4*uClip*(1-uClip);
    cellIdx=k===1?6:k===2?7:5;
    if(k===1){
     // Explosive rising uppercut (Plano Picado)
     dx=5*(uClip-.3);
     dy=-(10+18*arc);
     syScale=1+.12*arc;
     sxScale=1-.04*arc;
     tilt=(uClip-.45)*-.22;
    }else if(k===2){
     // Aggressive low sweep (Corte Bajo)
     dx=15*(1-tail)+6*arc;
     dy=3*arc;
     sxScale=1+.11*arc;
     syScale=1-.06*arc;
     tilt=.06*arc;
    }else{
     // Full-body forward lunge (Reseña 5★)
     dx=17*(1-tail)+8*arc;
     dy=-4*arc;
     sxScale=1+.12*arc;
     syScale=1-.05*arc;
     tilt=(uClip-.35)*.14;
    }
   }else{
    // Follow-through deceleration & recovery to guard/stance!
    cellIdx=tail>.78?0:3;
    dx=7*(1-tail);
    shearX=-.16*(1-tail);
    syScale=.96+.04*tail;
   }
   heavyInfo={mode:'hit',k,q,u,tail,range:m?.range||104};
   break
  }
  default:cellIdx=0
  }
 }

 const raw=belenSheets[sheetIdx];if(!raw.naturalWidth)return;
 const img=skinSheet(raw,12);
 const cells=sheetIdx===0?belenBaseCells:belenCineCells;
 const [sx,sy,w,ch,piv]=cells[cellIdx]||cells[0];
 const sRatio=raw.naturalWidth/(sheetIdx===0?1254:1024);
 const k=(sheetIdx===0?kBase:kCine)*customScale;

 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;

 // Back-layer charge aura & converging Letterboxd energy particles!
 if(heavyInfo?.mode==='charge'){
  const {k:hk,q}=heavyInfo;
  const cy=-h*(hk===2?.30:.52),cx=hk===0?-22:0;
  ctx.save();
  for(let j=0;j<10;j++){
   const p=(j*.1+t*(1+q*1.1))%1,ang=j*2.4+t*2.4,dist=(1-p)*62+14;
   ctx.globalAlpha=p*(.55+.45*q);
   const col=q>=.98?paper:lbCols[j%3];
   line(ctx,cx+Math.cos(ang)*dist,cy+Math.sin(ang)*dist,cx+Math.cos(ang)*(dist+13),cy+Math.sin(ang)*(dist+13),col,3)
  }
  ctx.globalAlpha=.85;
  ctx.strokeStyle=q>=.98?paper:lbCols[Math.floor(t*8)%3];ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(0,cy,h*.55+Math.sin(t*18)*2,-1.57,6.28*q-1.57);ctx.stroke();
  // Ground tension lines beneath her sneakers
  for(const sd of [-1,1]){
   const lh=10+q*(14+Math.sin(t*22)*4);
   line(ctx,sd*36,-3,sd*44,-lh,q>=.98?paper:lbCols[sd>0?2:0],2.5)
  }
  ctx.restore();
 }

 // Draw Belén with grounded transform (scale + shear + offset + tilt)
 ctx.save();
 ctx.translate(dx,dy);
 ctx.transform(sxScale,0,shearX,syScale,0,0);
 if(tilt)ctx.rotate(tilt);
 const chargeFlash=heavyInfo?.mode==='charge'&&heavyInfo.q>=.97&&Math.sin(t*36)>.2;
 const strikeFlash=heavyInfo?.mode==='hit'&&heavyInfo.u>=0&&heavyInfo.u<.28;
 drawWithFlash(flash||chargeFlash||strikeFlash,()=>ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k),chargeFlash?.45:.9);
 ctx.restore();

 // Blinking red REC light when holding cinema camera in stance!
 if(cam&&pose==='idle'){
  const blink=Math.sin(t*6)>-.15;
  if(blink){
   oval(ctx,34,-99,3.2,3.2,'#ff2b45');
   oval(ctx,34,-99,1.5,1.5,'#ffd4db')
  }
 }

 // Front-layer Letterboxd Charge UI & Heavy Attack VFX!
 if(heavyInfo?.mode==='charge'){
  drawLetterboxdBar(0,-152,heavyInfo.q,t);
 }else if(heavyInfo?.mode==='hit'&&heavyInfo.u>=0&&heavyInfo.tail<.52){
  const {k:hk,q,u,tail,range}=heavyInfo;
  const uClip=saturate(u),fade=Math.max(0,1-tail*1.9);
  ctx.save();
  if(hk===1){
   // Plano Picado: dramatic rising Letterboxd 3-color arc + 5★ burst at the apex!
   ctx.globalAlpha=.84*fade;
   for(let j=0;j<3;j++){
    ctx.strokeStyle=lbCols[j];ctx.lineWidth=5-j*.9;
    ctx.beginPath();ctx.arc(8,-range+84,106-j*7,-.42-uClip*2.35,-.42-uClip*2.35+1.18);ctx.stroke()
   }
   ctx.strokeStyle=paper;ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(8,-range+84,99,-.36-uClip*2.35,-.36-uClip*2.35+.95);ctx.stroke();
   const starAng=-.25-uClip*2.1;
   drawMiniStar(8+Math.cos(starAng)*102,-range+84+Math.sin(starAng)*102,8+q*4,'#00e054',t*14);
   drawMiniStar(8+Math.cos(starAng+.35)*88,-range+84+Math.sin(starAng+.35)*88,5.5+q*2,paper,-t*10);
  }else if(hk===2){
   // Corte Bajo: low cinema film-slice wave + Letterboxd sparks along the floor!
   ctx.globalAlpha=.82*fade;
   for(let j=0;j<3;j++){
    const yy=-14-j*7;
    line(ctx,22+uClip*18,yy,range+12-j*8,yy-3,lbCols[j],4-j*.6)
   }
   line(ctx,34+uClip*14,-20,range+16,-22,paper,2);
   drawMiniStar(range+4,-20,7+q*3.5,'#00e054',t*16);
   drawMiniStar(range-22,-11,5,'#ff8000',-t*12);
  }else{
   // Reseña 5★: explosive cinema widescreen bars + 3-color Letterboxd crescent + shooting stars!
   ctx.globalAlpha=.78*fade;
   for(let j=0;j<3;j++){
    ctx.strokeStyle=lbCols[j];ctx.lineWidth=5-j*.8;
    ctx.beginPath();ctx.arc(22+uClip*14,-82,52+j*11,-1.08,1.08);ctx.stroke()
   }
   for(const j of [-1,1]){
    line(ctx,range*.52+uClip*16,-82+j*22,range+14,-82+j*17,lbCols[j>0?2:0],3.5);
    line(ctx,range*.58+uClip*12,-82+j*14,range+10,-82+j*11,paper,1.8)
   }
   const starCount=3+Math.round(q*2);
   for(let s=0;s<starCount;s++){
    const sp=(s-(starCount-1)/2);
    drawMiniStar(range*.76+uClip*28+Math.abs(sp)*-8,-82+sp*16,6.5+q*3,s%2?paper:'#00e054',t*14+s)
   }
  }
  ctx.restore()
 }else if(pose==='filmWhip'&&a>.10&&a<.84){
  // Dynamic 35mm cinema film-strip whip cracking out from her reel hand!
  const ext=a<.24?(a-.10)/.14:a<.56?1:Math.max(0,1-(a-.56)/.28);
  const len=145*ext;
  const ox=78,oy=-74;
  ctx.save();
  // Draw sinuous black 35mm celluloid ribbon + white sprocket holes + amber cinema frames!
  const segs=12;
  const pts=[];
  for(let i=0;i<=segs;i++){
   const u=i/segs;
   const wx=ox+len*u;
   const wave=Math.sin(u*Math.PI*2.4-a*16)*(14*u*(1-.3*u))*ext;
   pts.push([wx,oy+wave])
  }
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='#15121d';ctx.lineWidth=14;
  ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.stroke();
  // Inner movie frames (warm celluloid amber/cyan tint)
  ctx.strokeStyle='#39435c';ctx.lineWidth=8;
  ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.stroke();
  // Crisp white sprocket holes & frame dividers along the film strip!
  for(let i=1;i<segs;i++){
   const [px,py]=pts[i];
   ctx.fillStyle='#f8f4e8';
   ctx.fillRect(px-2,py-6,4,2);
   ctx.fillRect(px-2,py+4,4,2);
   ctx.fillStyle=i%2?'#feda75':'#6ef5ff';
   ctx.fillRect(px-3,py-2.5,6,5);
  }
  // Golden whip-crack tipper starburst at peak extension!
  if(ext>.82&&a>=.20&&a<=.50){
   const [tx,ty]=pts[segs];
   ctx.shadowColor='#ffe666';ctx.shadowBlur=12;
   for(let j=0;j<8;j++){
    const ang=j*Math.PI/4+t*22,rad=j%2?7:18;
    line(ctx,tx,ty,tx+Math.cos(ang)*rad,ty+Math.sin(ang)*rad,j%2?paper:gold,3)
   }
  }
  ctx.restore()
 }

 ctx.restore()
}

function belenHud(f,x){
 if(!f.cameraMode)return;
 rect(ctx,x,51,170,16,ink);
 label('CAMARA: GOLPE = FLASH!',x+85,56,1,'#00e054');
}

function belenAir(f,row,dir){
 if(f.cameraMode)return belenShootFlash(f,dir||f.face);
 f.move={
  name:'aerial'+row,row,time:0,
  duration:[.40,.33,.35,.40][row],
  damage:[13,10,14,13][row],
  launch:true,spike:row===3,
  lift:[355,165,205,185][row],
  knockback:[.92,.78,1.06,1][row],
  style:row===0?'rise':row===3?'dive':'normal'
 };
 f.chain=0;sound(row===0?'open':'whizz')
}

function belenAirHit(f,b,m){
 if(m.hit||b.inv||f.phase<.16||f.phase>.72)return;
 const k=m.row,dir=k===2?-f.face:f.face;
 if(k===0){
  // VERY LONG vertical boom-pole cinema camera hitbox overhead!
  const cx=f.x+f.face*22,cy=f.y-150;
  hitWashers(f,cx,cy,44,104,dir);
  if(mode==='training')lab.areas.push({x:cx,y:cy,w:44,h:104});
  if(Math.abs(b.x-cx)<=44+bodyWidth(b)&&b.y>=f.y-254&&b.y-hurtHeight(b)<=f.y-46){
   m.hit=true;impact(f,b,m,Math.sign(b.x-f.x)||dir,Math.max(f.y-240,b.y-60));
   spray(cx,f.y-210,10,[paper,gold,'#00e054']);sound('clink')
  }
  return
 }
 const [dx,dy,rx,ry]=[null,[64,-72,42,30],[-68,-72,44,30],[16,-14,42,40]][k];
 const cx=f.x+dx*f.face,cy=f.y+dy;
 hitWashers(f,cx,cy,rx,ry,dir);
 if(mode==='training')lab.areas.push({x:cx,y:cy,w:rx,h:ry});
 if(Math.abs(b.x-cx)<=rx+bodyWidth(b)&&b.y>=cy-ry&&b.y-hurtHeight(b)<=cy+ry){
  m.hit=true;impact(f,b,m,dir,cy)
 }
}

function belenShootFlash(f,dir){
 f.face=dir||f.face;
 f.cameraMode=false;
 f.move={name:'belenFlash',duration:.36,time:0,hit:true,skill:2,stage:1};
 f.chain=0;f.duck=false;f.vx=-f.face*115;
 shots.push({
  name:'cineFlash',owner:f,dir:f.face,
  x:f.x+f.face*58,y:f.y-92,vx:f.face*880,vy:0,time:0,ult:false
 });
 spray(f.x+f.face*56,f.y-92,14,[paper,gold,'#fff8c4']);
 notice(f,'FLASH!',.55);sound('open');sound('whizz')
}

function belenRescue(f,axis){
 f.rescue=false;f.chain=0;f.duck=false;f.cameraMode=false;
 f.move={name:'rescue',duration:.56,time:0,damage:10,lift:325,launch:true,style:'rise',originY:f.y};
 f.vy=-655;f.vx=(axis||(!f.i||online()?f.face:0))*215;
 // Spawn shirtless Carlo with red neck bow right below Belén!
 shots.push({
  name:'carloAssist',owner:f,dir:f.face,
  x:f.x-f.face*6,y:f.y+46,vx:0,vy:0,time:0
 });
 spray(f.x,f.y-10,16,['#ff4757',paper,gold]);
 notice(f,'CARLO!',.65);sound('jump');sound('ok')
}

function belenStoneCancel(f,cpu){
 const m=f.move;if(!m||m.name!=='instaStone'||m.stage===0||m.stage>=3||m.time<.38)return;
 const slamT=m.slamAt!=null?m.time-m.slamAt:0;
 const wantOut=cpu?(m.stage===2&&slamT>.48||!f.ground&&f.y>310):f.queue.some(q=>[2,4,5,10].includes(q.n));
 if(!wantOut)return;
 if(!cpu)f.queue=f.queue.filter(q=>![2,4,5,10].includes(q.n));
 m.stage=3;m.popAt=m.time;f.vy=-255;f.ground=null;
 spray(f.x,f.y-40,14,['#feda75','#fa7e1e','#d62976','#962fbf',paper]);
 sound('jump');notice(f,'POP!',.4)
}

function belenCast(f,b,m,a){
 if(m.name==='cameraToggle'){
  if(!m.stage&&a>=.28){
   m.stage=1;
   f.cameraMode=!f.cameraMode;
   notice(f,f.cameraMode?'CAMARA: GOLPE = FLASH!':'CAMARA GUARDADA',1.05);
   sound('open')
  }
  return
 }
 if(m.name==='filmWhip'){
  if(!m.stage&&a>=.20){
   m.stage=1;f.vx=f.face*175;sound('whizz');sound('slap');
   spray(f.x+f.face*175,f.y-74,10,[gold,paper,'#6ef5ff'])
  }
  return
 }
 if(m.name==='instaStone'){
  f.cameraMode=false;
  if(m.stage===0){
   f.vx*=.82;
   if(m.time>=.18){
    m.stage=1;m.hit=false;m.shockHit=false;
    f.vx=0;f.vy=f.ground?0:880;
    spray(f.x,f.y-60,16,['#4f5bd5','#962fbf','#d62976','#fa7e1e','#feda75']);
    sound('whizz');
    if(f.ground){
     m.stage=2;m.slamAt=m.time;shake=6;sound('crush');sound('slam');dust(f,10)
    }
   }
  }else if(m.stage===1){
   f.vx=0;f.vy=880;
   if(f.ground){
    m.stage=2;m.slamAt=m.time;f.vx=0;f.vy=0;
    shake=7;sound('crush');sound('slam');dust(f,12);
    spray(f.x,f.y-10,20,['#feda75','#fa7e1e','#d62976','#962fbf',paper])
   }
  }else if(m.stage===2){
   f.vx=0;f.vy=0;
   if(m.time>=2.25){
    m.stage=3;m.popAt=m.time;f.vy=-255;f.ground=null;
    spray(f.x,f.y-40,14,['#feda75','#fa7e1e','#d62976','#962fbf',paper]);
    sound('jump')
   }
  }else if(m.stage===3){
   if(m.time-(m.popAt??m.time)>=.28)m.time=m.duration;
  }
  return
 }
 if(m.name==='premiere'){
  if(m.stage===0&&a>=.24){
   m.stage=1;f.cameraMode=false;
   shots.push({name:'cineFlash',owner:f,dir:f.face,x:f.x+f.face*62,y:f.y-92,vx:f.face*920,vy:0,time:0,ult:true});
   // Also spawn a guaranteed CPU hologram lady + Letterboxd 5-star shower!
   spawnBelenHolo(f,f.x+f.face*130,f.y,f.face,true);
   for(let i=0;i<5;i++){
    shots.push({name:'lbStar',owner:f,dir:f.face,x:f.x+f.face*(80+i*75),y:f.y-290-i*28,vx:f.face*120,vy:360,time:0,idx:i})
   }
   shake=6;sound('super');sound('open')
  }
 }
}

function belenStrike(f,b,m,dx,dy){
 if(b.inv)return;
 const a=f.phase;
 if(m.name==='filmWhip'){
  if(m.hit||a<.20||a>.56)return;
  hitWashers(f,f.x+f.face*118,f.y-74,80,32,f.face);
  if(mode==='training')lab.areas.push({x:f.x+f.face*118,y:f.y-74,w:80,h:32});
  if(dx>=12&&dx<=205&&dy>=-118&&dy<=28){
   m.hit=true;
   const tip=dx>=115;
   // Tipper sweetspot snaps/yanks opponent slightly inward & lifts for combo follow-ups!
   const hitDir=tip?-f.face:f.face;
   impact(f,b,{name:'filmWhip',damage:tip?12:8,launch:false,stun:tip?.42:.30,lift:tip?210:140,knockback:tip?.55:.46,style:'normal',sweet:tip},hitDir,b.y-72);
   if(tip)notice(f,'ENREDADO!',.6);
   spray(b.x,b.y-72,14,[gold,paper,'#6ef5ff']);sound('slap')
  }
  return
 }
 if(m.name==='instaStone'){
  if(m.stage===1&&!m.hit){
   // Heavy direct Kirby Stone plummet crush!
   hitWashers(f,f.x,f.y-42,46,48,f.face);
   if(mode==='training')lab.areas.push({x:f.x,y:f.y-42,w:46,h:48});
   if(Math.abs(b.x-f.x)<=48+bodyWidth(b)&&b.y>=f.y-96&&b.y-hurtHeight(b)<=f.y+18){
    m.hit=true;
    const outDir=Math.sign(b.x-f.x)||f.face;
    impact(f,b,{name:'instaStone',damage:16,launch:true,lift:295,knockback:1.15,style:'heavy'},outDir,b.y-60);
    shake=6;spray(b.x,b.y-60,18,['#feda75','#fa7e1e','#d62976','#962fbf',paper]);sound('crush')
   }
  }else if(m.stage===2&&!m.shockHit&&m.slamAt!=null&&m.time-m.slamAt<.18){
   // Landing shockwave hits both sides around the Instagram block!
   hitWashers(f,f.x,f.y-28,96,36,f.face);
   if(mode==='training')lab.areas.push({x:f.x,y:f.y-28,w:96,h:36});
   if(Math.abs(b.x-f.x)<=98+bodyWidth(b)&&b.y>=f.y-68&&b.y-hurtHeight(b)<=f.y+16){
    m.shockHit=true;
    const outDir=Math.sign(b.x-f.x)||f.face;
    impact(f,b,{name:'instaStone',damage:12,launch:true,lift:265,knockback:1.0,style:'heavy'},outDir,b.y-48);
    spray(b.x,b.y-50,16,['#feda75','#fa7e1e','#d62976',paper]);sound('slam')
   }
  }
 }
}

function makeBelenHolo(owner,x,y,dir,ult=false){
 const [l,r,mainY]=decks[0];
 const hx=Math.max(l+26,Math.min(r-26,x));
 const floor=decks.filter(d=>hx>=d[0]&&hx<=d[1]&&d[2]>=y-90).sort((a,b)=>a[2]-b[2])[0]||decks[0];
 return {
  name:'cineHolo',owner,dir:dir||owner.face,
  x:hx,y:floor?floor[2]:mainY,vx:0,vy:0,ground:floor||null,
  time:0,maxT:ult?9.5:8.0,state:'appear',st:0,atkCd:.28,jumpCd:.2,walk:0,
  hit:false,ult
 }
}

function spawnBelenHolo(owner,x,y,dir,ult=false,target=null){
 // Allow up to 2 simultaneous CPU-like hologram copies; retire the oldest if >2
 const active=shots.filter(s=>s.name==='cineHolo'&&s.owner===owner&&s.time<(s.maxT||8)-.65);
 if(active.length>=2)active[0].time=(active[0].maxT||8)-.64;
 (target||shots).push(makeBelenHolo(owner,x,y,dir,ult));
 sound('heal');spray(x,y-64,18,['#4ff0ff','#b8fcff',paper])
}

function belenShot(s,b,dt,spawn){
 const f=s.owner,t=s.time;
 if(s.name==='carloAssist'){
  // Shirtless Carlo appears beneath Belén, boosts her UP, holds proud pose, winks & vanishes!
  if(t<.22)s.y-=95*dt;
  if(!s.hit&&t>=.06&&t<=.28&&!b.inv&&Math.abs(b.x-s.x)<66&&b.y>=s.y-155&&b.y-hurtHeight(b)<=s.y+12){
   s.hit=true;
   impact(f,b,{name:'rescue',damage:10,launch:true,lift:320,style:'rise'},Math.sign(b.x-s.x)||s.dir,s.y-80)
  }
  return t<.88
 }
 if(s.name==='cineFlash'){
  s.x+=s.vx*dt;
  if(s.x<-260||s.x>900)return false;
  hitWashers(f,s.x,s.y,26,26,s.dir,s);
  const h=hurtHeight(b);
  if(!b.inv&&Math.abs(b.x-s.x)<(s.ult?52:38)&&s.y>=b.y-h-14&&s.y<=b.y+14){
   impact(f,b,{name:s.ult?'ult':'cineFlash',damage:s.ult?16:10,launch:s.ult,stun:.32,lift:s.ult?260:115,knockback:s.ult?1:.4},s.dir,s.y);
   shake=4;spray(s.x,s.y,18,[paper,gold,'#64f4ff']);sound('shatter');
   // Project a CPU-like cinema hologram copy right beside the hit enemy!
   spawnBelenHolo(f,b.x-s.dir*56,b.y,s.dir,s.ult,spawn||shots);
   notice(f,'PROYECCION!',.95);
   return false
  }
  return t<.62
 }
 if(s.name==='cineHolo'){
  const maxT=s.maxT||8.0;
  if(t>=maxT)return false;
  s.st=(s.st||0)+dt;
  s.atkCd=Math.max(0,(s.atkCd||0)-dt);
  s.jumpCd=Math.max(0,(s.jumpCd||0)-dt);
  const [stageL,stageR,mainY]=decks[0];

  if(t>=maxT-.65){
   s.state='wave';
   s.vx*=Math.exp(-8*dt);
  }else if(s.state==='appear'){
   s.vx*=Math.exp(-8*dt);
   if(s.st>=.36){s.state='chase';s.st=0}
  }else if(s.state==='attack'){
   s.vx*=Math.exp(-5.5*dt);
   if(s.st>=.10&&s.st<=.36){
    hitWashers(f,s.x+s.dir*42,s.y-70,52,56,s.dir,s);
    if(!s.hit&&!b.inv&&Math.abs(b.x-(s.x+s.dir*36))<54+bodyWidth(b)&&b.y>=s.y-138&&b.y-hurtHeight(b)<=s.y+12){
     s.hit=true;
     impact(f,b,{name:s.ult?'ult':'cineHolo',damage:s.ult?11:8,launch:true,lift:240,knockback:.94,style:'normal'},s.dir,s.y-74);
     spray(b.x,b.y-70,18,['#4ff0ff','#b8fcff',paper]);sound('slam')
    }
   }
   if(s.st>=.50){s.state='chase';s.st=0;s.atkCd=s.ult?.70:.92}
  }else{
   // CPU-like chasing AI: follows target across platforms, jumps up/drops down, attacks in melee!
   const dx=b.x-s.x,dy=b.y-s.y;
   const offStage=s.x<stageL+20||s.x>stageR-20;
   if(offStage){
    s.dir=s.x<320?1:-1;
    s.vx+=(s.dir*210-s.vx)*Math.min(1,dt*8);
    if(!s.ground&&s.y>mainY+15&&s.jumpCd<=0){s.vy=-510;s.jumpCd=.6;spray(s.x,s.y,8,['#4ff0ff',paper])}
   }else if(Math.abs(dx)<80&&Math.abs(dy)<66&&s.atkCd<=0&&!b.inv){
    s.state='attack';s.st=0;s.hit=false;
    s.dir=Math.sign(dx)||s.dir;
    s.vx=s.dir*170;sound('whizz')
   }else{
    if(Math.abs(dx)>10)s.dir=Math.sign(dx);
    const spd=s.ult?205:175;
    s.vx+=(s.dir*spd-s.vx)*Math.min(1,dt*8);
    s.walk=(s.walk||0)+Math.abs(s.vx)*dt*.042;
    // Jump onto higher platforms or hop toward airborne enemy
    if(s.ground&&s.jumpCd<=0&&dy<-56&&Math.abs(dx)<230){
     s.vy=-495;s.ground=null;s.jumpCd=.72;sound('jump')
    }else if(s.ground&&s.ground!==decks[0]&&dy>72){
     // Drop down from upper platform when enemy is below
     s.y+=6;s.ground=null;s.vy=45
    }
   }
  }

  // Physics & platform collision
  const oldY=s.y;
  s.x+=s.vx*dt;
  if(s.ground&&(s.x<s.ground[0]||s.x>s.ground[1]))s.ground=null;
  if(!s.ground){
   s.vy+=1040*dt;s.y+=s.vy*dt;
   for(const deck of decks){
    const [dl,dr,dh]=deck;
    if(s.x>=dl&&s.x<=dr&&oldY<=dh&&s.y>=dh&&s.vy>=0){
     s.y=dh;s.vy=0;s.ground=deck;break
    }
   }
   // If knocked/fallen deep below stage, re-project back onto main stage!
   if(s.y>460){
    s.x=Math.max(stageL+48,Math.min(stageR-48,b.x-s.dir*85));
    s.y=mainY;s.vx=0;s.vy=0;s.ground=decks[0];
    spray(s.x,s.y-60,12,['#4ff0ff',paper])
   }
  }
  return true
 }
 if(s.name==='lbStar'){
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=420*dt;
  if(!b.inv&&Math.abs(b.x-s.x)<32&&s.y>=b.y-hurtHeight(b)&&s.y<=b.y+10){
   impact(f,b,{name:'ult',damage:8,launch:true,lift:240,knockback:.85},s.dir,s.y);
   spray(s.x,s.y,10,['#00e054','#ff8000','#40bcf4']);return false
  }
  return t<1.4&&s.y<760
 }
 return false
}

function drawBelenShot(s){
 const t=s.time;
 if(s.name==='carloAssist'){
  const img=belenSheets[3];if(!img.naturalWidth)return;
  const idx=t<.10?0:t<.34?1:t<.58?2:3;
  const [sx,sy,w,ch,piv]=belenCarloCells[idx];
  const sRatio=img.naturalWidth/1024;
  const k=150/436;
  const fade=t<.06?t/.06:t>.66?Math.max(0,(0.88-t)/.22):1;
  ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir,1);
  ctx.globalAlpha=fade;ctx.imageSmoothingEnabled=true;
  if(t<.28){ctx.shadowColor='#ff4757';ctx.shadowBlur=12}
  ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k,-ch*k,w*k,ch*k);
  ctx.restore();return
 }
 if(s.name==='cineFlash'){
  ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir,1);
  const len=s.ult?115:84,rad=s.ult?34:24;
  ctx.shadowColor='#88f6ff';ctx.shadowBlur=16;
  ctx.globalAlpha=.42;
  ctx.fillStyle='#8cf6ff';
  ctx.beginPath();ctx.moveTo(rad,0);ctx.lineTo(-len,-rad*.9);ctx.lineTo(-len,rad*.9);ctx.closePath();ctx.fill();
  ctx.globalAlpha=.92;
  ctx.fillStyle='#ffffff';
  ctx.beginPath();ctx.moveTo(rad*1.1,0);ctx.lineTo(-len*.72,-rad*.42);ctx.lineTo(-len*.72,rad*.42);ctx.closePath();ctx.fill();
  // Starburst core
  for(let i=0;i<8;i++){
   const ang=i*Math.PI/4+t*18,r=i%2?rad*.55:rad*1.15;
   line(ctx,0,0,Math.cos(ang)*r,Math.sin(ang)*r,i%2?gold:paper,3)
  }
  ctx.restore();return
 }
 if(s.name==='cineHolo'){
  const img=belenSheets[2];if(!img.naturalWidth)return;
  const maxT=s.maxT||8.0;
  const idx=s.state==='appear'?0:s.state==='attack'?2:s.state==='wave'?3:1;
  const [sx,sy,w,ch,piv]=belenHoloCells[idx];
  const sRatio=img.naturalWidth/1024;
  const k=142/445;
  const appear=Math.min(1,t/.18),vanish=t>maxT-.45?Math.max(0,(maxT-t)/.45):1;
  const flicker=.82+.14*Math.sin(t*46)+(.04*Math.cos(t*117));
  const hop=s.state==='chase'&&s.ground?-Math.abs(Math.sin((s.walk||0)*Math.PI))*6:0;
  ctx.save();
  // Cinema projector cone of light tracking the hologram!
  ctx.globalAlpha=.19*appear*vanish;
  ctx.fillStyle='#5cf2ff';
  ctx.beginPath();ctx.moveTo(s.x-s.dir*65,s.y-210);ctx.lineTo(s.x-50,s.y+4);ctx.lineTo(s.x+50,s.y+4);ctx.closePath();ctx.fill();
  // Glowing projector base ring + remaining-time arc on floor
  ctx.globalAlpha=.68*appear*vanish;
  ctx.strokeStyle='#6cf6ff';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(s.x,s.y-2,40*appear,6.5*appear,0,0,Math.PI*2);ctx.stroke();
  const rem=Math.max(0,1-t/maxT);
  rect(ctx,s.x-24,s.y+6,48,4,'#0b1a2a');
  rect(ctx,s.x-23,s.y+7,46*rem,2,'#5cf2ff');
  // Hologram sprite with cyan projection glow + animated scanlines
  ctx.translate(s.x,s.y+hop);ctx.scale(s.dir,1);ctx.imageSmoothingEnabled=true;
  ctx.globalAlpha=appear*vanish*flicker;
  ctx.shadowColor='#3ceeff';ctx.shadowBlur=14;
  const jitterX=Math.sin(t*73)>.92?2.5:0;
  if(!s.ground)ctx.rotate(-.07);
  ctx.drawImage(img,sx*sRatio,sy*sRatio,w*sRatio,ch*sRatio,(sx-piv)*k+jitterX,-ch*k*appear,w*k,ch*k*appear);
  // Subtle animated scanline streaks over hologram
  ctx.shadowBlur=0;ctx.globalAlpha=.24*appear*vanish;
  ctx.fillStyle='#d8ffff';
  for(let ly=-136;ly<0;ly+=9){
   const off=(t*32)%9;
   ctx.fillRect(-44,ly+off,88,1.5)
  }
  // Hologram double-palm push burst wave during attack!
  if(s.state==='attack'&&s.st>=.08&&s.st<=.40){
   const u=(s.st-.08)/.32;
   ctx.globalAlpha=.85*(1-u);ctx.strokeStyle='#9cfaff';ctx.lineWidth=5*(1-u)+1;
   ctx.beginPath();ctx.arc(46,-74,18+46*u,-1.1,1.1);ctx.stroke()
  }
  ctx.restore();return
 }
 if(s.name==='lbStar'){
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(t*8);
  ctx.fillStyle=['#00e054','#ff8000','#40bcf4','#00e054','#8dff9c'][s.idx%5];
  ctx.strokeStyle=ink;ctx.lineWidth=2;
  ctx.beginPath();
  for(let j=0;j<10;j++){
   const ang=j*Math.PI/5-Math.PI/2,rad=j%2?7:16;
   if(j===0)ctx.moveTo(Math.cos(ang)*rad,Math.sin(ang)*rad);
   else ctx.lineTo(Math.cos(ang)*rad,Math.sin(ang)*rad)
  }
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
 }
}
