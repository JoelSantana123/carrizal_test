'use strict';
const roberto={id:7,name:'Roberto',alias:'El Tanque',speed:138,jump:403,hp:133,power:1.24,reach:7,scale2:137,scale3:184,
 stats:[10,10,3,9,4,7,6],bio:['100 kg. Golpes fuertes dan protogemas.','Abajo potencia el siguiente puño.','Repite lateral para soltar el plato.'],
 moves:[['serveTray','Plato',.52,3.8,'clink'],['crystalJump','Impulso',.56,1,'heal'],['vapor','Vaper',.64,7.5,'whizz'],['wish','Deseo',.45,1,'heal'],['meteor','Impacto',1.18,0,'super'],['taunt','Burla',.88,2,'ok']].map(([name,title,duration,cool,sfx])=>({name,title,duration,cool,sfx}))};
const robArt=(()=>{
 const images=['personajes/roberto.png','personajes/robertogolpes.png','personajes/robertoespecial.png','personajes/robertodeseo.png','personajes/robertoculazo.png'].map(src=>{let i=new Image();i.src=src;return i});
 const gem=new Image();gem.src='personajes/protogema.png';
function mountGems(){
 // Coordenadas locales de los objetos en las hojas de 410 unidades.
 for(const [sheet,spots] of [[2,[[176,252,37],[358,368,78]]],[3,[[72,54,39],[140,17,37]]]]){
  const src=images[sheet],layer=document.createElement('canvas');
  layer.width=src.width;layer.height=src.height;
  const g=layer.getContext('2d');g.drawImage(src,0,0);
  g.scale(src.width/410,src.height/410);
  for(const [x,y,w] of spots){
   if(w>60)g.clearRect(310,331,100,79);
   g.shadowColor='#9adfff';g.shadowBlur=6;
   g.drawImage(gem,x-w*.51,y-w*.49,w,w);
  }
  images[sheet]=layer;

 }
}
Promise.all([...images,gem].map(i=>i.decode())).then(mountGems);
function sprite(id,x,y,size){
 const sheet=id>>4,raw=images[sheet],row=(id%16)>>2,col=id%4;
 if(!raw.width)return;
 const img=sheet<4?skinSheet(raw,7):raw;
 if(sheet===4){
  const w=raw.width/4;
  ctx.drawImage(img,col*w,row*w,w,w,x-size/2,y-size,size,size);return
 }
 const ys=[[0,106,206,305,410],[0,105,204,306,410],[0,108,214,330,410],[0,120,225,339,410]][sheet];
 let xs=[0,102,205,307,410];
 if(sheet===1&&row===2)xs=[0,105,205,306,410];
 if(sheet===2&&row===1)xs=[0,102,202,290,410];
 if(sheet===2&&row===2)xs=[0,102,205,304,410];
 if(sheet===3&&row===2)xs=[0,100,188,306,410];
 const k=size/100,s=raw.width/410,w=xs[col+1]-xs[col],h=ys[row+1]-ys[row];
 ctx.drawImage(img,xs[col]*s,ys[row]*s,w*s,h*s,x-w*k/2,y-h*k+([3,5,8,2,4,3,3,4,5,3,8,0,3,5,7,0][sheet*4+row])*k,w*k,h*k)
}

return {sprite,images,gem}
})();
function robSprite(x,y,scale,dir,pose,a,t,flash,f){
 const h=scale===2?137:scale===3?184:scale===1?56:scale;
 const step=Math.min(3,Math.floor(a*4)),frame=(...ids)=>ids[Math.min(ids.length-1,Math.floor(a*ids.length))];
 const strikes={jab:16,cross:17,hook:18,rise:21,lowKick:22,dashHit:23,powerHit:f?.move?.style==='rise'?21:f?.move?.style==='low'?22:20};
 let n=({idle:f?1:0,walk:4+step,run:8+step,guard:3,duck:2,land:2,brake:2,evade:54,charge:19,
 jump:12,doubleJump:12,fall:13,hurt:14,air:f?.move?.style==='dive'?frame(12,27,27,2):25,grab:frame(28,28,29,1),taunt:0,win:30,lose:31,
 serveTray:frame(36,37,38,59,59),signal:40,vapor:frame(32,33,34,35,35),wish:frame(41,42,42,1),
 rescue:frame(42,43,43,13),meteor:frame(48,49,50,51,51),ledge:52})[pose]??1;
 if(pose in strikes)n=a<.19?19:a<.72?strikes[pose]:1;
 if(pose.startsWith('aerial'))n=a<.18?12:a<.74?24+Number(pose.at(-1)):13;
 if(pose==='aerial2'){
  n=a<.17?64:a<.28?68:a<.43?69:a<.69?70:a<.86?71:67;
  if(a>.24&&a<.7)for(let i=-1;i<2;i++)line(ctx,x+dir*34,y-60+i*15,x+dir*95,y-60+i*16,i?gold:paper,4)
 }
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.imageSmoothingEnabled=true;
 if(f?.armed||pose==='rescue'||pose==='meteor'){ctx.shadowBlur=15;ctx.shadowColor='#65dfff'}
 if(pose==='charge'){ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-65,83,-Math.PI/2,Math.PI*(2*a-.5));ctx.stroke()}
 if(f?.move?.powered&&a>.2&&a<.7){
 const up=n===21,low=n===22;
 ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,low?-26:up?-96:-68,chargedReach(f,f.move),low?24:90,0,up?-Math.PI:low?0:-1,up?0:low?Math.PI:1);ctx.stroke()
 }
 drawWithFlash(flash,()=>robArt.sprite(n,0,0,n>=48&&n<52?h*.91:h));
 if(pose==='meteor'&&a<.6){
  const size=54+150*a;
  ctx.drawImage(robArt.gem,(a<.2?26:-18)-size/2,-151-size/2,size,size)
 }
 ctx.restore()
}
function robMotion(f,m,a){
 if(m.stage||a<({serveTray:.56,vapor:.56,wish:.34,meteor:.6}[m.name]??2))return;
 m.stage++;
 const x=f.x+f.face*64,dir=f.face,owner=f,time=0;
 if(m.name==='serveTray'){
 shots.push({name:'tray',owner,x,y:f.y-95,time,dir});sound('whizz')
 }else if(m.name==='vapor'){
 shots.push({name:'cloud',owner,x:x+dir*56,y:f.y-79,time,dir,pulse:0});sound('hiss')
 }else if(m.name==='wish'){
 f.armed=f.gems;f.gems=0;notice(f,'PUÑO X'+f.armed,1)
 }else{
 shake=6;sound('slam');spray(f.x,f.y-14,32,[blue,paper,'#ffbcea']);
 for(const d of [-1,1])shots.push({name:'wave',owner,x:f.x,y:f.y-85,time,dir:d})
 }
}
function dropTray(f){
 const s=shots.find(s=>s.owner===f&&s.name==='tray');
 if(!s)return false;
 s.name='dish';s.vy=220;s.time=0;
 for(const vy of [-285,-115])shots.push({name:'glass',owner:f,x:s.x,y:s.y-20,dir:s.dir,vy,speed:vy===-285?355:440,time:0});
 sound('clink');if(!f.move||f.move.name==='serveTray')f.move={name:'signal',duration:.21,time:0,hit:true};
 return true
}
function robShot(s,b,dt){
 const f=s.owner,kind=s.name,dx=b.x-s.x;
 if(kind==='cloud'){
 if(s.time>=5)return false;
 if(s.time>=s.pulse&&Math.abs(dx)<103&&b.y>=s.y-60&&b.y-hurtHeight(b)<=s.y+60&&!b.inv&&!b.guard){
 s.pulse=s.time+.5;b.damage+=b.blessing?2:3;f.energy=Math.min(100,f.energy+3);spray(b.x,s.y,4,[paper,blue]);sound('tick')
 }
 return true
 }
 const old=s.y,wave=kind==='wave',tray=kind==='tray',dish=kind==='dish';
 if(!dish)s.x+=s.dir*(wave?570:tray?308:s.speed)*dt;
 if(!wave&&!tray){s.vy+=890*dt;s.y+=s.vy*dt}
 if(wave&&s.time>.61||tray&&s.time>1.45)return false;
 const radius=wave?100:tray||dish?40:23,halfHeight=wave?85:radius*.5;
 if(!b.inv&&(!wave||(Math.sign(b.x-f.x)||f.face)===s.dir)&&Math.abs(b.x-s.x)<radius&&s.y>=b.y-hurtHeight(b)-halfHeight&&s.y<=b.y+halfHeight){
 impact(f,b,{name:wave?'ult':kind,damage:wave?32:tray?14:dish?19:8,launch:true,lift:wave?340:215,knockback:wave?1.24:dish?1.18:1,spike:dish},s.dir,s.y);
 spray(s.x,s.y,14,[paper,blue]);sound(wave?'slam':'plato');return false
 }
 if(!wave&&!tray&&decks.some(([l,r,y])=>s.x>=l&&s.x<=r&&old<y&&s.y>=y)){
 spray(s.x,s.y,9,[paper,blue]);sound('plato');return false
 }
 return s.y<780&&s.time<3
}
function drawRobShot(s){
 ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir,1);ctx.imageSmoothingEnabled=true;
 if(s.name==='cloud'){
 ctx.globalAlpha=.72*Math.min(1,(5-s.time)*3);
 robArt.sprite(s.time<.14?72:s.time<.26?73:s.time>4.65?75:78,0,119+6*Math.sin(s.time*5),243)
 }else if(s.name==='wave'){
 ctx.shadowColor=blue;ctx.shadowBlur=15;
 for(let i=2;i>=0;i--){
  const size=[190,135,90][i];
  ctx.globalAlpha=1-i*.22;
  ctx.drawImage(robArt.gem,-i*76-size/2,-size/2,size,size)
 }
 }else{
 if(s.name==='glass')ctx.rotate(s.time*12);
 robArt.sprite(s.name==='tray'?44:s.name==='dish'?45:46,0,s.name==='tray'?37:s.name==='dish'?50:23,s.name==='glass'?51:102)
 }
 ctx.restore()
}
