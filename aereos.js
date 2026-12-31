const aerialSheet=new Image();aerialSheet.src='personajes/aire.png';
const nalaAerialSheet=new Image();nalaAerialSheet.src='personajes/nalaaire.png';
const carmenAerialSheet=new Image();carmenAerialSheet.src='personajes/carmenaire.png';
const marucaAerialSheet=new Image();marucaAerialSheet.src='personajes/marucaaire.png';
const airRows=['Dedos','Barrido','Codazo','Hormigón'];
const nalaAirRows=['Orejas','Mordisco','Patas','Regalito'];
const carmenAirRows=['Almohada','Muletazo','Botiquín','Siesta'];
const marucaAirRows=['Paño','Tablet','Zapatilla','Picado'];
const cells=[
 [142,32,195,280,230],[534,0,172,320,617],[916,40,208,274,1010],
 [70,314,279,290,196],[427,345,376,263,563],[892,345,307,264,989],
 [104,614,211,291,211],[475,610,260,282,620],[891,610,248,303,1012],
 [119,946,215,308,210],[506,892,200,362,611],[890,944,260,301,977]
];
const nalaCells=[
 [89,39,235,239,188],[505,20,218,287,591],[914,45,245,244,1021],
 [76,361,261,229,180],[459,372,331,209,608],[910,363,260,226,1024],
 [87,657,230,250,206],[449,682,351,227,692],[911,678,266,214,1031],
 [79,1006,250,192,169],[487,1011,276,219,587],[912,983,248,240,1023]
];
const carmenCells=[
 [129,44,187,237,206],[518,9,205,301,617],[950,14,182,295,1027],
 [79,349,240,239,199],[474,355,343,261,567],[921,342,208,273,1014],
 [83,655,205,255,222],[447,656,292,274,636],[898,654,234,273,1003],
 [132,954,158,287,206],[525,1014,205,229,635],[903,964,234,273,1009]
];
const marucaCells=[
 [137,36,152,258,212],[485,28,212,281,621],[928,25,228,277,1015],
 [109,347,166,253,204],[494,355,296,248,576],[932,356,222,251,1018],
 [108,655,185,263,218],[459,659,288,254,645],[945,661,216,254,1032],
 [132,950,156,298,209],[524,1000,207,238,630],[945,977,203,254,1022]
];
const joelSheet=new Image();joelSheet.src='personajes/joelaire.png';
const joelCells=[
 [181,86,181,232,256],[520,2,193,327,612],[894,55,197,261,980],
 [131,359,237,222,238],[438,357,350,240,585],[860,346,247,247,959],
 [150,607,219,277,242],[421,605,337,258,630],[875,603,202,265,956],
 [163,908,206,230,260],[501,889,218,335,606],[860,938,237,226,977]
];
function airRowNames(p){return [['Gancho','Puño','Talón','Pisotón'],airRows,nalaAirRows,carmenAirRows,marucaAirRows,['Barrido','Botellazo','Talón','Pisotón'],['Chola','Cholazo','Chola voladora','Pisoton'],['Gancho','Patada','Culazo','Sentada'],['Patada','Voladora','Talón','Nachos'],['Orejazo','Puño','Doble patada','Meteoro'],['Doble alta','Doble frente','Doble atrás','Doble baja'],['Despegue','Picotazo','Aletazo','Picado'],['Pértiga','Patada','Talón','Picado'],['Orejas','Patada','Talón','Taconazo'],['Diamante ↑','Patada larga','Talón largo','Rebote diamante'],['Elevación','Puño en vuelo','Arabesque','Puntas']][p.id]}
function hasCustomAir(p){return p.id>=0&&p.id<=15}
function drawAerial(p,row,x,y,dir,phase,flash,f){
 if(p.id===0){
  const img=skinSheet(joelSheet,0,'air');
  if(!img.naturalWidth)return;
  const [u,v,w,h,pivot]=joelCells[3*row+(phase<.23?0:phase<=.68?1:2)];
  ctx.save();ctx.translate(x,y);ctx.scale(dir*.49,.49);ctx.imageSmoothingEnabled=true;
  drawWithFlash(flash,()=>ctx.drawImage(img,u,v,w,h,u-pivot,-h-Math.max(0,275-h)*.48,w,h));
  ctx.restore();return
 }
 if(p.id===3&&row===1&&f&&!f.crutch){
  return fighter(p,x,y,2,dir,'air',phase,elapsed,flash,false,f);
 }
 const isNala=p.id===2,isCarmen=p.id===3,isMaruca=p.id===4;
 const rawSheet=isMaruca?marucaAerialSheet:isCarmen?carmenAerialSheet:isNala?nalaAerialSheet:aerialSheet;
 const list=isMaruca?marucaCells:isCarmen?carmenCells:isNala?nalaCells:cells;
 if(!rawSheet.naturalWidth)return;
 const sheet=skinSheet(rawSheet,p.id);
 const frame=isMaruca?(row===0?(phase<.14?0:phase<.84?(Math.floor(phase*16)%2?1:2):2):phase<.16?0:phase<.64?1:2):isNala?(phase<.14?0:phase<(row===3?.50:.72)?1:2):isCarmen?(phase<.16?0:phase<.64?1:2):(phase<.23?0:phase<(row===3?.56:.62)?1:2);
 const [sx,sy,w,h,pivot]=list[row*3+frame];
 const s=isNala?.42:.48;
 let ox=0,oy=0,rot=0,sxScale=1,syScale=1;
 if(isNala&&frame===1){
  const u=Math.sin(Math.PI*Math.max(0,Math.min(1,(phase-.14)/(row===3?.36:.58))));
  if(row===0){oy=-13*u;rot=-.14*u;syScale=1+.12*u}
  else if(row===1){ox=13*u;sxScale=1+.14*u;syScale=1-.06*u}
  else if(row===2){ox=-11*u;rot=.15*u;sxScale=1+.12*u}
  else{oy=-6*u;syScale=1-.08*u}
 }
 ctx.save();ctx.translate(x+ox*dir,y+oy);ctx.scale(dir*s*sxScale,s*syScale);if(rot)ctx.rotate(rot);ctx.imageSmoothingEnabled=true;
 drawWithFlash(flash,()=>ctx.drawImage(sheet,sx,sy,w,h,sx-pivot,-h,w,h));ctx.restore()
}
function airType(f,a){
 return a.zone==='up'?0:a.zone==='down'?3:a.dir===f.face?1:2
}
function startAir(f,a){
 if(f.p.id===15)return duoAir(f,a);
 if(f.p.id===14)return jdAir(f,airType(f,a),a.dir);
 if(f.p.id===13)return moyaAir(f,airType(f,a),a.dir);
 if(f.p.id===12)return belenAir(f,airType(f,a),a.dir);
 if(f.p.id===11)return flockAir(f,a.zone==='near'?4:airType(f,a));
 const row=f.p.id===10&&a.zone==='near'?1:airType(f,a);
 if(f.p.id===10){
  f.move={name:'doubleKick',time:0,duration:.46,row,linked:[]};
  f.chain=0;sound('whizz');return
 }
 if(f.p.id===9){
  if(f.plushReady)return plushThrowBear(f,a.dir||f.face);
  if(row===3&&(f.meteorCd||f.dives>=2)){
   notice(f,f.dives>=2?'ATERRIZA PRIMERO':'ESPERA AL REBOTE',.32);return
  }
  f.move={name:'aerial'+row,row,time:0,duration:[.34,.32,.38,1.55][row],damage:[12,11,15,f.dives?9:15][row],launch:true,lift:[345,160,185,235][row],knockback:[.84,.76,1.06,1][row],spike:row===3,style:row===0?'rise':'normal'};
  if(row===3){f.dives++;f.vy=-45;f.vx*=.25;if(f.dives===2)f.move.knockback=.8}
  f.chain=0;sound('roce');return
 }
 if(f.p.id===8){
  f.move={name:'aerial'+row,row,time:0,duration:[.34,.32,.36,.44][row],damage:[11,10,14,0][row],launch:true,lift:[340,160,200,170][row],knockback:[.84,.76,1.04,1][row],style:row===0?'rise':'normal'};
  f.chain=0;sound('whizz');return
 }
 if(f.p.id===7){
  f.move={name:'aerial'+row,row,time:0,duration:[.40,.37,.43,.48][row],damage:[12,12,15,17][row],launch:true,lift:[345,165,205,175][row],knockback:[.88,.84,1.08,1][row],spike:row===3,style:row===0?'rise':'normal'};
  f.chain=0;sound('swing');return
 }
 if(f.p.id===6){
  f.move={name:'aerial'+row,row,time:0,duration:[.37,.34,.40,.43][row],damage:[13,12,15,16][row],launch:true,lift:[350,165,205,195][row],knockback:[.86,.82,1.06,1][row],spike:row===3,style:row===0?'rise':'normal'};
  f.chain=0;sound('whizz');return
 }
 if(f.p.id===0){
  f.move={name:'aerial'+row,row,time:0,duration:[.32,.28,.37,.4][row],
   damage:[10,9,15,13][row],launch:true,spike:row===3,lift:[330,145,205,170][row],
   knockback:[.78,.68,1.08,1][row],
   style:row===0?'rise':row===3?'dive':'normal'};
  if(row===1)f.vx+=f.face*130;
  if(row===3&&(remote(f)?remoteOf(f).down:!cpuSlot(f.i)&&keys.has('KeyS')))f.vy=Math.max(f.vy,295);
  f.chain=0;sound(row===2?'whizz':'swing');return
 }
 if(f.p.id===5){
  f.move={name:'aerial'+row,row,time:0,duration:[.38,.33,.36,.42][row],damage:[13,11,16,14][row],
   launch:true,spike:row===3,lift:[375,165,205,180][row],knockback:[.84,.74,1.06,1][row],style:row===0?'rise':row===3?'dive':'normal'};
  f.chain=0;sound('whizz');return
 }
 if(f.p.id===2){
  f.move={name:'aerial'+row,row,time:0,duration:[.27,.28,.34,.40][row],damage:[9,9,15,9][row],launch:true,lift:[315,145,220,185][row],knockback:[.72,.65,1.06,1][row],style:row===0?'rise':row===3?'dive':'normal'};
  f.chain=0;sound(row===2?'whizz':'swing');return
 }
 if(f.p.id===3){
  if(row===0){
   f.glideReady=true;
   for(let i=0;i<6;i++)sparks.push({x:f.x+(Math.random()-.5)*40,y:f.y-95,vx:(Math.random()-.5)*120,vy:-80-Math.random()*70,life:.28,col:paper});
  }
  const hasC=f.crutch;
  f.move={name:'aerial'+row,row,time:0,duration:[.36,hasC?.39:.28,.36,.42][row],damage:[11,hasC?13:4,13,14][row],launch:row!==1||hasC,spike:row===3,lift:[330,hasC?165:0,205,190][row],knockback:[.76,hasC?.82:.55,1.04,1][row],style:row===0?'rise':row===3?'dive':'normal'};
  f.chain=0;sound(row===0||row===3?'roce':'swing');return
 }
 if(f.p.id===4){
  f.move={name:'aerial'+row,row,time:0,duration:[.56,.36,.36,.42][row],damage:[12,12,14,14][row],launch:true,spike:row===3,lift:[325,165,205,185][row],knockback:[.88,.85,1.06,1][row],style:row===0?'rise':row===3?'dive':'normal'};
  f.chain=0;sound(row===0?'roce':'swing');return
 }
 f.move={name:'aerial'+row,row,time:0,duration:[.36,.36,.4,.5][row],damage:[12,10,15,9][row],launch:true,lift:[350,155,210,215][row],knockback:[.84,.76,1.06,1][row],style:row===0||row===3?'rise':'normal'};
 f.chain=0;sound('swing')
}
function airContact(f,b,m){
 if(f.p.id===14)return jdAirHit(f,b,m);
 if(f.p.id===13)return moyaAirHit(f,b,m);
 if(f.p.id===12)return belenAirHit(f,b,m);
 if(f.p.id===11)return flockContact(f,b,m);
 if(f.p.id===10)return albaAirHit(f,b,m);
 if(f.p.id===9)return plushAir(f,b,m);
 if(f.p.id===8)return herbAir(f,b,m);
 const x=(b.x-f.x)*f.face,y=b.y-f.y;
 if(f.p.id===6||f.p.id===7){
  if(f.p.id===7&&m.row===2&&!m.bump&&f.phase>=.18){
   m.bump=true;f.vx=-f.face*310;sound('swing')
  }
  if(f.p.id===6&&m.row===2&&f.phase>=.45){
   if(!m.thrown){
    m.thrown=true;
    shots.push({name:'flyingClog',owner:f,dir:-f.face,x:f.x-82*f.face,y:f.y-80,vy:-45,time:0,spent:!!m.hit,woodHit:!!m.woodHit});
    sound('whizz')
   }
   return
  }
  if(m.hit||f.phase<.23||f.phase>.68)return;
  const [dx,dy]=f.p.id===7&&m.row===2?[-61,-62]:[[12,-125],[64,-83],[-76,-80],[15,-12]][m.row],dir=m.row===2?-f.face:f.face;
  hitWashers(f,f.x+dx*f.face,f.y+dy,43,33,dir);
  if(Math.abs(x-dx)>64||y<dy-33||y-hurtHeight(b)>dy+33)return;
  m.hit=true;impact(f,b,m,dir,f.y+dy);return
 }
 if(f.p.id===0){
  if(m.hit||f.phase<.23||f.phase>.68)return;
  const [cx,cy,w,h]=[[25,-139,38,34],[76,-97,33,26],[-77,-60,35,23],[5,-14,32,28]][m.row];
  const dir=m.row===2?-f.face:f.face;
  hitWashers(f,f.x+cx*f.face,f.y+cy,w,h,dir);
  if(Math.abs(x-cx)>w+19||y<cy-h||y-hurtHeight(b)>cy+h)return;
  m.hit=true;impact(f,b,m,dir,f.y+cy);return
 }
 if(f.p.id===5){
  if(m.hit||f.phase<.23||f.phase>.68)return;
  const back=m.row===2,dir=back?-f.face:f.face;
  // The racket starts in front and finishes behind the crown.
  const sweep=92-168*(f.phase-.23)/.45;
  const [cx,cy,w,h]=[[sweep,-133-36*Math.sin(Math.PI*(f.phase-.23)/.45),40,32],
   [70,-80,40,31],[-68,-55,37,29],[0,-4,40,25]][m.row];
  hitWashers(f,f.x+cx*f.face,f.y+cy,w,h,dir);
  if(Math.abs(x-cx)>w+22||y<cy-h||y-hurtHeight(b)>cy+h)return;
  m.hit=true;impact(f,b,m,dir,f.y+cy);
  if(!m.row){spray(f.x+cx*f.face,f.y+cy,10,[paper,blue])}
  return
 }
 if(f.phase>=.23&&f.phase<=.68){
  hitWashers(f,f.x+(m.row===2?-f.face:f.face)*48,f.y-40,56,56,m.row===2?-f.face:f.face);
 }
 if(f.p.id===4){
  if(m.row===0)return marucaClothStrike(f,b,m);
  if(m.hit||f.phase<.23||f.phase>.68)return;
  const hit=[
   false,
   x>=0&&x<106&&y>=-92&&y<=54,
   x<=10&&x>-96&&y>=-92&&y<54,
   Math.abs(x)<62&&y>=-26&&y<=124
  ][m.row];
  if(!hit)return;
  m.hit=true;impact(f,b,m,m.row===2?-f.face:f.face,b.y-58);
  return
 }
 if(f.p.id===3){
  if(m.hit||f.phase<.23||f.phase>.68)return;
  const reach=f.crutch?146:58;
  const hit=[
   Math.abs(x)<62&&y>=-172&&y<=-12,
   x>=0&&x<reach&&y>=-96&&y<=54,
   x<=8&&x>-96&&y>=-98&&y<54,
   Math.abs(x)<62&&y>=-30&&y<=132
  ][m.row];
  if(!hit)return;
  m.hit=true;impact(f,b,m,m.row===2?-f.face:f.face,b.y-58);
  return
 }
 if(f.p.id===2){
  if(m.row===3&&!m.released&&f.phase>=.34){
   m.released=true;
   spawnPoop(f,f.x-f.face*14,f.y-12,f.face,0,360,true);
   sound('poop')
  }
  if(m.hit||f.phase<.14||f.phase>(m.row===3?.36:.70))return;
  const hit=[
   Math.abs(x)<52&&y>=-132&&y<=-12,
   x>=-8&&x<98&&y>=-78&&y<=44,
   x<=10&&x>-114&&y>=-82&&y<48,
   Math.abs(x)<48&&y>=-30&&y<=95
  ][m.row];
  if(!hit)return;
  m.hit=true;impact(f,b,m,m.row===2?-f.face:f.face,b.y-46);
  return
 }
 if(m.row===3&&!m.released&&f.phase>=.44){
 m.released=true;dropPlate(f)
 }
 if(m.hit||f.phase<.23||f.phase>(m.row===3?.42:.68))return;
 const hit=[
 Math.abs(x)<40&&y>=-168&&y<=-23,
 x>=0&&x<139&&y>=-94&&y<=(f.phase>.49?96:43),
 x<=0&&x> -83&&y>=-98&&y<53,
 Math.abs(x)<57&&y>=-175&&y<=-20
 ][m.row];
 if(!hit)return;
 m.hit=true;impact(f,b,m,m.row===2?-f.face:f.face,b.y-58);
 
}
let plates=[];
function dropPlate(f){
 for(const p of plates)if(p.owner===f.i&&p.deck){
 for(const u of players)if(u.ground===p.deck){u.ground=null;u.jumps=1}
 }
 plates=plates.filter(p=>p.owner!==f.i);
 plates.push({owner:f.i,x:f.x+f.face*37,y:f.y-67,vy:415});
 sound('whizz')
}
function advancePlates(dt){
 for(const p of plates){
 if(p.deck)continue;
 const old=p.y;p.vy+=1070*dt;p.y+=p.vy*dt;
 const f=players[p.owner],b=nearestEnemy(f,p);if(!b)continue;
 if(!p.hit&&Math.abs(b.x-p.x)<(b.p.id===2?50:60)&&b.y>=old-12&&b.y-hurtHeight(b)<=p.y+16){
 p.hit=true;impact(f,b,{name:'concrete',damage:18,launch:true,spike:true},Math.sign(b.x-p.x)||f.face,p.y)
 }
 for(const [l,r,y] of decks){
 if(p.x<l||p.x>r||old+16>y||p.y+16<y)continue;
 p.y=y-16;p.deck=[p.x-39,p.x+39,y-32];shake=4;sound('slam');break
 }
 }
 plates=plates.filter(p=>p.y<515)
}
function drawPlates(){
 for(const p of plates){
 ctx.save();ctx.translate(p.x,p.y);
 for(let i=8;i>=-5;i--){
 ctx.beginPath();ctx.ellipse(0,i,40,12,0,0,Math.PI*2);ctx.ellipse(0,i,11,4,0,0,Math.PI*2);
 ctx.fillStyle=i===-5?'#cbc6bc':i===-4?'#eee5d3':'#716965';ctx.fill('evenodd');
 if(i===-5||i===8){ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke()}
 }
 for(let i=0;i<18;i++)rect(ctx,(i*17)%65-32,(i*13)%8-9,2,1,'#968c80');
 label('30 KG',0,10,1,paper);ctx.restore()
 }
}
