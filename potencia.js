'use strict';
// Cada fila corresponde a un luchador. Lateral, alto y bajo.
// Nombre, alcance, daño base, ángulo, preparación/actividad/recuperación en fotogramas a 60 Hz.
const heavyBook=[
 [['Directo',95,16,32,5,7,14],['Uppercut',168,15,81,5,9,13],['Barrido',106,14,24,6,9,15]],
 [['Raquetazo',128,17,34,7,8,18],['Arco de pala',192,16,83,6,11,16],['Pala al suelo',106,16,45,8,8,19]],
 [['Embestida',93,14,28,4,9,12],['Colmillos',128,14,76,4,8,12],['Coletazo',80,13,23,5,10,12]],
 [['Muletazo',135,16,32,8,8,18],['Almohada',178,14,86,7,11,15],['Muleta baja',121,15,27,9,9,17]],
 [['Lavadora',124,19,31,9,9,21],['Sacudida',173,16,79,6,12,16],['Portazo',110,17,37,8,10,19]],
 [['Botellazo',124,16,36,6,7,16],['Remate',191,15,78,6,11,17],['Botella baja',113,15,25,7,9,15]],
 [['Cholazo',110,17,37,7,8,17],['Campanazo',175,16,84,7,11,16],['Doble chola',93,16,29,8,11,18]],
 [['Martillazo',107,19,32,10,8,22],['Cabezazo',161,17,82,9,9,20],['Culazo',110,17,56,11,10,23]],
 [['Bolsa herbal',120,16,39,7,8,17],['Zarza',197,15,82,7,11,17],['Raíces',124,14,44,8,12,18]],
 [['Manopla',99,17,34,7,8,17],['Gancho',148,15,82,6,10,16],['Aplastar',88,17,45,9,10,19]],
 [['Zancada',85,15,32,5,8,14],['Patada alta',138,14,81,5,10,15],['Barrida',86,14,29,6,9,15]],
 [['Pico largo',98,15,32,5,8,15],['Despegue',132,14,83,5,10,14],['Rasante',91,14,25,6,9,15]],
 [['Reseña 5★',104,16,34,6,8,15],['Plano Picado',176,15,82,6,10,14],['Corte Bajo',100,15,26,7,9,15]],
 [['Patineteazo',108,16,34,6,8,15],['Salto Conejo',172,15,82,6,10,14],['Taconazo',102,15,26,7,9,15]],
 [['Tajo Diamante',140,18,33,7,9,16],['Corte Ender',188,16,82,6,10,15],['Barrido Diamante',128,16,27,7,9,16]],
 [['Puño doble',86,14,34,6,9,16],['En punta',145,14,82,6,9,15],['Doble bajo',85,13,26,6,10,16]]
];
const heavyImages=['personajes/potencialado.png','personajes/potenciaalta.png','personajes/potenciabaja.png','personajes/potenciacarga.png'].map(src=>{let img=new Image();img.src=src;return img});
// Límites, pivote horizontal y altura dibujada. La línea de apoyo se mantiene al cambiar de celda.
const heavyCells=[
 [[36,93,378,377,163,125],[425,91,826,375,564,130],[855,109,1212,305,1010,82],
 [12,491,415,783,135,125],[400,510,811,785,542,119],[830,492,1244,786,974,125],
 [19,912,393,1210,156,127],[395,911,790,1211,539,126],[805,914,1245,1215,958,126]],
 [[95,17,306,385,198,168],[498,0,731,385,607,190],[956,80,1145,378,1030,133],
 [85,415,292,806,179,174],[493,405,743,812,595,178],[908,387,1140,800,1022,194],
 [78,852,316,1247,185,173],[501,843,735,1186,608,141],[932,802,1137,1254,1019,198]],
 [[25,130,396,365,126,97],[442,134,799,365,539,106],[864,182,1236,366,1042,77],
 [12,550,395,782,125,94],[430,534,812,790,521,103],[844,550,1243,789,973,103],
 [25,976,393,1210,201,97],[425,963,796,1207,548,100],[840,975,1248,1213,943,95]],
 [[49,74,360,374,182,132],[440,38,790,377,606,144],[859,120,1198,360,1025,96],
 [15,468,404,798,194,133],[451,473,760,801,612,132],[841,454,1247,800,1022,140],
 [38,890,380,1225,176,129],[424,885,805,1226,597,126],[847,889,1240,1230,1013,132]]
];
const heavyIndex=zone=>zone==='up'?1:zone==='down'?2:0;
const saturate=v=>Math.max(0,Math.min(1,v));
function beginHeavy(f,a,c){
 const id=f.p.id,k=heavyIndex(a.zone);
 const [title,range,base,angle,start,active,end]=heavyBook[id][k];
 const weak=id===3&&!f.crutch&&k!==1;
 const wind=Math.max(2,start-Math.round(3*c));
 f.move={name:['hook','rise','lowKick'][k],style:['straight','rise','low'][k],title,k,
  powered:true,charge:c,launch:true,weak,angle,range:weak?62:range,time:0,
  damage:(weak?9:base)*(1+c*.68),start:wind/60,active:active/60,duration:(wind+active+end)/60};
 f.chain=0;f.duck=false;f.land=0;f.vx=0;
 sound('windup')
}
function driveHeavy(f,m){
 if(m.time<m.start||m.swung)return;
 m.swung=true;
 f.vx=f.face*([410,355,620,260,285,385,285,312,300,340,450,390,375,385,395,428][f.p.id]*(m.k===0?1:m.k===2?.21:.07))*(.8+.35*m.charge);
 if(f.p.id===9)f.vx=f.face*[1,.45,.72][m.k]*(300+300*m.charge);
 dust(f,5+Math.round(6*m.charge));sound(['swing','whizz','bark','swing','whizz','whizz','swing','swing','crujido','roce','whizz','whizz','whizz','whizz','cut','swing'][f.p.id]);

}
function heavyShape(f,m){
 const id=f.p.id,k=m.k,r=m.range,u=(m.time-m.start)/m.active;
 if(u<0||u>1)return [];
 const zones=[];
 const add=(x,h,rad,tip=false)=>zones.push({x:f.x+f.face*x,y:f.y-h,r:rad,tip});
 if(k===1){
  const swing=[1,4,5].includes(id);
  const x=swing?Math.sin((.5-u)*2.65)*88:[28,0,17,19,0,0,26,10,27,20,29,14,24,24,22,27][id];
  const h=r-(swing?Math.abs(x)*.55:9);
  add(x*.5,h-52,39);add(x,h,30,true)
 }else if(k===0){
  const h=[90,95,67,86,66,92,92,90,81,56,71,55,82,84,92,60][id];
  add(r*.42,h-12,32);add(r*.73,h,27);add(r,h,id===4?36:20,true)
 }else{
  add(r*.42,27,32);add(r*.77,24,27);add(r,22,22,true);
  if([2,6,7,8].includes(id)){add(-r*.45,25,34);add(-r*.84,24,26,true)}
 }
 return zones
}
function chargedContact(f,b,m){
 if(m.hit)return;
 const zones=heavyShape(f,m);
 for(const z of zones)hitWashers(f,z.x,z.y,z.r,z.r,f.face);
 if(b.inv)return;
 const z=zones.find(z=>Math.hypot(Math.max(0,Math.abs(b.x-z.x)-bodyWidth(b)),Math.max(0,z.y-b.y,b.y-hurtHeight(b)-z.y))<=z.r);
 if(!z)return;
 const sweet=z.tip&&!m.weak;
 m.hit=true;impact(f,b,{...m,sweet,damage:m.damage*(sweet?1.18:1)},Math.sign(b.x-f.x)||f.face,z.y)
}
function heavySprite(f,x,y,scale,dir,t){
 const id=f.p.id,hold=f.pose==='charge',m=f.move,k=hold?heavyIndex(f.chargeDir):m.k;
 const c=hold?f.phase:m.charge,h=f.p.scale2||140;
 const u=hold?-1:(m.time-m.start)/m.active;
 const tail=hold?0:saturate((m.time-m.start-m.active)/(m.duration-m.start-m.active));
 const col=['#ffe486','#71dbff','#ffb478','#f6a1e2','#89dbff','#ff9e59','#e6fb77','#ff825e','#83ffad','#85dfff','#ff9e66','#8ce6ff','#00e054','#ff44aa','#4ef3ff'][id]||'#ffe486';
 ctx.save();ctx.translate(x,y);ctx.scale(dir*(scale===2?1:scale/h),scale===2?1:scale/h);
 const basic=(pose,a)=>drawPose(f.p,0,0,2,1,pose,a,t,false,false,f);
 if(hold||u<0){
  const lift=hold?c:1;
  ctx.save();ctx.transform(1,0,(k===1?.035:.105)*lift+Math.sin(t*84)*.012*c,1-.045*lift,0,0);
  if(k===1&&id===1)carloSweep(0,0,1,'charge',c,false);
  else if(k===1&&[3,4,5,6].includes(id)||id===3&&!f.crutch)basic('duck',.1);
  else{
   const jset=id===0?customSet(0):null;
   const customExtras=jset&&jset.extras.naturalWidth?jset.extras:null;
   const [l,top,r,b,pivot,height]=customExtras?joelCustomHeavy[3]:heavyCells[3][id],s=height/(b-top);
   const img=customExtras||skinSheet(heavyImages[3],id);
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(img,l,top,r-l,b-top,(l-pivot)*s,-height,(r-l)*s,height)
  }
  ctx.restore();
  const cy=-h*(k===2?.29:.52),cx=k===0?-27:0;
  for(let j=0;j<10;j++){
   const p=(j*.1+t*(.9+c))%1,a=j*2.4+t*2,d=(1-p)*64+14;
   ctx.globalAlpha=p;line(ctx,cx+Math.cos(a)*d,cy+Math.sin(a)*d,cx+Math.cos(a)*(d+13),cy+Math.sin(a)*(d+13),c>=1?paper:col,3)
  }
  ctx.globalAlpha=1;
  ctx.strokeStyle=c>=1?paper:col;ctx.lineWidth=3;ctx.beginPath();
  ctx.arc(0,cy,h*.59+Math.sin(t*18)*2,-1.57,6.28*c-1.57);ctx.stroke()
 }else if(tail<.44){
  const jset=id===0?customSet(0):null;
  const customExtras=jset&&jset.extras.naturalWidth?jset.extras:null;
  const [l,top,r,b,pivot,height]=customExtras?joelCustomHeavy[k]:heavyCells[k][id],s=height/(b-top);
  const a=saturate(u),arc=4*a*(1-a);
  const imgSrc=customExtras||skinSheet(heavyImages[k],id);
  const drawBody=(ghost=false)=>{
   ctx.save();
   if(ghost){ctx.globalAlpha=.24;ctx.translate(-14,0)}
   ctx.translate((k===0?16:5)*(a-.35),-(id===2&&k===0?14+16*arc:id===7&&k===1?10+19*arc:k===1?8*arc:0));
   ctx.scale(1+(k===0?.09*arc:0),1+(k===1?.09*arc:k===2?-.05*arc:0));
   ctx.rotate((a-.5)*[.16,-.26,.11][k]);
   ctx.imageSmoothingEnabled=true;
   if(m.weak)basic(k===0?'jab':'duck',.5);
   else if(k===1&&id===1&&Math.abs(a-.5)>.2)carloSweep(0,0,1,'powerHit',.23+a*.62,false);
   else if(customExtras||heavyImages[k].naturalWidth){
    if(k===0&&(id===3||id===4)){
     // El extremo de la muleta y el pie de Maruca comparten columna.
     ctx.beginPath();
     if(id===3){ctx.rect(-150,-155,310,91);ctx.rect(-150,-64,250,70)}
     else{ctx.rect(-47,-145,220,85);ctx.rect(-89,-60,270,66)}
     ctx.clip()
    }
    const flashHit=!ghost&&u>=0&&u<.26;
    drawWithFlash(flashHit,()=>ctx.drawImage(imgSrc,l,top,r-l,b-top,(l-pivot)*s,-height,(r-l)*s,height),.85);
   }
   ctx.restore()
  };
  if(c>.35&&tail<.24)drawBody(true);
  drawBody(false);
  ctx.globalAlpha=(1-tail*2)*.68;
  if(k===1){
   for(let j=0;j<3;j++){
    ctx.strokeStyle=j===1?paper:col;ctx.lineWidth=j===1?3.5:6;
    ctx.beginPath();ctx.arc(0,-m.range+90,116-j*6,-.36-a*2.4,-.36-a*2.4+1.25);ctx.stroke()
   }
  }else{
   const cy=k===2?-18:-[90,95,67,86,66,92,92,90,81,56,71,55,82,84,92,60][id];
   ctx.strokeStyle=col;ctx.lineWidth=5;ctx.beginPath();ctx.arc(m.range*.35,cy,m.range*.62,-.55,.55);ctx.stroke();
   for(const j of [-1,1]){
    const off=k===2?15:24;
    line(ctx,m.range*.58+a*14,cy+j*off,m.range+12,cy+j*off*.84,col,3.5);
    line(ctx,m.range*.60,cy+j*off,m.range+8,cy+j*off*.84,paper,1.5)
   }
   if(k===2&&[2,6,7,8].includes(id))line(ctx,-8,-16,-m.range,-22,col,5)
  }
 }else{
  ctx.transform(1,0,-.17*(1-tail),1,0,0);
  basic(tail>.79?'idle':k===2?'duck':'guard',.2)
 }
 ctx.restore()
}
function basicShapes(f,m){
 if(f.p.id===15&&m.name!=='air')return [];
 if(m.powered||m.skill!=null||m.row!=null||f.phase<.23||f.phase>.68||
  !['jab','cross','hook','lowKick','air','rise','press','sweep'].includes(m.name))return [];
 const id=f.p.id,reach=id===3?(f.crutch?134:52):id===1&&m.name==='hook'?102:65+f.p.reach;
 const ball=(x,y,r)=>({x:f.x+x*f.face,y:f.y-y,r});
 const p=(f.phase-.23)/.45;
 if(id===14){
  if(m.style==='rise')return [ball(28,88,42),ball(50-32*p,134+54*p,44)];
  if(m.name==='cross'&&m.style!=='dash')return [ball(36,82,30),ball(76,84,30),ball(106,86,28)];
  if(m.name==='hook')return [ball(38,88,30),ball(80,104,32),ball(114,114,30)];
  if(m.style==='low')return [ball(34,26,28),ball(72,24,28),ball(102,22,26)]
 }
 if(id===10){
  if(m.name==='hook')return [];
  if(m.name==='rise')return [ball(22,76,32),ball(39,118,30)];
  if(m.name==='jab')return [ball(43,87,24)];
  if(m.name==='cross'&&m.style!=='dash')return [ball(55,73,28)]
 }
 if(id===9&&m.name==='hook')return [ball(52,119-92*Math.min(1,p*2),42)];
 if(m.style==='rise'){
  if(id===1){
   const a=.75-3.85*(f.phase-.24)/.53;
   return [ball(83*Math.cos(a),92-83*Math.sin(a),40)]
  }
  if(id===4)return [ball(0,111,76)];
  return [ball(24,66,34),ball(40-30*p,96+56*p,37)]
 }
 if(m.style==='spin')return [ball(-32,50,42),ball(32,50,42)];
 if(m.style==='dive')return [ball(0,-29,52)];
 const h=m.style==='low'?22:id===2?39:id===11?53:m.style==='dash'?56:74;
 const r=m.style==='low'?25:30;
 const end=m.style==='dash'||m.style==='straight'||m.style==='low'?Math.max(reach,id===3&&!f.crutch?47:81):reach;
 return [ball(27,h,r),ball(end*.68,h,r),ball(end-12+10*Math.sin(p*Math.PI),h,r)]
}
function basicContact(f,b,m){
 const zones=basicShapes(f,m);
 for(const z of zones)hitWashers(f,z.x,z.y,z.r,z.r,f.face);
 if(m.hit||b.inv)return;
 const z=zones.find(z=>Math.hypot(Math.max(0,Math.abs(b.x-z.x)-bodyWidth(b)),Math.max(0,z.y-b.y,b.y-hurtHeight(b)-z.y))<=z.r);
 if(!z)return;
 m.hit=true;impact(f,b,m,Math.sign(b.x-f.x)||f.face,z.y)
}
