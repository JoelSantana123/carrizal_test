'use strict';
const menuRed='#ff4b3e',menuGold='#ffd338',menuBlue='#4edbfb';
const menuColors=['#ed5343','#6c59cb','#118876','#c35685','#427ad4','#dd661a','#9d51b8','#24817c','#ca3954','#398ad9','#614bb9','#167d99','#2b6e8c','#d93f94','#266894'];
function menuShape(color,...points){
 ctx.beginPath();
 for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 ctx.closePath();ctx.fillStyle=color;ctx.fill()
}
function menuText(str,x,y,size,color=paper,align='left',max=620){
 ctx.save();ctx.translate(x,y);ctx.transform(1,0,-.12,1,0,0);
 ctx.font='900 '+size+'px "Arial Black", Arial, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';
 ctx.fillStyle=color;ctx.fillText(String(str).toUpperCase(),0,1,max);ctx.restore()
}
function menuPanel(x,y,w,h,top,bottom){
 const g=ctx.createLinearGradient(x,y,x+w*.35,y+h);
 g.addColorStop(0,top);g.addColorStop(1,bottom);ctx.fillStyle=g;ctx.fillRect(x,y,w,h)
}
function menuClip(x,y,w,h){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
}
function menuAction(x,y,w,h,action){targets.push({x,y,w,h,n:-2,action})}
function menuSound(x,y){
 const on=enabled&&musicLevel;
 rect(ctx,x,y,85,20,'#090f27ec');
 for(let i=0;i<4;i++)rect(ctx,x+6+i*4,y+14-i*2,3,i*2+2,on&&i<musicLevel?menuGold:'#68718b');
 label(enabled?'MÚSICA '+(musicLevel?musicLevel*25+'%':'OFF'):'SIN AUDIO',x+53,y+7,1,paper);
 menuAction(x,y,85,20,()=>{if(!enabled){enabled=true;try{localStorage.fcSound='on'}catch{}unlockMenuAudio()}else musicVolume()})
}
function titleMenu(t){
 menuPanel(0,0,640,360,'#213365','#090e27');
 const cycle=Math.floor(age/8)%5;
 const trio=[[0,10,9],[7,2,8],[1,11,4],[5,3,6],moyaUnlocked?[12,13,14]:[12,14,0]][cycle];
 for(let i=0;i<3;i++){
  const id=trio[i],x=311+i*112;
  ctx.save();
  menuShape(ink,x+39,0,x+148,0,x+73,340,x-36,340);ctx.clip();
  menuPanel(x-40,0,206,340,[menuRed,menuGold,menuBlue][i],['#871334','#df5515','#33328c'][i]);
  for(let j=0;j<20;j++){
   const y=((j*29+t*16)%450)-60;
   menuShape('#ffffff26',x-60,y+72,x+180,y-46,x+180,y-41,x-60,y+73)
  }
  const [cx,cy,height]=[
   [423,425,373],[407,425,373],[386,323,295],[485,425,373],
   [628,409,341],[405,425,373],[633,413,346],[394,425,373],
   [590,423,330],[614,365,293],[480,393,378],[462,295,352],[408,425,368],[410,425,368],[412,425,382]
  ][id];
  fighter(roster[id],cx,cy,height,i===1?1:-1,'idle',0,t+i);
  menuPanel(x-40,212,210,129,'#0c112500','#090e27');
  ctx.restore()
 }
 menuShape(ink,0,0,349,0,272,360,0,360);
 menuShape('#1b2952',0,0,339,0,265,336,0,336);
 menuShape('#131d3e',0,0,280,0,0,320);
 menuShape(menuGold,343,0,348,0,273,336,268,336);
 ctx.drawImage(logo,-1,2,335,117);
 const items=['Combate','Entrenamiento','Galería','Ajustes','Online (2-4P)','Salir'];
 items.forEach((v,i)=>{
  const y=125+i*34,sel=cursor===i,x=39-i*4,w=sel?263:236;
  menuShape(sel?menuGold:'#2a3861',x,y,x+w,y,x+w-8,y+30,x-8,y+30);
  if(sel)menuShape(menuRed,x-10,y,x-5,y,x-13,y+30,x-18,y+30);
  menuText(v,x+10,y+15,sel?21:16,sel?ink:paper);
  if(sel)menuText('›',x+w-24+Math.sin(t*5)*2,y+13,26,ink);
  targets.push({x:x-9,y,w:w+9,h:33,n:i})
 });
 menuText(['¡A luchar!','Practica','El elenco','Opciones','En línea','Hasta pronto'][cursor],462,282,38,paper,'center',300);
 label(['DUELOS / EQUIPOS / TODOS CONTRA TODOS','PRUEBA TUS COMBOS','CONOCE A LOS LUCHADORES','AUDIO Y CONTROLES','2 A 4 JUGADORES (+ CPU) EN UNA SALA','CERRAR EL JUEGO'][cursor],462,310,1,menuGold);
 rect(ctx,0,336,640,24,'#080d21');label(tactile?'TOCA UNA OPCIÓN':'↑ ↓  ELEGIR     ENTER  ACEPTAR',15,345,1,paper,'left');
 const nPads=typeof connectedPads==='function'?connectedPads().length:0;
 label(nPads?nPads+(nPads===1?' MANDO':' MANDOS'):'GRAN CANARIA',623,345,1,nPads?menuGold:menuBlue,'right');menuSound(544,9)
}
const formatNames=['1 vs 1','1v1v1','FFA 4','2 vs 2','2 vs 1','1 vs 3'];
let locked=[];
function openMatch(keep=false){
 mode='party';picking=0;
 choices=groups().map((_,i)=>keep?choices[i]??i:i);
 choiceSkins=choices.map((_,i)=>keep?choiceSkins[i]||0:0);
 locked=choices.map(()=>keep);change('select',visiblePosOf(choices[0]))
}
function matchRule(i,step=1){
 if(i===3)stage=(stage+step+stageNames.length)%stageNames.length;
 else if(party()){
  if(i===0){
   rules.format=(rules.format+step+formats.length)%formats.length;
   choices=groups().map((_,j)=>choices[j]??j);
   choiceSkins=choices.map((_,j)=>choiceSkins[j]||0);
   locked=choices.map((_,j)=>!!locked[j]);picking=Math.min(picking,choices.length-1);
   if(rules.humans>choices.length)rules.humans=choices.length;
  }
  if(i===1){
   const maxH=choices.length;
   const states=[...Array(maxH).keys()].map(n=>n+1).concat([0]);
   const cur=rules.watch?0:Math.max(1,Math.min(maxH,rules.humans));
   const next=states[(states.indexOf(cur)+step+states.length)%states.length];
   rules.watch=next===0;rules.humans=next===0?0:next
  }
  if(i===2)rules.lives=(rules.lives-1+step+5)%5+1;
  if(i===4)rules.cpuLevel=(rules.cpuLevel+step+cpuLevelNames.length)%cpuLevelNames.length;
 }
 sound('nav');syncPad()
}
function editSlot(i){
 picking=i;locked[i]=false;cursor=visiblePosOf(choices[i]);previewSkins[choices[i]]=choiceSkins[i];syncPad();sound('nav')
}
function pickLocal(n,fromUser=true){
 const ids=visibleIds(),nVis=ids.length;
 const random=n===nVis;
 if(random&&fromUser&&triggerRandomSecret()){
  if(locked.every(Boolean))locked[picking]=false;
  cursor=visiblePosOf(13);
  syncPad();return
 }
 if(locked.every(Boolean))locked[picking]=false;
 const pool=ids.map(id=>roster[id]).filter(p=>!choices.some((id,i)=>locked[i]&&id===p.id));
 const id=random?pool[Math.floor(Math.random()*pool.length)].id:ids[Math.min(nVis-1,Math.max(0,n))];
 choices[picking]=id;
 choiceSkins[picking]=random?autoDistinctSkin(id,Math.floor(Math.random()*skinCount(id)),picking):clampSkin(id,previewSkins[id]);
 locked[picking]=true;
 const next=locked.indexOf(false);
 if(next!==-1){picking=next;cursor=visiblePosOf(choices[next])}
 else cursor=visiblePosOf(id);
 syncPad()
}
function quickFight(){
 if(!locked.some(Boolean)&&!(party()&&rules.watch))pickLocal(cursor,false);
 while(!locked.every(Boolean))pickLocal(selectableCount(),false);
 sound('ok');startFight()
}
function localSelect(){return page==='select'&&!online()}
function selectorKey(k){
 if(!localSelect())return false;
 const idx=['KeyM','KeyP','KeyV','KeyB','KeyI'].indexOf(k);
 if(idx>=0)matchRule(idx);
 else if(k==='KeyR'){sound('ok');pickLocal(selectableCount(),true)}
 else if(k==='Space'||locked.every(Boolean)&&['Enter','NumpadEnter','KeyF'].includes(k))quickFight();
 else if(k==='Tab')editSlot((picking+1)%choices.length);
 else return false;
 return true
}
function moveSelectCursor(dx,dy){
 const n=selectableCount(),duo=n-1,cols=Math.ceil(duo/2),mid=Math.floor((cols-1)/2);
 if(dx)cursor=(cursor+dx+n+1)%(n+1);
 else if(dy){
  if(cursor===n)cursor=dy>0?cols-1:duo-1;
  else if(cursor===duo)cursor=dy>0?mid:cols+mid;
  else if(cursor<cols)cursor=dy<0?duo:Math.min(cursor+cols,duo-1);
  else cursor=dy>0?duo:cursor-cols
 }
 sound('nav')
}

