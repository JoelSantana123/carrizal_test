'use strict';
const leandro={id:5,name:'Leandro',short:'LEO',alias:'Cubataman',speed:199,jump:458,hp:106,power:1,reach:5,scale2:145,
 stats:[7,6,8,6,8,7,5],bio:['Leandro Santana / Cubataman','Cuatro botellazos rompen el cristal.','Derrape levanta y Contra cubre todo.'],
 moves:[
 {name:'rally',title:'Rally',duration:1.05,cool:4.4,sfx:'motor'},
 {name:'rescue',title:'Trago',duration:.49,cool:1,sfx:'rocket'},
 {name:'sumPunch',title:'SUM',duration:1.38,cool:4.6,sfx:'sumCharge'},
 {name:'counter',title:'Contra',duration:.66,cool:3.2,sfx:'block'},
 {name:'fiesta',title:'Cubatazo',duration:1.17,cool:0,sfx:'super'},
 {name:'taunt',title:'Burla',duration:.85,cool:2,sfx:'ok'}]};
const leoImages=['personajes/leandro.png','personajes/cristal.png'].map(src=>{let i=new Image();i.src=src;return i});
const leoFrames=[
 [25,0,235,315,144,1],[351,0,225,314,462,1],[625,18,280,296,754,.94],[943,0,292,245,1065,.78],
 [0,326,328,302,118,.96],[338,317,235,312,459,1],[574,359,375,271,731,.85],[951,313,303,236,1070,.76],
 [8,629,259,294,135,.95],[340,693,232,224,445,.73],[646,624,253,291,770,.95],[947,603,244,299,1068,.91],
 [0,926,292,321,121,1],[277,990,374,257,462,.88],[715,916,178,338,795,1.14],[978,919,220,335,1083,1],
 [49,0,321,421,205,1],[412,15,397,404,607,.96],[830,0,400,350,998,.81],
 [29,422,355,388,207,.97],[387,420,408,389,539,.97],[780,440,460,366,981,.9]
];
// Columns are preparation, contact and recovery. Keep the pelvis aligned in flight.
const leoActionSheets=['personajes/leandroaire.png','personajes/leandrosuelo.png'].map(src=>{
 const img=new Image();img.src=src;return img
});
const leoActions=[
 [[75,106,262,255,140],[424,0,216,391,543],[760,46,242,325,899]],
 [[80,424,225,290,169],[385,434,322,280,497],[744,440,321,272,861]],
 [[64,755,218,285,163],[360,745,339,298,545],[780,754,231,283,872]],
 [[79,1105,200,246,170],[399,1082,247,352,530],[772,1174,231,263,873]],
 [[111,60,212,226,194],[466,91,333,196,558],[823,80,411,206,1007]],
 [[36,327,326,290,171],[452,327,297,290,603],[851,327,339,290,998]],
 [[39,688,362,202,180],[499,646,213,233,605],[887,662,270,231,1012]],
 [[68,948,269,300,184],[477,948,265,300,606],[905,896,278,352,1034]]
];
const leoSteps=new Image();leoSteps.src='personajes/pasos.png';
// Left, right, hip pivot, sole, bottle tip.
const leoStride=[
 [80,390,219,420,201,231],[570,795,668,420,609,297],
 [969,1280,1106,420,1028,297],[1450,1675,1539,420,1491,297],
 [24,416,208,851,128,704],[510,802,662,855,646,721],
 [940,1260,1095,851,1008,704],[1410,1688,1549,855,1518,722]
];
function leoSprite(x,y,scale,dir,pose,a,t,flash,f){
 const broken=f?.glass>0,H=scale===1?57:scale===2?leandro.scale2:scale===3?196:scale;
 if(['sumPunch','counter','riposte'].includes(pose))return leoSpecialSprite(x,y,H,dir,pose,a,flash);
 const idle=broken?16:0,jump=broken?18:3;
 let n=({jump,guard:8,duck:9,hurt:10,win:15,taunt:15,rescue:11,rally:13,air:7,lob:12})[pose]??idle;
 let row=-1,col=a<.23?0:a<.68?1:2,dy=0;
 const step=pose==='run'?4+Math.floor(a*4)%4:pose==='walk'?Math.floor(a*4)%4:-1;
 if(pose==='jump'&&f?.vy>80&&!broken){row=1;col=0}
 if(pose.startsWith('aerial'))row=Number(pose.at(-1));
 if(pose==='lowKick'||pose==='slide'){row=4;col=a<.15?0:a<.36?1:a<.82?2:0}
 if(pose==='grab'){row=5;col=a<.31?0:a<.56?1:2}
 if(pose==='evade'){row=6;col=Math.min(2,Math.floor(a*3))}
 if(pose==='lose'){row=6;col=2}
 if(pose==='rise')row=7;
 if(pose==='air'){
  if(f?.move?.style==='dive'){row=3;col=a<.16?0:f.ground?2:1}
  else if(a<.22||a>.72){row=2;col=0}
  else if(a>.44){row=2;col=1}
 }
 if(pose==='lob'&&a>.39){row=0;col=a<.71?1:2}
 if(pose==='rescue')n=a<.12||a>.88?jump:11;
 if(pose==='taunt')n=a<.14||a>.86?idle:15;
 if(pose==='fiesta'){
  if(a<.31)n=a<.12?5:4;
  else if(a<.63){row=0;col=a<.4?0:a<.54?1:2}
  else n=a<.72?5:a<.92?6:15
 }
 if(isRum(pose)&&row<0){
  if(broken)n=a<.22?19:a<.61?20:a<.85?21:16;
  else if(pose==='jab')n=a<.2?0:a<.72?4:1;
  else if(pose==='cross')n=a<.2?2:a<.71?4:0;
  else n=a<.23?5:a<.72?4:a<.88?2:0;
  if(f?.move?.airborne&&!broken){row=1}
 }
 let [sx,sy,w,h,pivot,z]=leoFrames[n],img=leoImages[+(n>=16)],k=H*z/h;
 if(step>=0&&leoSteps.naturalWidth){
  const [left,right,hip,sole]=leoStride[step];
  img=leoSteps;sx=left;sy=step<4?18:470;w=right-left;h=sole-sy;pivot=hip;k=H/388;
  if(step>=4)dy=-3*Math.sin(a*Math.PI*2)**2
 }
 if(row>=0){
  [sx,sy,w,h,pivot]=leoActions[row][col];img=leoActionSheets[+(row>=4)];
  k=H/(row<4?323:290);
  if(row<4&&!f?.ground)dy-=Math.max(0,315-h)*k*.44
 }
 if(!img.naturalWidth)return;
 ctx.save();ctx.translate(x,y+dy+(pose==='rally'?Math.sin(t*46)*1.6:0));ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;
 if(broken){ctx.shadowBlur=10;ctx.shadowColor=blue}
 ctx.save();ctx.translate(-pivot*k,-(sy+h)*k);ctx.scale(k,k);
 // Trim neighbouring cells where the original sheet packs poses tightly.
 if(row<0&&(n===12||n===4||n===13)){
  const points=n===12?[[0,930],[160,930],[180,955],[292,955],[292,1060],[270,1100],[270,1250],[0,1250]]:
   n===4?[[0,326],[328,326],[328,478],[270,520],[270,628],[0,628]]:
   [[277,990],[651,990],[651,1247],[277,1247],[277,1060],[321,1060],[321,990]];
  ctx.beginPath();for(const [u,v] of points)ctx.lineTo(u,v);ctx.closePath();ctx.clip()
 }
 // Keep the broken neck visible in the airborne and uppercut frames.
 const chip=broken&&(row===1||row===7||img===leoSteps);
 if(chip){
  ctx.beginPath();ctx.rect(sx,sy,w,h);
  const [u,v,angle]=img===leoSteps?[leoStride[step][4],leoStride[step][5],1.93]:
   (row===1?[[123,486,2.6],[665,510,-.08],[1028,570,.68]]:[[190,1114,2],[710,1035,1.67],[1088,960,1.7]])[col];
  ctx.save();ctx.translate(u,v);ctx.rotate(angle);if(img===leoSteps)ctx.scale(1.35,1.48);
  ctx.moveTo(0,-14);ctx.lineTo(50,-14);ctx.lineTo(50,15);ctx.lineTo(-3,15);ctx.lineTo(5,6);ctx.lineTo(-5,0);ctx.lineTo(5,-6);ctx.closePath();
  ctx.restore();ctx.clip('evenodd')
 }
 drawWithFlash(flash,()=>ctx.drawImage(skinSheet(img,5),sx,sy,w,h,sx,sy,w,h));ctx.restore();
 if(pose==='aerial0'||pose==='lob'||isRum(pose)&&broken){
  if(a>.19&&a<.77){
   const pala=pose==='aerial0'||pose==='lob',end=pala?-.32-(a-.2)*4.7:-1.7+3*a;
   ctx.strokeStyle=pala?'#ffeb9c':'#aaffff';ctx.lineWidth=4;ctx.beginPath();
   ctx.arc(0,-87,pala?82:95,end+(pala?1:-1),end,pala);ctx.stroke()
  }
 }
 ctx.restore()
}

