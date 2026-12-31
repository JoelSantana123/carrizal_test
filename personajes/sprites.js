'use strict';
const roster=[joel,carlo,nala,carmen,maruca,leandro,lita,roberto,estrella,muneco,alba,palomas,belen,moya,joseDaniel,primas];
const sheets=['personajes/joel.png','personajes/carlo.png','personajes/santana.png','personajes/padel.png','personajes/nala.png','personajes/galleta.png','personajes/carmen.png','personajes/farmacia.png','personajes/maruca.png','personajes/puzle.png'].map(src=>{
 const img=new Image();img.src=src;return img
});
// Source rectangle, horizontal pivot and displayed height relative to standing.
const frames=[
 [39,1,206,319,105,1],[336,6,229,315,110,.97],[635,21,278,296,141,.92],[978,0,254,309,122,.86],
 [20,322,285,306,117,.98],[304,327,331,300,143,.93],[644,317,261,311,130,1],[933,314,317,264,114,.81],
 [20,628,235,314,116,.98],[330,690,232,250,124,.76],[650,629,249,309,118,.96],[992,620,207,321,103,1],
 [1,942,302,312,124,.99],[303,996,331,258,122,.76],[657,937,205,317,109,1],[886,1076,368,178,180,.52],
 [147,0,420,556,188,.89],[673,90,433,498,175,.80],[149,590,378,580,182,.93],[700,590,300,653,149,1]
];
function frameIndex(p,pose,a,t,f){
 if(p.id===2){const poseId=nalaPose(pose,a);if(poseId!=null)return poseId}
 if(p.id===3){const poseId=carmenPose(pose,a,f);if(poseId!=null)return poseId}
 if(p.id===4){const poseId=marucaPose(pose,a);if(poseId!=null)return poseId}
 if(pose==='rise')return p.id===0?6:14;
 if(pose==='lowKick')return 13;
 if(pose==='evade')return a<.75?9:1;
 if(pose==='grab')return a<.58?4:5;
 if(p.id===1){const poseId=carloPose(pose,a);if(poseId!=null)return poseId}
 const index={idle:0,jump:3,jab:4,cross:5,hook:6,air:7,guard:8,duck:9,hurt:10,cap:11,back:17,taunt:p.id>=2?18:p.id?11:19};
 if(pose==='walk')return [1,2,1,0][Math.floor(a*4)%4];
 if(pose==='hat')return p.id?(a<.32?12:3):a<.12?11:a<.44?12:a<.83?16:11;
 if(pose==='wheel')return a<.22||a>.81?9:13;
 if(pose==='drink')return a<.1||a>.91?0:14;
 if(pose==='press')return a<.12?9:a<.52?15:a<.6?9:6;
 if(pose==='ult')return a<.13?9:a<.31?6:a<.59?(p.id?3:18):a<.87?7:9;
 if(['jab','cross','hook','air'].includes(pose)){
 if(a<.19||a>.83)return pose==='air'?3:1;
 }
 return index[pose]??0
}
function fighter(p,x,y,scale,dir,pose='idle',phase=0,t=0,flash=false,buffed=false,f=null,skin=null){
 const prevSkin=_drawSkin;_drawSkin=skin??f?.skin??0;
 try{
 if(p.id===15)return duoSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===14)return jdSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===13)return moyaSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===12)return belenSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===11)return flockSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===10)return albaSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===9)return plushSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(f&&(pose==='charge'||pose==='powerHit'&&f.move?.powered))return heavySprite(f,x,y,scale,dir,t);
 if(pose==='idle'&&!f?.carrying){
  // Respiración y balanceo vivo de guardia manteniendo los pies firmes sobre el suelo.
  const beat=t*[4.8,5.4,6.4,3.1,3.4,4.4,3.5,3.9,4.6][p.id]+p.id+(f?.i||0)*2;
  const breath=Math.sin(beat)*.024+Math.sin(beat*2)*.007;
  const lean=Math.sin(beat*.5)*.034+Math.sin(beat+.6)*.011;
  ctx.save();ctx.translate(x,y);ctx.transform(1-breath*.35,0,-dir*lean,1+breath,0,0);ctx.translate(-x,-y);
  drawPose(p,x,y,scale,dir,pose,phase,t,flash,buffed,f);
  ctx.restore();return
 }
 drawPose(p,x,y,scale,dir,pose,phase,t,flash,buffed,f)
 }finally{_drawSkin=prevSkin}
}
function drawPose(p,x,y,scale,dir,pose,phase,t,flash,buffed,f){
 if(p.id===8)return starSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===1&&(pose==='rise'||pose==='powerHit'&&f?.move?.style==='rise'||pose==='charge'&&f.chargeDir==='up'))return carloSweep(x,y,dir,pose,phase,flash);
 if(p.id===7)return robSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===6&&(f?.carrying||['walk','run'].includes(pose)))return litaSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(f&&['run','walk','land','brake','doubleJump','fall','charge','powerHit','dashHit'].includes(pose))
  return actionSprite(p,x,y,scale,dir,pose,phase,t,flash,buffed,f);
 baseFighter(p,x,y,scale,dir,pose,phase,t,flash,buffed,f)
}
function baseFighter(p,x,y,scale,dir,pose,phase,t,flash,buffed,f){
 if(p.id===2&&pose==='bite'&&f?.move?.launched){
  return drawAerial(p,1,x,y,dir,.44,flash,f)
 }
 if(p.id===6)return litaSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(p.id===3&&f&&!f.crutch&&pose==='idle')return stepSprite(p,x,y,scale,dir,'walk',0,flash,f);
 if(pose==='rescue'&&p.id<3&&f?.move?.name==='rescue')return drawRescue(f,x,y,dir,flash);
 if(p.id===5)return leoSprite(x,y,scale,dir,pose,phase,t,flash,f);
 if(pose.startsWith("aerial"))return drawAerial(p,Number(pose.at(-1)),x,y,dir,phase,flash,f);
 const n=frameIndex(p,pose,phase,t,f);
 const baseSheet=[0,1,4,6,8][p.id]??0,extraSheet=[2,3,5,7,9][p.id]??2;
 const rawImg=sheets[n>=16?extraSheet:baseSheet];
 if(!rawImg||!rawImg.naturalWidth)return;
 const img=skinSheet(rawImg,p.id,n>=16?'extra':'base');
 const [sx,sy,w,h,pivot,factor]=([frames,carloFrames,nalaFrames,carmenFrames,marucaFrames][p.id]??frames)[n];
 const bob=pose==='walk'?Math.sin(phase*Math.PI*4)*2:0;
 const height=scale===1?(p.id===2?45:57):scale===2?(p.scale2||(p.id?149:140)):scale===3?(p.scale3||(p.id?201:192)):(p.id===2?Math.round(scale*.72):scale);
 const k=(height*factor+bob)/h;
 let spinScale=1,nalaDx=0,nalaDy=0,nalaRot=0,nalaSx=1,nalaSy=1;
 if(p.id===2&&(pose==='tornado'||pose==='feast')){
  const spinStart=pose==='feast'?.18:.25,spinEnd=pose==='feast'?.78:.85;
  if(phase<spinStart){
   const kSpin=phase/spinStart;
   const c=Math.cos(kSpin*kSpin*Math.PI*3);
   spinScale=(c>=0?1:-1)*Math.max(.24,Math.abs(c));
  }else if(phase<spinEnd){
   const c=Math.cos(t*(pose==='feast'?52:42));
   spinScale=(c>=0?1:-1)*Math.max(.3,Math.abs(c));
  }
 }else if(p.id===2){
  if(pose==='bite'&&!f?.move?.launched){
   const q=f?.move?.charge||0;
   nalaDx=-6*q+Math.sin(t*72)*2.4*q;nalaSx=1+.1*q;nalaSy=1-.14*q
  }else if(['jab','cross','hook'].includes(pose)&&phase>=.18&&phase<=.76){
   const push=Math.sin(Math.PI*(phase-.18)/.58);
   nalaDx=push*(pose==='hook'?14:9);nalaSx=1+push*.12;nalaSy=1-push*.06
  }else if(pose==='rise'&&phase>=.16&&phase<=.76){
   const push=Math.sin(Math.PI*(phase-.16)/.6);
   nalaDy=-14*push;nalaRot=-.16*push;nalaSy=1+push*.12
  }else if(pose==='lowKick'&&phase>=.16&&phase<=.76){
   const push=Math.sin(Math.PI*(phase-.16)/.6);
   nalaDx=10*push;nalaRot=.14*push
  }
 }else if(scale===2){
  // Fluid anticipation, lunge stretch, and impact polish for Joel, Carlo, Carmen & Maruca!
  if(['jab','cross','hook','serve'].includes(pose)){
   if(phase<.16){const u=phase/.16;nalaDx=-5*u;nalaSy=1-.06*u;nalaSx=1+.05*u}
   else if(phase<=.78){
    const push=Math.sin(Math.PI*(phase-.16)/.62);
    nalaDx=push*(pose==='hook'||pose==='serve'?14:pose==='cross'?11:8);
    nalaSx=1+push*.09;nalaSy=1-push*.04;nalaRot=push*(pose==='hook'?.06:.03)
   }
  }else if(pose==='rise'){
   if(phase<.16){nalaDy=4*(phase/.16);nalaSy=.93;nalaSx=1.06}
   else if(phase<=.78){
    const push=Math.sin(Math.PI*(phase-.16)/.62);
    nalaDy=-12*push;nalaRot=-.10*push;nalaSy=1+push*.09;nalaSx=1-push*.04
   }
  }else if(pose==='lowKick'||pose==='sweep'){
   if(phase>=.14&&phase<=.78){
    const push=Math.sin(Math.PI*(phase-.14)/.64);
    nalaDx=11*push;nalaSx=1+push*.08;nalaSy=1-push*.05;nalaRot=.07*push
   }
  }else if(pose==='guard'||pose==='duck'){
   const br=Math.sin(t*5.6)*.018;
   nalaSy=(pose==='duck'?.93:.97)+br;nalaSx=(pose==='duck'?1.06:1.03)-br*.6
  }else if(pose==='evade'){
   const ev=Math.sin(Math.PI*Math.max(0,Math.min(1,phase)));
   nalaDx=9*ev;nalaRot=.16*ev;nalaSx=1+.08*ev;nalaSy=1-.08*ev
  }else if(pose==='jump'){
   const up=f?Math.max(0,Math.min(1,-f.vy/450)):.5;
   nalaSy=1+.08*up;nalaSx=1-.06*up;nalaRot=-.05*up
  }else if(pose==='hurt'){
   nalaDx=Math.sin(t*56)*3.2;nalaRot=f?Math.max(-.25,Math.min(.25,(f.vx||0)*dir*.00055)):.09
  }
 }
 const atkSwoosh=scale===2&&['jab','cross','hook','rise','lowKick','sweep','serve'].includes(pose)&&phase>=.18&&phase<=.70;
 ctx.save();ctx.translate(Math.round(x+nalaDx*dir),Math.round(y+nalaDy));ctx.scale(dir*spinScale*nalaSx,nalaSy);
 if(nalaRot)ctx.rotate(nalaRot);
 if(p.id===3&&['walk','taunt'].includes(pose)){
  ctx.rotate(Math.sin(t*(pose==='walk'?5.5:2.5))*(pose==='walk'?.075:.04));
 }
 ctx.imageSmoothingEnabled=true;
 if(p.id===1&&(n===5||n===6||n===12)){
 // Exclude the neighbouring foot or hand where two poses share a column.
 ctx.save();ctx.translate(-pivot*k,-h*k);ctx.scale(k,k);
 ctx.beginPath();ctx.moveTo(0,0);
 if(n===5){ctx.lineTo(w,0);ctx.lineTo(w,120);ctx.lineTo(267,200);ctx.lineTo(267,h)}
 else {ctx.lineTo(w,0);ctx.lineTo(w,n===12?130:h);ctx.lineTo(n===12?270:w,h)}
 ctx.lineTo(0,h);if(n===6){ctx.lineTo(0,103);ctx.lineTo(57,78);ctx.lineTo(57,0)}
 ctx.closePath();ctx.clip();drawWithFlash(flash,()=>ctx.drawImage(img,sx,sy,w,h,0,0,w,h),1);ctx.restore();ctx.restore();return
 }
 if(buffed){ctx.shadowBlur=15;ctx.shadowColor='#ffbf27'}
 drawWithFlash(flash,()=>ctx.drawImage(img,sx,sy,w,h,-pivot*k,-h*k,w*k,h*k),1);
 if(atkSwoosh){
  const su=(phase-.18)/.52,fade=1-su*.8;
  const col=['#ffd338','#42d4ff','#ff94d4','#59f0a4','#89dbff'][p.id]||paper;
  const col2=['#ff7f32','#ffffff','#ffd86b','#ffffff','#ffffff'][p.id]||paper;
  const small=p.id===2?.68:1;
  ctx.save();ctx.globalAlpha=.76*fade;ctx.lineCap='round';
  if(pose==='rise'){
   ctx.strokeStyle=col;ctx.lineWidth=6*small;ctx.beginPath();ctx.arc(8*small,-86*small,60*small,-1.75+su*.45,-.42+su*.45);ctx.stroke();
   ctx.strokeStyle=col2;ctx.lineWidth=2.5*small;ctx.beginPath();ctx.arc(10*small,-86*small,55*small,-1.62+su*.45,-.52+su*.45);ctx.stroke()
  }else if(pose==='lowKick'||pose==='sweep'){
   line(ctx,16*small+su*14,-16*small,78*small+su*12,-14*small,col,5*small);
   line(ctx,24*small+su*14,-16*small,82*small+su*12,-14*small,col2,2.2*small)
  }else{
   const cy=(pose==='hook'?-88:-78)*small,rad=(pose==='hook'||pose==='serve'?64:54)*small;
   ctx.strokeStyle=col;ctx.lineWidth=6*small;ctx.beginPath();ctx.arc(16*small,cy,rad,-.58+su*.28,.44+su*.28);ctx.stroke();
   ctx.strokeStyle=col2;ctx.lineWidth=2.4*small;ctx.beginPath();ctx.arc(20*small,cy,rad-4*small,-.50+su*.28,.36+su*.28);ctx.stroke()
  }
  ctx.restore()
 }
 ctx.restore()
}
function portrait(p,x,y,w,h,skin=0){
 const prevSkin=_drawSkin;_drawSkin=skin||0;
 try{
 if(p.id===15)return duoPortrait(x,y,w,h,skin);
 if(p.id===14)return jdPortrait(x,y,w,h);
 if(p.id===13)return moyaPortrait(x,y,w,h);
 if(p.id===12)return belenPortrait(x,y,w,h);
 if(p.id===11)return flockPortrait(x,y,w,h);
 if(p.id===10)return albaPortrait(x,y,w,h);
 if(p.id===9)return plushPortrait(x,y,w,h);
 if(p.id===8){const img=skinSheet(herbArt[0],8),s=img.naturalWidth/360;if(s)ctx.drawImage(img,29*s,0,29*s,29*s*h/w,x,y,w,h);return}
 if(p.id===7){const img=skinSheet(robArt.images[0],7);if(img.naturalWidth)ctx.drawImage(img,96,7,152,132,x,y,w,h);return}
 if(p.id===6){const img=skinSheet(litaImages[0],6);if(img.naturalWidth)ctx.drawImage(img,95,15,140,140*h/w,x,y,w,h);return}
 if(p.id===5){const img=skinSheet(leoImages[0],5);if(img.naturalWidth)ctx.drawImage(img,110,3,121,121*h/w,x,y,w,h);return}
 const rawImg=sheets[[2,1,5,6,8][p.id]??2];if(!rawImg||!rawImg.naturalWidth)return;
 const img=skinSheet(rawImg,p.id,p.id===0?'extra':'base');
 ctx.save();ctx.translate(x+w/2,y);ctx.scale(p.id===1?-1:1,1);
 ctx.imageSmoothingEnabled=true;
 const [sx,sy,size]=[[739,595,291],[83,4,135],[896,56,232],[94,18,108],[94,18,108]][p.id]??[739,595,291];
 ctx.drawImage(img,sx,sy,size,size*h/w,-w/2,0,w,h);ctx.restore()
 }finally{_drawSkin=prevSkin}
}