const mapThumbs=[];
function menuMap(t){
 if(!mapThumbs[stage]){
  ctx.save();ctx.setTransform(2,0,0,2,0,0);
  if(stage===2)vargasView(t);else if(stage===1)streetView(t);else if(stage===3)stadiumView(t);else if(stage===4)rooftopView(t);else pier(t);
  const c=layer(106,58);c.drawImage(screenGame,0,0,106,58);mapThumbs[stage]=c.canvas;
  ctx.restore()
 }
}
function battleSelect(t){
 if(!online())menuMap(t);
 const netPlay=online(),active=netPlay?Math.max(0,mine()):picking,ready=!netPlay&&locked.every(Boolean);
 const colors=[menuGold,menuBlue,'#ff8ed4','#9aff94'];
 const color=i=>(party()||netPlay)?tint(i):colors[i];
 const ids=visibleIds(),nVis=ids.length,who=cursor<nVis?roster[ids[cursor]]:null;
 const count=choices.length;
 menuPanel(0,0,640,360,'#213367','#090e23');
 menuShape('#101833',0,0,640,0,640,44,0,44);
 menuText(netPlay?'Online '+(net.code||''):party()?'Combate':'Práctica',13,21,20,paper,'left',netPlay?106:98);
 const rule=(x,w,key,value,id,fn=()=>matchRule(id))=>{
  rect(ctx,x,6,w,31,'#33446b');label(key,x+7,10,1,menuBlue,'left');
  menuText(value,x+7,28,12,paper,'left',id===3&&!netPlay?100:w-19);
  if(fn){label('>',x+w-9,19,1,menuGold);menuAction(x,5,w,33,fn)}
 };
 if(party()){
  rule(118,92,'M / MODO',formatNames[rules.format],0);
  rule(213,92,'P / JUG.',rules.watch?'Solo CPU':rules.humans===1?'1 Jug':rules.humans+' Jug',1);
  rule(308,62,'V / VIDAS',rules.lives,2);
  rule(373,74,'I / CPU',cpuLevelNames[rules.cpuLevel],4)
 }else if(netPlay){
  const host=!net.side;
  rule(126,112,'MODO',kothActive()?'Rey 1 vs 1':formatNames[rules.format],0,host?()=>onlineRule(0,1):null);
  rule(242,74,'VIDAS',rules.lives,1,host?()=>onlineRule(1,1):null);
  rule(320,92,'CPU',cpuLevelNames[rules.cpuLevel],2,host?()=>onlineRule(2,1):null);
  rule(416,138,'ESCENARIO',stageNames[stage],3,host?()=>onlineRule(3,1):null);
  label(kothActive()?'REY PISTA':onlineHumanCount()+'/'+count+' HUM.',624,18,1,menuGold,'right')
 }
 if(!netPlay){
  rule(450,178,'B / ESCENARIO',stageNames[stage],3);
  ctx.drawImage(mapThumbs[stage],564,7,48,29)
 }
 const cols=Math.ceil((nVis-1)/2),cw=564/cols;
 const card=i=>{
  const selected=cursor===i,c=color(active),az=i===nVis,fid=az?-1:ids[i];
  const duo=fid===15,row=az?0:duo?2:Math.floor(i/cols);
  const rowCount=row===1?nVis-1-cols:cols;
  const w=az?52:cw-3,h=az?107:52,y=49+row*55;
  const x=duo?320-w/2:12+(az?564:(i%cols+(cols-rowCount)/2)*cw);
  const border=selected?c:ink;
  rect(ctx,x-2,y-2,w+4,h+4,border);
  menuClip(x,y,w,h);
  menuPanel(x,y,w,h,az?'#505b92':menuColors[fid%menuColors.length],'#141931');
  menuShape('#ffffff21',x,y,x+w*.7,y,x+w*.22,y+h,x,y+h);
  if(az)menuText('?',x+w/2,y+44,44,paper,'center');
  else{
   const size=selected?51+Math.sin(t*4):46;
   ctx.imageSmoothingEnabled=true;
   portrait(roster[fid],x+w/2-size*.55,y+1,size*1.1,size,previewSkins[fid]);
   label(String(i+1).padStart(2,'0'),x+5,y+5,1,paper,'left',1);
   if(!netPlay||duo)choices.forEach((v,j)=>{
    if(v!==fid||!(netPlay?net.picked[j]:locked[j]))return;
    rect(ctx,x+w-17,y+2+j*13,15,12,color(j));label(j+1,x+w-10,y+5+j*13,1,ink)
   })
  }
  rect(ctx,x,y+h-13,w,13,selected?c:'#0b102ae8');
  const title=az?'Azar':duo?roster[fid].name:roster[fid].short||roster[fid].name;
  menuText(title,x+w/2,y+h-7,duo?10:11,selected?ink:paper,'center',w-6);
  ctx.restore();targets.push({x,y,w,h,n:i})
 };
 for(let i=0;i<=nVis;i++)if(i!==cursor)card(i);
 card(cursor);
 const panelW=620/count;
 for(let i=0;i<count;i++){
  const x=10+i*panelW,w=panelW-3,c=color(i),rs=netPlay?roomSlotOf(i):i;
  const isBot=netPlay&&(rs<0||!net.humans[rs]);
  const chosen=netPlay?!!net.picked[i]:locked[i];
  const focus=i===active&&(!netPlay?!ready:(!isKothSpectator()&&!chosen));
  const p=chosen?roster[choices[i]]:focus?who:null;
  const skin=chosen?choiceSkins[i]:(who?previewSkins[who.id]:0);
  rect(ctx,x,218,w,83,focus?c:ink);
  menuClip(x+2,220,w-4,79);
  menuPanel(x,219,w,82,chosen||focus?c+'77':'#273253','#141933');
  menuShape(c+'36',x,220,x+w*.48,220,x+w*.3,299,x,299);
  const title=(netPlay?(isBot?'CPU'+(i+1):(rs===myRoomSlot()?'TÚ (J'+(rs+1)+')':'J'+(rs+1))):slotName(i))+(teams()?' / '+teamName(i):'');
  rect(ctx,x+2,220,w-4,15,focus||chosen?c:'#364065');
  label(title,x+9,224,1,focus||chosen?ink:paper,'left');
  label(isBot?'CPU':chosen?'OK':focus?'ELIGE':'...',x+w-9,224,1,focus||chosen?ink:paper,'right');
  if(p){
   fighter(p,x+w*.26,297,60,i<count/2?1:-1,'idle',0,t+i,false,false,null,skin);
   const fullDuo=p.id===15&&count===2;
   menuText(fullDuo?p.name:p.short||p.name,x+w*.72,256,fullDuo?16:count===2?21:15,paper,'center',w*.49);
   if(count===2)label(p.alias,x+w*.72,272,1,c);
   if(chosen)label(isBot&&!net.side?'CLIC = AZAR':skinDef(p.id,skin).name,x+w*.72,285,1,paper)
  }else menuText('?',x+w/2,267,45,'#9babc8','center');
  ctx.restore();
  if(netPlay&&rs>=0)drawChatBubble(rs,x+w/2,184);
  if(!netPlay)menuAction(x,218,w,83,()=>editSlot(i));
  else if(isBot&&!net.side)menuAction(x,218,w,83,()=>{
   choices[i]=ids[(visiblePosOf(choices[i])+1)%ids.length];choiceSkins[i]=0;sound('nav');broadcastLobby({page:'select'})
  })
 }
 if(now-moyaUnlockAt<2.8){
  plaque(320,108,332,36,ink,menuGold);
  label('LUCHADOR SECRETO DESBLOQUEADO: MOYA!',320,121,1,menuGold,'center',1)
 }
 if(who&&!ready&&!(netPlay&&isKothSpectator()))drawSkinBar(who,82,308,color(active));
 else if(!ready&&!(netPlay&&isKothSpectator()))menuText('Sorpresa',82,319,14,menuGold,'center');
 if(netPlay){
  if(isKothSpectator()){
   drawQuickChatBar(308);
   label(kothSpecLabel(),320,192,1,menuGold)
  }else{
   const iPicked=!!net.picked[mine()];
   label(iPicked?'LISTO! ESPERANDO A LOS DEMAS (ESC PARA CAMBIAR)':'SELECCION SIMULTANEA — ELIGE TU LUCHADOR (1-6 CHAT)',398,315,1,iPicked?menuGold:paper)
  }
 }else{
  const x=ready?11:160;
  rect(ctx,x,306,628-x,25,ready?menuGold:'#344371');
  const randomAll=party()&&rules.watch&&!locked.some(Boolean);
  menuText(ready?'¡A luchar!':(tactile?'':'Espacio   /   ')+(randomAll?'Todos al azar':'Luchar con el resto al azar'),(628+x)/2,318,ready?19:13,ready?ink:paper,'center');
  menuAction(x,305,628-x,28,quickFight)
 }
 if(netPlay)return footer(isKothSpectator()?'ESPECTADOR EN COLA    1-6 CHAT RAPIDO    ESC SALA':net.picked[mine()]?'ESC CAMBIAR LUCHADOR    1-6 CHAT RAPIDO':'ENTER CONFIRMAR    Q E / CLIC DER. ASPECTO    1-6 CHAT    ESC SALA');
 footer(ready?'ENTER  LUCHAR     /     CLIC EN JUGADOR PARA CAMBIAR':'ENTER  ELEGIR    Q E  ASPECTO    TAB  JUGADOR    R  AZAR')
}

function optionsMenu(t){
 menuPanel(0,0,640,360,'#213365','#090e27');
 menuShape('#314580',0,0,230,0,145,336,0,336);
 menuShape(menuGold,230,0,236,0,151,336,145,336);
 ctx.drawImage(logo,0,18,207,73);
 fighter(roster[0],92,322,211,1,'idle',0,t);
 menuText('Ajustes',407,39,32,paper,'center');
 list().forEach((item,i)=>{
  const y=66+37*i,x=266-i*6,sel=cursor===i,c=sel?ink:paper;
  menuShape(sel?menuGold:'#33446b',x,y,x+317,y,x+308,y+31,x-9,y+31);
  menuText(item,x+12,y+15,15,c);
  if(i===5)for(let j=0;j<4;j++)rect(ctx,x+214+j*20,y+8,16,15,j<musicLevel?c:'#77839f');
  else menuText('›',x+287,y+14,22,c);
  targets.push({x:x-6,y,w:318,h:35,n:i})
 });
 footer('↑ ↓  ELEGIR      ENTER  CAMBIAR      ESC  VOLVER')
}
