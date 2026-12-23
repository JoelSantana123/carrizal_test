'use strict';
let stage=0;
const stageNames=['Muelle Carrizal','Casa de Maruca','Playa de Vargas'];
const street=new Image();street.src='personajes/callejon.png';
function streetView(t,play=false){
 if(!street.naturalWidth){backdrop(t);return}
 const y=play?camY:300,w=play?710:640,h=w*street.height/street.width;
 const x=play?-35-(camX-320)*.14:0,top=y-h*.855;
 ctx.save();
 rect(ctx,0,0,640,360,'#368bf1');
 ctx.translate(x,top);ctx.scale(w/640,h/360);
 ctx.drawImage(play?softStreet():street,0,0,640,360);
 if(top+h<360)ctx.drawImage(street,0,street.height-60,street.width,60,0,359,640,120);
 const glow=ctx.createRadialGradient(301,106,0,301,106,23);
 glow.addColorStop(0,'rgba(255,230,110,'+(.35+.25*Math.sin(t*2))+')');glow.addColorStop(1,'#ffb10000');
 rect(ctx,275,80,52,52,glow);
 for(let i=0;i<5;i++){
 const u=t*1.6+i*7,bx=370+i*36+17*Math.sin(u),by=210+27*Math.cos(u*.63);
 const r=1+Math.abs(Math.sin(u*6))*2.7;
 oval(ctx,bx-r,by,r,2,i%2?gold:paper);oval(ctx,bx+r,by-1,r,2,i%2?orange:blue);rect(ctx,bx,by,1,3,ink)
 }
 for(let i=0;i<3;i++){
 const u=(t*28+46*i)%825-120,v=14+6*Math.sin(t+i)+i*4;
 for(const d of [-1,1])line(ctx,u,v,u+6*d,v-3*Math.cos(t*7+i),ink,1)
 }
 for(let i=0;i<7;i++){
 const u=(i*107+t*40)%695-20;
 oval(ctx,u,302+7*Math.sin(t*3+i)+i*4,3,1,i%2?'#9b682d':'#637035')
 }
 ctx.restore()
}
let streetLayer;
function softStreet(){
 if(!streetLayer){
  streetLayer=document.createElement('canvas');
  streetLayer.width=1280;streetLayer.height=720;
  const c=streetLayer.getContext('2d');
  c.filter='blur(1.6px) saturate(.83) contrast(.77) brightness(1.13)';
  c.drawImage(street,-3,-3,1286,726)
 }
 return streetLayer
}
const beach=new Image();beach.src='personajes/vargas.png';
function vargasView(t){
 if(!beach.naturalWidth)return backdrop(t);
 ctx.drawImage(beach,0,0,640,360);
 rect(ctx,0,0,640,360,'#e1f3ff22');
 for(let i=0;i<60;i++){
  const x=210+(i*137)%258,y=141+(i*19)%31;
  const a=Math.sin(t*3+i*53);
  if(a>.45)rect(ctx,x,y,Math.round(a*4),1,paper);
  if(a>.98)rect(ctx,x+1,y-1,1,3,paper)
 }
}
function vargasRock(){
 const [l,r,y]=pierDecks[0];
 ctx.save();ctx.translate(l,y);
 const w=r-l;
 // Basalto, estratos de tierra compactada y una franja clara de grava.
 let seed=127;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,38);
 for(let x=w-14;x>0;x-=19)ctx.lineTo(x,42+Math.min(x,w-x,130)*.37+rand()*22);
 ctx.lineTo(0,36);ctx.closePath();ctx.fillStyle='#252337';ctx.fill();ctx.clip();
 const facet=(pts,color)=>{
  ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(Math.round(x),Math.round(y));
  ctx.closePath();ctx.fillStyle=color;ctx.fill()
 };
 for(let j=4;j>=0;j--){
  for(let x=-15;x<w;){
   const b=14+rand()*44,v=8+j*17+rand()*13;
   const a=[x,v+9],c=[x+b*.28,v],d=[x+b*.86,v+2],e=[x+b,v+14];
   const g=[x+b*.58,v+19+rand()*15],h=[x+b*.12,v+20],m=[x+b*.36,v+8];
   facet([a,c,d,e,g,h],['#524754','#665558','#403949','#574951'][Math.floor(rand()*4)]);
   facet([a,c,d,m],j?'#796465':'#987963');
   facet([m,d,e,g],j>1?'#302d40':'#453b47');
   x+=b
  }
 }
 rect(ctx,0,0,w,18,'#ae8161');
 for(let i=0;i<430;i++)rect(ctx,rand()*w,rand()*18,2+rand()*7,2+rand()*3,i%2?'#725a55':'#dbb281');
 rect(ctx,0,0,w,4,'#ffe6aa');
 for(const x of [0,w-18])rect(ctx,x,0,18,8,'#fff6dc');
 ctx.restore()
}
function stagePicker(t){
 backdrop(t);rect(ctx,0,0,640,336,'#10132bc9');banner('ELIGE ESCENARIO',25);
 stageNames.forEach((name,i)=>{
 const x=10+i*208,active=cursor===i,c=active?gold:'#65738b';
 rect(ctx,x,91,204,174,c);rect(ctx,x+3,94,198,168,ink);
 ctx.save();ctx.translate(x+6,97);ctx.scale(192/640,108/360);
 ctx.beginPath();ctx.rect(0,0,640,360);ctx.clip();
 if(i===1)streetView(t);
 else{
  if(i===2)vargasView(t);else pier(t);
  ctx.translate(320,255);ctx.scale(.58,.58);ctx.translate(-320,-300);
  if(i===2)vargasRock();else pierDecks.forEach(drawDeck)
 }
 ctx.restore();label(name,x+102,215,2,active?gold:paper,'center',1);
 label(['Plataformas y bordes','Suelo continuo','Una plataforma'][i],x+102,243,1,paper);
 targets.push({x,y:91,w:204,h:174,n:i})
 });
 footer('← →  ELEGIR     ENTER  CONFIRMAR')
}