function isRum(name){return ['jab','cross','hook','rise','rum','ledgeAttack','aerial1'].includes(name)}
function spray(x,y,count,colors){
 for(let i=0;i<count;i++)sparks.push({x,y,vx:Math.random()*490-245,vy:Math.random()*410-290,life:.17+Math.random()*.25,col:colors[i%colors.length]})
}
function rumHit(f,b){
 if(!f.glass){
 f.wear+=25;
 if(f.wear===100){f.glass=10;notice(f,'CRISTAL ROTO!',1);sound('shatter');shake=5}
 }
 if(f.glass&&f.glass<10)sound('cut');
 spray(b.x,b.y-80,f.glass?28:7,f.glass?[blue,paper,'#bdfbff']:[gold,orange])
}
function leoMotion(f,b,m,a){
 if(m.name==='sumPunch'&&!m.stage&&a>=.71){
  m.stage=1;f.vx=f.face*545;sound('sumBoom');
  spray(f.x+f.face*84,f.y-83,22,[gold,orange,paper])
 }
 if(m.name==='rally'){
 if(!m.stage){m.stage++;if(!f.ground)f.vy=Math.min(f.vy,-115)}
 const j=f.queue.findIndex(q=>q.n===2&&q.until>=elapsed);
 if(f.ground&&(j>=0||cpuSlot(f.i)&&a>.27&&a<.29)){
 if(j>=0)f.queue.splice(j,1);f.vy=-410;sound('whizz')
 }
 f.vx=f.face*(a<.85?426:180);
 if(Math.random()<.42)spray(f.x-80*f.face,f.y-14,1,[paper,orange]);
 if(stage!==1&&f.ground&&(f.x+f.face*22<f.ground[0]||f.x+f.face*22>f.ground[1])){f.vx=0;m.time=m.duration}
 }
 if(m.name==='slide'&&a<.68)f.vx=f.face*(a<.13?75:460*(1-a));
 if(m.name==='fiesta'&&a<.71){f.vx=f.face*315;if(Math.random()<.38)spray(f.x,f.y-39,2,[orange,gold])}
}
function leoStrike(f,b,m,dx,dy){
 const a=f.phase;
 if(m.name==='fiesta'){
 const step=a<.32?1:a<.64?2:3;
 if(a<.14||a>.9||m.last===step||Math.abs(dx)>134||Math.abs(dy)>124)return;
 m.last=step;impact(f,b,{name:'ult',damage:step===3?25:8,stun:.45,launch:step===3,knockback:step===3?1.25:1},f.face,b.y-69);
 spray(b.x,b.y-64,28,[paper,blue,gold]);sound('shatter');return
 }
 if(m.name==='sumPunch'||m.name==='riposte'){
  const sum=m.name==='sumPunch',reach=sum?135:145;
  if(m.hit||a<(sum?.71:.26)||a>(sum?.86:.76))return;
  hitWashers(f,f.x+f.face*reach/2,f.y-76,reach/2,50,f.face);
  if(dx< -8||dx>reach||dy< -123||dy-hurtHeight(b)>-29||b.inv)return;
  m.hit=true;impact(f,b,{name:m.name,damage:sum?43:m.damage,launch:true,lift:sum?270:210,knockback:sum?1.56:1.16},f.face,f.y-78);
  spray(b.x,b.y-73,26,sum?[orange,gold,paper]:[blue,paper]);return
 }
 const rule={rally:[102,70,17],slide:[94,40,12]}[m.name];
 if(!rule||m.hit||dx< -12||dx>rule[0]||dy< -rule[1]||dy>70||m.name!=='rally'&&(a<.23||a>.75))return;
 m.hit=true;impact(f,b,{name:m.name,damage:rule[2],launch:true,lift:175,style:'normal'},f.face,b.y-54)
}
function bottleHud(f,x){
 const c=f.glass?blue:gold;
 rect(ctx,x,51,170,16,ink);label(f.glass?'ROTA '+Math.ceil(f.glass)+' S':'RON '+f.wear+'%',x+7,56,1,c,'left');
 for(let i=0;i<4;i++)rect(ctx,x+83+i*20,55,17,8,i*25<f.wear?c:'#444766')
}
// El aviso mide distancia a la linea de KO. Nunca elimina por tiempo.
function outside(f){
 const ceiling=stage===1?-220:-295;
 const lateral=(Math.abs(f.x-320)-600)/270;
 const vertical=(ceiling+110-f.y)/110;
 const launched=f.stun>0&&f.vy<0;
 const topKO=vertical>=1&&launched&&f.vy<=-320;
 f.sky=topKO||(lateral<1&&vertical>0&&(launched||f.sky)&&vertical>lateral);
 f.exit=f.sky?'up':lateral>0?(f.x<320?'left':'right'):null;
 if(f.exit&&!f.out)sound('whizz');
 f.out=f.exit?Math.min(1,f.sky?vertical:lateral):0;
 if(stage!==1&&f.y>760){f.exit='down';return true}
 return topKO||lateral>=1
}
function offscreen(f){
 if(typeof jdHidden==='function'&&jdHidden(f))return;
 const px=320+(f.x-camX)*zoom,py=camY+(f.y-366)*zoom;
 if(px>=0&&px<=640&&py>=0&&py<=336)return;
 const progress=f.out,k=1-.23*progress,r=28*k+4;
 if(px<0||px>640){
  const x=px<0?42:598,y=Math.max(100,Math.min(220,py));
  const left=Math.max(0,870-Math.abs(f.x-320));
  rect(ctx,x-39,y-44,78,91,tint(f.i));rect(ctx,x-37,y-42,74,87,ink);
  ctx.save();ctx.beginPath();ctx.rect(x-37,y-42,74,65);ctx.clip();
  fighter(f.p,x,y+18,57,f.face,f.pose,f.phase,elapsed,false,false,f);ctx.restore();
  label((px<0?'← ':'→ ')+Math.ceil(left)+' KO',x,y+25,1,left<75?orange:paper);
  rect(ctx,x-33,y+37,66*Math.min(1,left/270),4,left<75?orange:gold);return
 }
 const x=Math.min(604,Math.max(36,px)),y=Math.max(88,Math.min(262,py));
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#10132adf';ctx.strokeStyle=f.out?'#ff633b':tint(f.i);ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
 if(f.out){
  ctx.strokeStyle=paper;ctx.lineWidth=3;ctx.beginPath();
  ctx.arc(0,0,r+3,-Math.PI/2,Math.PI*(1.5-2*progress));ctx.stroke()
 }
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
 ctx.globalAlpha=Math.min(1,k*2);ctx.scale(k,k);
 fighter(f.p,0,26,53,f.face,'hurt',0,elapsed,false,false,f);ctx.restore()
}



