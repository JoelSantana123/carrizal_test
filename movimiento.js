'use strict';
const stepSheets=['personajes/pasossantana.png','personajes/pasoscarmen.png','personajes/pasosfamilia.png'].map(src=>{
 const img=new Image();img.src=src;return img
});
// Source row top, bottom, standing reference height and four hip anchors.
// The common baseline within a row preserves the airborne part of each stride.
const stepRows=[
 [30,294,249,139,462,759,1080],
 [341,595,249,148,460,771,1081],
 [637,919,265,141,464,766,1082],
 [957,1231,265,143,462,773,1085],
 [13,292,266,155,467,780,1091],
 [333,598,266,141,457,768,1088],
 [637,921,266,156,470,778,1095],
 [951,1232,266,154,470,776,1099],
 [26,307,264,156,478,781,1104],
 [339,616,264,145,470,782,1101],
 [674,867,174,146,468,778,1097],
 [967,1176,174,147,469,784,1101]
];
function stepSprite(p,x,y,scale,dir,pose,phase,flash,f){
 const row=[0,2,10,f.crutch?4:6,8][p.id]+Number(pose==='run');
 const rawSheet=stepSheets[Math.floor(row/4)];
 if(!rawSheet.naturalWidth)return baseFighter(p,x,y,scale,dir,'idle',0,0,flash,false,null);
 const sheet=skinSheet(rawSheet,p.id,'steps');
 const [top,bottom,reference,...anchors]=stepRows[row];
 const col=(Math.floor(phase*4)%4+4)%4;
 const left=Math.round(sheet.naturalWidth*col/4),right=Math.round(sheet.naturalWidth*(col+1)/4);
 const k=(scale===2?(p.scale2||(p.id?149:140)):scale)/reference;
 ctx.save();ctx.translate(x,y);ctx.scale(k*dir,k);ctx.imageSmoothingEnabled=true;
 drawWithFlash(flash,()=>ctx.drawImage(sheet,left,top,right-left,bottom-top,left-anchors[col],top-bottom,right-left,bottom-top));
 ctx.restore()
}
// Horizontal intent is independent of launch velocity and knockback.
function footwork(f,axis,dt,charging){
 f.land=Math.max(0,(f.land||0)-dt);
 f.brake=Math.max(0,(f.brake||0)-dt);
 f.jumpFX=Math.max(0,(f.jumpFX||0)-dt);
 if(!f.ground||f.move||f.stun||f.guard||f.duck||f.pharma||charging||f.vy<0){
  f.stride=0;f.brake=0;f.land=0;return charging&&f.ground&&!f.move&&!f.stun?0:axis
 }
 const prev=f.stride||0;
 if(Math.abs(prev)>.8&&axis!==Math.sign(prev)){
  f.brake=.105;dustDir(f,Math.sign(prev),6)
 }else if(axis&&prev===0){
  dustDir(f,-axis,4)
 }else if(axis&&axis*prev<0&&Math.abs(prev)>.35){
  dustDir(f,Math.sign(prev),5)
 }
 const accel=axis===0?10:axis*prev<0?17:5;
 const delta=axis-prev;
 f.stride=prev+Math.sign(delta)*Math.min(Math.abs(delta),dt*accel);
 if(axis&&prev===0)f.stride=axis*.34;
 if(f.p.id===5)f.walk+=dt*Math.abs(f.stride)*1.85;
 return f.stride
}
function advanceSteps(f,travel){
 if(f.p.id===5||!f.ground||f.move||f.stun||f.pharma||!travel)return;
 // Backpedal when the player aims behind the direction of travel.
 const running=Math.abs(f.stride)>.8;
 const cycle=(running?[176,182,156,137,148,160,130,148,150,144,167,135,155,158,178,152]:[133,137,105,107,113,130,102,120,115,112,123,95,118,120,136,118])[f.p.id]||140;
 f.walk=(f.walk+travel*f.face/cycle+1)%1
}
function dust(f,n){
 for(let i=0;i<n;i++)sparks.push({x:f.x+(Math.random()-.5)*36,y:f.y-3,vx:(Math.random()-.5)*190,vy:-15-Math.random()*45,life:.11+Math.random()*.09,col:'#ffeacc'})
}
function dustDir(f,dir,n){
 const d=dir||1;
 for(let i=0;i<n;i++)sparks.push({x:f.x-d*(4+Math.random()*16),y:f.y-3-Math.random()*5,vx:d*(95+Math.random()*135),vy:-22-Math.random()*55,life:.12+Math.random()*.10,col:i%2?'#fff6e3':'#e8d4b4'})
}
function groundAttack(f,a,charge,dash){
 if(!dash)return beginHeavy(f,a,saturate(charge||0));
 const id=f.p.id;
 f.move={name:'cross',time:0,duration:[.31,.41,.29,.46,.43,.36,.4,.45,.37,.38,.32,.34,.35,.34,.35,.32][id],style:'dash',
 damage:[11,13,10,12,12,12,14,15,12,13,11,11,12,12,13,11][id],launch:true,lift:170};
 f.chain=0;f.duck=false;f.land=0;f.vx=f.face*[690,630,680,510,535,625,575,550,620,605,740,672,635,650,670,664][id];
 dust(f,6);sound('whizz')
}
function actionSprite(p,x,y,scale,dir,pose,a,t,flash,buffed,f){
 if(pose==='walk'||pose==='run'){
  if(p.id===5)return leoSprite(x,y,scale,dir,pose,a,t,flash,f);
  return stepSprite(p,x,y,scale,dir,pose,a,flash,f)
 }
 if(p.id===6&&pose==='brake')return litaSprite(x,y,scale,dir,'walk',f.walk,t,flash,f);
 if(p.id!==5&&pose==='brake')return stepSprite(p,x,y,scale,dir,'walk',f.walk,flash,f);
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
 const id=p.id,h=p.scale2||(id?149:140),col=f.i?blue:gold;
 let frame=pose,phase=a,offset=0,turn=0,sxS=1,syS=1;
 if(pose==='land'){
  const q=1-saturate(a);
  frame=a>.66?'idle':'duck';
  syS=1-.15*q;sxS=1+.13*q
 }else if(pose==='brake'){
  frame='duck';turn=-.14;syS=.94;sxS=1.05
 }else if(pose==='doubleJump'){
  frame='jump';turn=-.22*(1-a);syS=1+.09*(1-a);sxS=1-.06*(1-a);
  ctx.strokeStyle=paper;ctx.lineWidth=3*(1-a)+.5;ctx.beginPath();
  ctx.ellipse(0,8+60*a,16+42*a,4+6*a,0,0,Math.PI*2);ctx.stroke()
 }else if(pose==='fall'){
  const dv=f?saturate((f.vy||0)/620):.4;
  frame='jump';turn=.10+.05*dv;syS=1+.05*dv;sxS=1-.04*dv
 }else{
  if(a<.21){frame='walk';phase=.31;turn=.09}
  else if(a<.69){
   frame=id===1?'serve':'cross';phase=.46;turn=.084;
   for(let i=0;i<3;i++)line(ctx,-115+(a-.21)*83,-h*.52-18+i*19,-24,-h*.52-18+i*19,i===1?paper:col,4)
  }else{frame=a<.84?'guard':'idle';phase=0}
 }
 ctx.translate(0,offset);ctx.scale(sxS,syS);ctx.rotate(turn);
 if(id===6&&['charge','powerHit','dashHit'].includes(pose))litaSprite(0,0,scale,1,pose,a,t,flash,f);
 else baseFighter(p,0,0,scale,1,frame,phase,t,flash,buffed,f);
 ctx.restore()
}