const leoSumSheet=new Image(),sumLogo=new Image();
leoSumSheet.src='personajes/leandrosum.png';sumLogo.src='personajes/sum.png';
function sumBubble(x,y,r,logo=false){
 ctx.save();ctx.translate(x,y);
 ctx.shadowColor='#ff6721';ctx.shadowBlur=10;
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle='#ff591790';ctx.fill();
 ctx.strokeStyle='#ffdb82';ctx.lineWidth=1.6;ctx.stroke();
 if(logo&&sumLogo.naturalWidth){
  ctx.save();ctx.clip();ctx.drawImage(sumLogo,-r,-r,r*2,r*2);ctx.restore()
 }
 ctx.strokeStyle='#ffffffdb';ctx.lineWidth=Math.max(1,r*.057);
 ctx.beginPath();ctx.arc(0,0,r*.86,3.55,4.35);ctx.stroke();ctx.restore()
}
function leoSpecialSprite(x,y,H,dir,pose,a,flash){
 const sum=pose==='sumPunch',parry=pose==='counter';
 const n=sum?(a<.32?4:a<.71?5:a<.86?6:7):parry?(a<.09||a>.73?0:1):(a<.26?2:a<.76?3:0);
 const [left,right,hip]=[[0,152,74],[160,308,224],[320,450,381],[452,640,520],
 [0,153,79],[158,278,215],[280,486,373],[500,640,554]][n];
 const top=n<4?0:160,bottom=n<4?154:310,k=H/137;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.imageSmoothingEnabled=true;
 if(sum&&a<.71){
  const u=Math.min(1,a/.7);
  if(u<.94)sumBubble(-dir*102,-115,57*Math.min(1,.48+u*5,Math.sqrt(1-u)*1.6),true);
  for(let i=0;i<24;i++){
   const p=(u-i*.031)/.278;if(p<0||p>=1)continue;
   sumBubble(dir*(-102+104*p),-115+39*p+Math.sin(p*Math.PI)*Math.sin(i*4)*47,(4+i%6)*(1-p*.45))
  }
 }
 ctx.scale(dir,1);
 if(sum&&a>=.71&&a<.86){
  const p=(a-.71)/.15;
  ctx.globalAlpha=1-p;
  for(let i=-4;i<=4;i++)line(ctx,20,-82+i*4,145+30*p-6*Math.abs(i),-82+i*10,i%2?orange:gold,6);
  ctx.globalAlpha=1
 }
 ctx.shadowColor=sum?'#ff6022':blue;ctx.shadowBlur=sum?Math.min(24,a*30):12;
 if(leoSumSheet.naturalWidth){
  const s=leoSumSheet.naturalWidth/640;
  drawWithFlash(flash,()=>ctx.drawImage(skinSheet(leoSumSheet,5),left*s,top*s,(right-left)*s,(bottom-top)*s,left-hip,top-bottom,right-left,bottom-top))
 }
 if(sum&&a>.32&&a<.86)sumBubble(a<.71?-31:92,-83,6+17*a);
 if(parry&&a>=.09&&a<=.62){
  ctx.strokeStyle=blue;ctx.lineWidth=4;ctx.beginPath();ctx.arc(2,-74,61,-1.2,1.2);ctx.stroke()
 }
 ctx.restore()
}
function leoCounter(f,b,m){
 const guard=b.move;
 if(b.p.id!==5||guard?.name!=='counter'||b.phase<.08||b.phase>.66||m.name==='throw')return false;
 b.face=Math.sign(f.x-b.x)||b.face;
 b.move={name:'riposte',skill:3,time:0,duration:.41,damage:Math.min(34,15+Math.round(m.damage*.7)),stage:0};
 b.phase=0;b.pose='riposte';b.inv=.27;b.vx=b.face*185;
 stopPair(f,b,4);notice(b,'CONTRA!',.55);sound('padel');spray(b.x+b.face*50,b.y-80,22,[paper,blue]);return true
}
